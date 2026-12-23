/**
 * Aligns the console with the public site, through the console's own services:
 * - each vertical workspace uses the address of its vertical;
 * - the request forms the site looks for are published.
 * Safe to run again: what is already in place is left as it is.
 * Usage: node scripts/vertical-workspaces/site-alignment.mjs [--apply]
 */
import { LAB_ACTOR, bootContext, cid } from '../p7-lab/context.mjs';
import { workspaceService } from './seed.mjs';

const apply = process.argv.includes('--apply');
const FORMS = [
  ['get-started-business', 'Demande générale'],
  ['retail-commerce', 'Demande : commerce et distribution'],
  ['restaurant-hospitality', 'Demande : restauration et hôtellerie'],
  ['pharmacy-retail', 'Demande : pharmacie'],
  ['enterprise-deployment', 'Demande : déploiement multi-sites'],
];

/** What the « Démarrer » journey of the site sends (adge-site, lib/acquisition/actions.ts). */
const field = (key, type, label, required = false, maxLength = 255) => ({ key, type, label, required, maxLength });
export const schemaDefinition = {
  fields: [
    field('legalName', 'short_text', "Nom de l'entreprise", true),
    field('tradingName', 'short_text', 'Nom commercial'),
    field('venueName', 'short_text', "Nom de l'établissement"),
    field('contactName', 'short_text', 'Nom du contact', true),
    field('email', 'email', 'E-mail', true),
    field('phone', 'phone', 'Téléphone', false, 60),
    field('notes', 'long_text', 'Votre besoin', true, 10_000),
    field('getStartedSummary', 'long_text', 'Résumé des choix faits sur le site', false, 20_000),
  ],
};
export const requiredConsents = [
  { purpose: 'acquisition_processing', channel: 'WEB', textVersion: 'get-started.v1.processing', mandatory: true },
];

const app = await bootContext();
try {
  const workspaces = await workspaceService(app);
  const { VERTICAL_REPOSITORY_PORT } = await import('../../dist/modules/edge/domain/ports/vertical-repository.port.js');
  const verticals = await app.get(VERTICAL_REPOSITORY_PORT).list({ page: 1, limit: 500 });
  const slugOf = new Map((verticals.items ?? verticals).map((v) => [v.id, v.slug]));
  for (const w of await workspaces.list()) {
    const slug = slugOf.get(w.verticalId);
    if (!w.publicSlug || !slug || w.publicSlug === slug) continue;
    console.log(`${w.verticalCode}: ${w.publicSlug} → ${slug}`);
    if (apply) await workspaces.updateWorkspace(w.verticalId, { publicSlug: slug }, LAB_ACTOR);
  }

  const forms = await import('../../dist/modules/edge/application/acquisition/acquisition.use-cases.js');
  const { ACQUISITION_REPOSITORY_PORT } = await import('../../dist/modules/edge/domain/acquisition/acquisition-repository.port.js');
  const repo = app.get(ACQUISITION_REPOSITORY_PORT);
  const drafts = (await repo.listFormSchemas({ limit: 200 })).items;
  for (const [slug, name] of FORMS) {
    if (await repo.getFormPublicationBySlug(slug)) {
      console.log(`${slug}: already published`);
      continue;
    }
    console.log(`${slug}: to publish`);
    if (!apply) continue;
    const ctx = { actorId: LAB_ACTOR, correlationId: cid('site-form') };
    const code = `SITE_${slug.toUpperCase().replace(/-/g, '_')}`;
    // An interrupted run leaves a draft form: it gets a new version rather than a double.
    const draft = drafts.find((d) => d.code === code);
    const schema =
      draft ??
      (await app.get(forms.CreateFormSchemaUseCase).execute({
        ...ctx, code, name, description: 'Parcours « Démarrer » du site public.',
      }));
    const version = await app.get(forms.CreateFormVersionUseCase).execute({
      ...ctx, formSchemaId: schema.id, versionNumber: draft ? 2 : 1,
      schemaDefinition: { ...schemaDefinition, requiredConsents },
    });
    await app.get(forms.PublishFormVersionUseCase).execute({
      ...ctx, formVersionId: version.id, channel: 'PUBLIC_WEB', publicSlug: slug, metadata: { requiredConsents },
    });
    console.log(`${slug}: published`);
  }
} finally {
  await app.close();
}
process.exit(0);
