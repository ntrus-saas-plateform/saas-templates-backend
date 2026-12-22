/**
 * One product file (« dossier produit ») is written once and used twice:
 *
 *   (default)          writes the workspace through the real service and submits it for review.
 *                      It never approves nor publishes: that stays a human decision in the console.
 *   --check            only validates the content, without any database.
 *   --export <file>    writes the same content as the public site reads it, so that the product
 *                      page is complete before its first publication. Needs no database either.
 *   --preview          also prints a 24-hour preview link token.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const DOMAIN = '../../dist/modules/edge/domain/vertical-workspace';

/** Stable identifier of a visual outside the database. */
const localId = (slug, code) => {
  const h = createHash('sha1').update(`${slug}/${code}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

/** Validates everything the console would refuse and returns the bundle of the public site. */
export async function buildBundle(content) {
  const { normalizeIdentity, normalizePage, normalizeSettings } = await import(`${DOMAIN}/vertical-workspace.js`);
  const { identityIssues, pageIssues } = await import(`${DOMAIN}/publication-rules.js`);
  const ids = Object.fromEntries(content.MEDIA.map(([code]) => [code, localId(content.SLUG, code)]));
  const media = content.MEDIA.map(([code, url, mimeType, origin, rights, fr, en, sw]) => ({
    id: ids[code], code, url, mimeType, origin, rights, alt: { fr, en, sw }, verified: true,
  }));
  const settings = normalizeSettings(content.settings);
  const identity = normalizeIdentity(content.identity(ids));
  const pages = Object.entries(content.pages(ids)).map(([key, p]) => [key, normalizePage(p)]);
  const ctx = { media: new Map(media.map((m) => [m.id, m])), settings, pages: new Set(pages.map(([k]) => k)) };
  const issues = [
    ...identityIssues(identity, ctx).map((i) => ({ ...i, path: `identity · ${i.path}` })),
    ...pages.flatMap(([key, p]) => pageIssues(p, ctx).map((i) => ({ ...i, path: `${key} · ${i.path}` }))),
  ];
  const bundle = {
    slug: content.SLUG,
    verticalSlug: content.VERTICAL_CODE.toLowerCase().replace(/_/g, '-'),
    preview: false,
    identity,
    settings,
    sales: { subscribable: false, mode: 'QUOTE', formSlug: null, byMarket: {} },
    applications: [],
    plans: [],
    addons: [],
    navigation: pages
      .filter(([key, p]) => key !== 'home' && p.showInNav)
      .sort(([, a], [, b]) => a.navOrder - b.navOrder)
      .map(([key, p]) => ({ key, title: p.title })),
    pages: Object.fromEntries(
      pages.map(([key, p]) => [
        key,
        { title: p.title, seo: p.seo, sections: p.sections.filter((x) => !x.hidden).map(({ hidden, ...x }) => x) },
      ]),
    ),
    media: Object.fromEntries(media.map(({ id, url, mimeType, alt, origin }) => [id, { url, mimeType, alt, origin }])),
  };
  return { bundle, errors: issues.filter((i) => i.level === 'ERROR'), warnings: issues.filter((i) => i.level === 'WARNING') };
}

export async function runDossier(content) {
  const args = process.argv.slice(2);
  const { bundle, errors, warnings } = await buildBundle(content);
  for (const i of [...errors, ...warnings]) console.log(`${i.level} ${i.path}: ${i.message}`);
  if (errors.length) throw new Error(`${errors.length} error(s): nothing was written`);
  const at = args.indexOf('--export');
  if (at >= 0) {
    const file = resolve(args[at + 1]);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify(bundle, null, 1)}\n`);
    console.log(`${file}: ${Object.keys(bundle.pages).length} pages`);
    return;
  }
  if (args.includes('--check')) {
    console.log(`${content.SLUG}: ${Object.keys(bundle.pages).length} pages are valid`);
    return;
  }
  const { bootContext, LAB_ACTOR } = await import('../p7-lab/context.mjs');
  const { seedWorkspace, workspaceService } = await import('./seed.mjs');
  const app = await bootContext();
  try {
    const service = await workspaceService(app);
    const { id, state } = await seedWorkspace(service, {
      verticalCode: content.VERTICAL_CODE,
      slug: content.SLUG,
      media: content.MEDIA,
      content: (m) => ({ identity: content.identity(m), settings: content.settings, pages: content.pages(m) }),
    });
    for (const r of state.readiness) console.log(`  ${r.status.padEnd(8)} ${r.label}: ${r.reasons.join(' ; ')}`);
    if (args.includes('--preview')) {
      const { token } = await service.createPreview(id, 24, LAB_ACTOR);
      console.log(`PREVIEW ${token}`);
    }
  } finally {
    await app.close();
  }
}
