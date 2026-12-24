/**
 * Puts online products already submitted for review, once their publication has been agreed.
 * It approves and publishes the settings, the identity, the pages, then the home page: a product
 * only becomes public when the last of them is online. Safe to run again.
 * Usage: node scripts/vertical-workspaces/publish.mjs [--apply] slug…
 */
import { LAB_ACTOR, bootContext } from '../p7-lab/context.mjs';
import { workspaceService } from './seed.mjs';

const apply = process.argv.includes('--apply');
const slugs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!slugs.length) throw new Error('Name the products to publish');

const rank = (d) => (d.kind === 'SETTINGS' ? 0 : d.kind === 'IDENTITY' ? 1 : d.key === 'home' ? 3 : 2);
const app = await bootContext();
try {
  const service = await workspaceService(app);
  const known = await service.list();
  for (const slug of slugs) {
    const id = known.find((w) => w.publicSlug === slug)?.verticalId;
    if (!id) throw new Error(`${slug}: no workspace`);
    let state = await service.overview(id, LAB_ACTOR);
    const waiting = state.documents.filter((d) => d.live?.sourceRevision !== d.revision);
    const draft = waiting.filter((d) => d.status === 'DRAFT');
    if (draft.length) throw new Error(`${slug}: not submitted for review: ${draft.map((d) => d.key).join(', ')}`);
    const media = state.media.filter((m) => !m.verified);
    console.log(`${slug}: ${waiting.length} contents to publish, ${media.length} media to certify`);
    if (!apply) continue;
    for (const m of media) await service.updateMedia(id, m.id, { verified: true }, LAB_ACTOR);
    for (const d of waiting.sort((a, b) => rank(a) - rank(b))) {
      const { revision } = d;
      if (d.status === 'IN_REVIEW') await service.review(id, d.kind, d.key, { revision, decision: 'APPROVE' }, LAB_ACTOR);
      await service.publish(id, d.kind, d.key, { revision }, LAB_ACTOR);
    }
    state = await service.overview(id, LAB_ACTOR);
    console.log(`${slug}: ${state.documents.filter((d) => d.live).length}/${state.documents.length} online`);
  }
} finally {
  await app.close();
}
process.exit(0);
