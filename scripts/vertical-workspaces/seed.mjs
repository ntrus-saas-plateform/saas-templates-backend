/** Writes the working content of one product space and submits it for review. Never publishes. */
import { LAB_ACTOR } from '../p7-lab/context.mjs';

export const L = (fr, en, sw) => ({ fr, en, ...(sw ? { sw } : {}) });
export const link = (target, fr, en, sw) => ({ target, label: L(fr, en, sw) });
export const section = (id, type, fields, look = {}) => ({ id, type, fields, ...look });
export const item = (frT, enT, frB, enB, extra = {}) => ({ title: L(frT, enT), text: L(frB, enB), ...extra });
export const DEMO = link('action:demo', 'Demander une démonstration', 'Request a demo', 'Omba onyesho');
export const CONTACT = link('action:contact', 'Parler à notre équipe', 'Talk to our team', 'Wasiliana nasi');
export const cta = (fr, en) =>
  section(
    'cta',
    'FINAL_CTA',
    { title: L(fr, en), primaryLink: DEMO, secondaryLink: CONTACT },
    { tone: 'BRAND', layout: 'CENTERED', spacing: 'SPACIOUS' },
  );

export async function workspaceService(app) {
  const { VerticalWorkspaceService } = await import(
    '../../dist/modules/edge/application/vertical-workspace/vertical-workspace.service.js'
  );
  return app.get(VerticalWorkspaceService);
}

/**
 * media: [code, url, mimeType, origin, rights, altFr, altEn, altSw?][] ; content(mediaIds) gives
 * { identity, settings, pages }. Returns the overview after submission.
 */
export async function seedWorkspace(service, { verticalCode, slug, media = [], content }) {
  const vertical = (await service.list()).find((w) => w.verticalCode === verticalCode);
  if (!vertical) throw new Error(`Vertical ${verticalCode} not found`);
  const id = vertical.verticalId;
  let state = await service.overview(id, LAB_ACTOR);
  if (state.documents.some((d) => d.live)) {
    throw new Error(`${verticalCode} is already published: edit it in the console instead`);
  }
  if (state.workspace.publicSlug !== slug) {
    await service.updateWorkspace(id, { publicSlug: slug }, LAB_ACTOR);
  }
  const prefix = verticalCode.toLowerCase().replace(/_/g, '-');
  const ids = {};
  for (const [code, url, mimeType, origin, rights, fr, en, sw] of media) {
    const known = state.media.find((x) => x.code === `${prefix}-${code}`);
    const row =
      known ??
      (await service.registerMedia(id, { code, url, mimeType, origin, alt: L(fr, en, sw) }, LAB_ACTOR));
    // The source is declared; certifying it is the reviewer's act.
    if (!known) await service.updateMedia(id, row.id, { rights }, LAB_ACTOR);
    else if (sw && !known.alt?.sw) await service.updateMedia(id, row.id, { alt: L(fr, en, sw) }, LAB_ACTOR);
    ids[code] = row.id;
  }
  const { identity, settings, pages } = content(ids);
  for (const [key, page] of Object.entries(pages)) {
    if (!state.documents.some((d) => d.kind === 'PAGE' && d.key === key)) {
      await service.createPage(id, { key, title: page.title }, LAB_ACTOR);
    }
  }
  state = await service.overview(id, LAB_ACTOR);
  const all = [
    ['SETTINGS', 'settings', settings],
    ['IDENTITY', 'identity', identity],
    ...Object.entries(pages).map(([key, page]) => ['PAGE', key, page]),
  ];
  for (const [kind, key, value] of all) {
    const { revision } = state.documents.find((d) => d.kind === kind && d.key === key);
    await service.saveDraft(id, kind, key, { revision, content: value }, LAB_ACTOR);
  }
  state = await service.overview(id, LAB_ACTOR);
  for (const d of state.documents.filter((x) => x.status === 'DRAFT')) {
    await service.submit(id, d.kind, d.key, d.revision, LAB_ACTOR);
  }
  state = await service.overview(id, LAB_ACTOR);
  for (const d of state.documents) {
    const n = (level) => d.issues.filter((i) => i.level === level).length;
    console.log(`• ${d.kind} ${d.key} r${d.revision} ${d.status} — ${n('ERROR')} to verify, ${n('WARNING')} notes`);
  }
  return { id, state };
}
