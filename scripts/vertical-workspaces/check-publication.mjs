/**
 * End-to-end check of the publication chain on the GENERAL vertical (never a commercial product):
 * real service, real database, running site.
 *
 *   SITE_URL=http://localhost:3002 node scripts/vertical-workspaces/check-publication.mjs
 *
 * Leaves the workspace ARCHIVED with its withdrawn versions: history is immutable by design.
 */
import { bootContext, LAB_ACTOR } from '../p7-lab/context.mjs';

const SITE = process.env.SITE_URL ?? 'http://localhost:3002';
const API = process.env.EDGE_API_URL ?? 'http://127.0.0.1:3000';
const VERTICAL = 'ae03ce3e-f3f9-45cc-a453-da7be5c2f4d0';
const SLUG = 'controle-publication';
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const fr = (v) => ({ fr: v });
let failures = 0;
const check = (name, ok) => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}`);
};
const refused = async (name, run) => {
  const error = await run().then(
    () => null,
    (e) => e,
  );
  check(`${name}${error ? ` (${error.message.slice(0, 90)})` : ''}`, Boolean(error));
};
const published = async () => {
  const r = await fetch(`${API}/api/v1/edge/site/public/product-experiences/${SLUG}`);
  return r.ok ? (await r.json()).data : null;
};

const app = await bootContext();
try {
  const { VerticalWorkspaceService } =
    await import('../../dist/modules/edge/application/vertical-workspace/vertical-workspace.service.js');
  const s = app.get(VerticalWorkspaceService);
  const doc = async (kind, key) =>
    (await s.overview(VERTICAL, LAB_ACTOR)).documents.find((d) => d.kind === kind && d.key === key);
  await s.overview(VERTICAL, LAB_ACTOR);
  await s.updateWorkspace(VERTICAL, { publicSlug: SLUG, status: 'ACTIVE' }, LAB_ACTOR);

  const { media } = await s.overview(VERTICAL, LAB_ACTOR);
  let image = media.find((m) => m.code === 'general-controle');
  image ??= await s.uploadMedia(
    VERTICAL,
    {
      code: 'controle',
      mimeType: 'image/png',
      base64: PNG,
      alt: fr('Point de contrôle'),
      origin: 'ILLUSTRATION',
    },
    LAB_ACTOR,
  );
  await s.updateMedia(VERTICAL, image.id, { rights: 'Image générée pour ce contrôle' }, LAB_ACTOR);

  const title = `Contrôle ${new Date().toISOString()}`;
  // Differs from the previous run, so that every document goes through the whole chain again.
  const markets = (await doc('SETTINGS', 'settings')).content.markets?.length ? [] : ['CD'];
  const contents = [
    [
      'SETTINGS',
      'settings',
      { defaultLocale: 'fr', locales: ['fr'], markets, salesModes: ['QUOTE'] },
    ],
    [
      'IDENTITY',
      'identity',
      {
        displayName: 'Contrôle',
        tagline: fr('Contrôle'),
        summary: fr(title),
        coverMediaId: image.id,
      },
    ],
    [
      'PAGE',
      'home',
      {
        title: fr('Contrôle'),
        seo: { title: fr('Contrôle'), description: fr('Contrôle'), noindex: true },
        sections: [{ id: 'ouverture', type: 'EDITORIAL_HERO', fields: { title: fr(title) } }],
      },
    ],
  ];
  for (const [kind, key, content] of contents) {
    const before = await doc(kind, key);
    await s.saveDraft(VERTICAL, kind, key, { revision: before.revision, content }, LAB_ACTOR);
    if (kind === 'PAGE') {
      await refused('a stale revision is refused', () =>
        s.saveDraft(
          VERTICAL,
          kind,
          key,
          { revision: before.revision, content: { ...content, title: fr('x') } },
          LAB_ACTOR,
        ),
      );
    }
    const { revision } = await doc(kind, key);
    await refused(`${key}: not published without approval`, () =>
      s.publish(VERTICAL, kind, key, { revision }, LAB_ACTOR),
    );
    await s.submit(VERTICAL, kind, key, revision, LAB_ACTOR);
    if (kind === 'IDENTITY') {
      await refused('identity: not approved with unverified rights', () =>
        s.review(VERTICAL, kind, key, { revision, decision: 'APPROVE' }, LAB_ACTOR),
      );
      await s.updateMedia(VERTICAL, image.id, { verified: true }, LAB_ACTOR);
    }
    await s.review(VERTICAL, kind, key, { revision, decision: 'APPROVE' }, LAB_ACTOR);
    check(`${key}: still not public before publication`, (await published()) === null);
    await s.publish(VERTICAL, kind, key, { revision }, LAB_ACTOR);
  }

  const bundle = await published();
  check('public API serves the product', bundle?.identity.displayName === 'Contrôle');
  check('no internal reason leaks', bundle && !('reasons' in bundle.sales));
  // The site keeps an answer for one minute.
  let page = '';
  for (let i = 0; i < 18 && !page.includes(title); i += 1) {
    if (i) await new Promise((r) => setTimeout(r, 5000));
    page = await (await fetch(`${SITE}/fr/products/${SLUG}`)).text();
  }
  check('the site renders it with no site development', page.includes(title));
  const url = bundle.media[image.id].url.replace('/api/edge/site/public/assets/', '/edge-media/');
  const file = await fetch(`${SITE}${url}`);
  check(
    `uploaded image served by the site (${file.status})`,
    file.headers.get('content-type') === 'image/png',
  );
  await refused('the public address is locked once published', () =>
    s.updateWorkspace(VERTICAL, { publicSlug: 'autre-adresse' }, LAB_ACTOR),
  );

  // Second version, scheduled: the current one stays online.
  const home = await doc('PAGE', 'home');
  const next = structuredClone(home.content);
  next.sections[0].fields.title = fr('Version suivante');
  await s.saveDraft(
    VERTICAL,
    'PAGE',
    'home',
    { revision: home.revision, content: next },
    LAB_ACTOR,
  );
  const liveTitle = async () => (await published())?.pages.home.sections[0].fields.title.fr;
  check('a draft never changes the public page', (await liveTitle()) === title);
  const { revision } = await doc('PAGE', 'home');
  await s.submit(VERTICAL, 'PAGE', 'home', revision, LAB_ACTOR);
  await s.review(VERTICAL, 'PAGE', 'home', { revision, decision: 'APPROVE' }, LAB_ACTOR);
  await s.publish(
    VERTICAL,
    'PAGE',
    'home',
    { revision, effectiveFrom: new Date(Date.now() + 3.6e6).toISOString() },
    LAB_ACTOR,
  );
  check(
    'a scheduled version waits',
    (await liveTitle()) === title && Boolean((await doc('PAGE', 'home')).scheduled),
  );
  await s.withdraw(VERTICAL, 'PAGE', 'home', true, LAB_ACTOR);
  check('cancelling the schedule keeps the page online', (await liveTitle()) === title);
  await s.publish(VERTICAL, 'PAGE', 'home', { revision }, LAB_ACTOR);
  check('the new version goes online', (await liveTitle()) === 'Version suivante');
  const versions = await s.versions(VERTICAL, 'PAGE', 'home', LAB_ACTOR);
  const first = versions.find((v) => v.changesToDraft.length)?.versionNumber;
  await s.restore(VERTICAL, 'PAGE', 'home', first, LAB_ACTOR);
  check('an old version can be restored', (await liveTitle()) !== 'Version suivante');

  await s.updateMedia(VERTICAL, image.id, { verified: false }, LAB_ACTOR);
  check('withdrawing the rights removes the image', !(await published()).media[image.id]);
  for (const [kind, key] of contents) await s.withdraw(VERTICAL, kind, key, false, LAB_ACTOR);
  check('withdrawn: no longer public', (await published()) === null);
  const events = await s.activity(VERTICAL);
  check(
    'every step is in the journal',
    ['published', 'restored', 'withdrawn', 'approved'].every((e) =>
      events.some((x) => x.eventType === `product_workspace.${e}`),
    ),
  );
  await s.updateWorkspace(VERTICAL, { status: 'ARCHIVED' }, LAB_ACTOR);
} finally {
  await app.close();
}
console.log(failures ? `${failures} failure(s)` : 'All checks passed');
process.exitCode = failures ? 1 : 0;
