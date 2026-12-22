/**
 * End-to-end check of the customer journey on the GENERAL vertical: form built in the product
 * space → request sent through the public API → information asked and given → subscription and
 * provisioning shown from real rows. Needs check-publication.mjs to have run once.
 *
 *   node scripts/vertical-workspaces/check-requests.mjs [--keep]
 *
 * --keep leaves the product online to look at the pages of the site; run again to close it.
 * The laboratory product and the link to an existing laboratory subscription are the only
 * rows written directly: both exist so that the journey can be read on real data.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { bootContext, LAB_ACTOR } from '../p7-lab/context.mjs';

const API = `${process.env.EDGE_API_URL ?? 'http://127.0.0.1:3000'}/api/v1/edge`;
const PUBLIC = `${API}/site/public/product-experiences`;
const SITE = process.env.SITE_URL ?? 'http://localhost:3002';
const VERTICAL = 'ae03ce3e-f3f9-45cc-a453-da7be5c2f4d0';
const SLUG = 'controle-publication';
const PRODUCT = 'OKAPI_LAB_CONTROL';
const fr = (v) => ({ fr: v });
let failures = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`);
};
const call = async (path, body) => {
  const r = await fetch(`${PUBLIC}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const json = await r.json().catch(() => null);
  return { status: r.status, data: json?.data, error: json };
};
// The laboratory mailbox (scripts/p7-lab/mail-sink.mjs) must be running with the backend.
const MAILBOX = new URL('../.tmp/mail/', import.meta.url);
const started = Date.now();
const mails = () =>
  readdirSync(MAILBOX)
    .filter((f) => Number.parseInt(f, 10) >= started)
    .sort()
    .map((f) => readFileSync(new URL(f, MAILBOX), 'utf8').replace(/=\r?\n/g, '').replace(/=3D/g, '='));
const challenge = async () => {
  const c = await (await fetch(`${API}/acquisition/public/challenge`)).json();
  const { challengeId, challengeToken, operandA, operandB } = c.data ?? c;
  return {
    challengeId,
    challengeToken,
    challengeAnswer: String(operandA + operandB),
    submittedAtMs: Date.now() - 5000,
  };
};

const app = await bootContext();
try {
  const load = (path) => import(`../../dist/${path}.js`);
  const base = 'modules/edge/application/product-workspace';
  const { VerticalWorkspaceService } = await load(`${base}/product-workspace.service`);
  const { VerticalFormService } = await load(`${base}/product-form.service`);
  const { CustomerRequestService } = await load(`${base}/customer-request.service`);
  const { ControlPlaneDatabaseService } = await load(
    'shared/database/control-plane-database.service',
  );
  const s = app.get(VerticalWorkspaceService);
  const forms = app.get(VerticalFormService);
  const requests = app.get(CustomerRequestService);
  const pool = app.get(ControlPlaneDatabaseService).getPool();
  const availability = (lifecycle, commercial) =>
    pool.query(
      `INSERT INTO edge_verticals (code, slug, name, vertical_id, lifecycle_status, commercial_availability)
       VALUES ($1, 'okapi-lab-control', 'Contrôle (laboratoire)', $2, $3, $4)
       ON CONFLICT (code) DO UPDATE SET lifecycle_status = $3, commercial_availability = $4`,
      [PRODUCT, VERTICAL, lifecycle, commercial],
    );
  await availability('PUBLISHED', 'AVAILABLE');

  // The product online, open to requests with validation.
  await s.updateWorkspace(VERTICAL, { status: 'ACTIVE' }, LAB_ACTOR);
  const overview = () => s.overview(VERTICAL, LAB_ACTOR);
  const { documents, media } = await overview();
  await s.updateMedia(
    VERTICAL,
    media.find((m) => m.code === 'general-controle').id,
    { verified: true },
    LAB_ACTOR,
  );
  const settings = documents.find((d) => d.kind === 'SETTINGS');
  let revision = settings.revision;
  await s.saveDraft(
    VERTICAL,
    'SETTINGS',
    'settings',
    {
      revision,
      content: {
        ...settings.content,
        markets: settings.content.markets.length > 1 ? ['CD'] : ['CD', 'RW'],
        salesModes: ['QUOTE'],
        marketSales: { CD: ['VALIDATION'] },
      },
    },
    LAB_ACTOR,
  );
  revision = (await overview()).documents.find((d) => d.kind === 'SETTINGS').revision;
  await s.submit(VERTICAL, 'SETTINGS', 'settings', revision, LAB_ACTOR);
  const approve = { revision, decision: 'APPROVE' };
  await s.review(VERTICAL, 'SETTINGS', 'settings', approve, LAB_ACTOR);
  await s.publish(VERTICAL, 'SETTINGS', 'settings', { revision }, LAB_ACTOR);
  for (const [kind, key] of [
    ['IDENTITY', 'identity'],
    ['PAGE', 'home'],
  ]) {
    const [last] = (await s.versions(VERTICAL, kind, key, LAB_ACTOR)).sort(
      (a, b) => b.versionNumber - a.versionNumber,
    );
    if (documents.find((d) => d.kind === kind).live) continue;
    await s.restore(VERTICAL, kind, key, last.versionNumber, LAB_ACTOR);
  }

  // A form built with the product space, published, then replaced.
  const find = async () => (await forms.list(VERTICAL, LAB_ACTOR)).find((f) => f.code.endsWith('-demande'));
  if (!(await find())) {
    await forms.create(VERTICAL, { key: 'demande', name: 'Demande' }, LAB_ACTOR);
  }
  let form = await find();
  const stamp = new Date().toISOString();
  const option = (value, label) => ({ value, labels: fr(label) });
  const own = new Set(['structure', 'depots']);
  const content = {
    ...form.content,
    intro: fr(`Contrôle ${stamp}`),
    fields: [
      ...form.content.fields.filter((f) => !own.has(f.key)),
      {
        key: 'structure',
        type: 'select',
        step: 'organisation',
        required: true,
        labels: fr('Type de structure'),
        options: [option('officine', 'Officine'), option('grossiste', 'Grossiste')],
      },
      {
        key: 'depots',
        type: 'integer',
        step: 'organisation',
        required: true,
        min: 1,
        labels: fr('Nombre de dépôts'),
        condition: { op: 'EQ', field: 'structure', value: 'grossiste' },
      },
    ],
  };
  await forms.save(VERTICAL, form.id, { versionNumber: form.versionNumber, content }, LAB_ACTOR);
  const stale = await forms
    .save(VERTICAL, form.id, { versionNumber: form.versionNumber, content }, LAB_ACTOR)
    .then(() => false, () => true);
  check('form: a stale version is refused', stale);
  form = await find();
  await forms.publish(VERTICAL, form.id, form.versionNumber, LAB_ACTOR);
  const online = await call(`/${SLUG}/form`);
  check('form: published version served', online.data?.content.intro.fr === `Contrôle ${stamp}`);

  // A visitor's request.
  const answers = {
    companyName: 'Organisation de contrôle',
    country: 'CD',
    contactName: 'Contact de contrôle',
    email: 'controle@example.com',
    structure: 'grossiste',
  };
  const send = async (over) =>
    call(`/${SLUG}/requests`, { answers, consent: true, locale: 'fr', ...(await challenge()), ...over });
  const missing = await send({});
  check('request: conditional answer required', missing.status === 400, missing.status);
  check('request: consent required', (await send({ consent: false })).status === 400);
  check('request: unknown plan refused', (await send({ planCode: 'GRATUIT' })).status === 400);
  const complete = { ...answers, depots: 3 };
  check(
    'request: wrong challenge refused',
    (await send({ answers: complete, challengeAnswer: '0' })).status >= 400,
  );
  for (const [country, why] of [['RW', 'sold on quotation'], ['FR', 'not served']]) {
    const closed = await send({ answers: { ...complete, country } });
    check(`market: ${country} ${why}, no online request`, closed.status === 400);
  }
  const created = await send({ answers: complete });
  check('request: accepted', created.status === 201 && !!created.data?.token, created.data?.reference);
  if (!created.data) throw new Error(JSON.stringify(created.error));
  const { reference } = created.data;
  check(
    'mail: the customer received the tracking link',
    created.data.emailed === true && mails().some((m) => m.includes(`/fr/request/${created.data.token}`)),
  );
  let { token } = created.data;
  const track = async () => (await call('/requests/track', { token })).data;
  check('track: received', (await track()).state === 'RECEIVED');
  check('track: unknown link refused', (await call('/requests/track', { token: 'x' })).status === 404);

  const { rows } = await pool.query(
    `SELECT a.id, a.prospect_id, pr.company_name FROM edge_p10_applications a
       JOIN edge_p10_prospects pr ON pr.id = a.prospect_id WHERE a.application_number = $1`,
    [reference],
  );
  const { id: applicationId, prospect_id: prospectId, company_name: company } = rows[0];
  check('request: organisation kept on the prospect', company === answers.companyName);
  const move = (decision, reason) =>
    requests.decide(VERTICAL, applicationId, { decision, reason }, LAB_ACTOR);
  const detail = await requests.detail(VERTICAL, applicationId);
  check(
    'team: answers readable with their labels',
    detail.answers.some((a) => a.label === 'Type de structure' && a.value === 'Grossiste'),
  );
  const refused = (p) => p.then(() => false, () => true);
  check('team: a question to the customer needs a text', await refused(move('INFORMATION_REQUIRED')));
  check(
    'team: a request is unreachable from another product',
    await refused(requests.detail('54144cbf-dc08-48a2-b1fb-2a8ffe8437f3', applicationId)),
  );
  await move('INFORMATION_REQUIRED', 'Précisez le nombre de dépôts');
  const asked = await track();
  check(
    'track: information asked, with the message and the answers',
    asked.state === 'INFORMATION' &&
      asked.message === 'Précisez le nombre de dépôts' &&
      asked.correction.answers.depots === 3,
  );
  check('mail: the question of the team was sent', mails().some((m) => m.includes('pr=C3=A9cision') || m.includes('précision')));
  const given = await call('/requests/complete', { token, answers: { ...complete, depots: 4 } });
  check('track: information given', given.data?.state === 'REVIEW', given.status);
  check(
    'track: no second correction',
    (await call('/requests/complete', { token, answers: complete })).status === 409,
  );
  const renewed = await requests.renewLink(VERTICAL, applicationId, LAB_ACTOR);
  check(
    'team: a renewed link closes the previous one',
    (await call('/requests/track', { token })).status === 404,
  );
  token = renewed.token;
  await move('APPROVED');
  check('track: accepted', (await track()).state === 'ACCEPTED');

  // An existing laboratory subscription whose provisioning really succeeded.
  const run = await pool.query(
    `SELECT r.subscription_id, d.hostname FROM edge_p7_tenant_provisioning_runs r
       JOIN edge_p7_tenant_domains d ON d.product_tenant_id = r.product_tenant_id AND d.status = 'ACTIVE'
      WHERE r.status = 'SUCCEEDED' ORDER BY r.created_at DESC LIMIT 1`,
  );
  if (run.rows[0]) {
    await pool.query(
      `INSERT INTO edge_p10_subscription_handoffs (id, prospect_id, application_id, status, subscription_ref, metadata)
       VALUES (gen_random_uuid(), $1, $2, 'COMPLETED', $3, '{"laboratory": true}')`,
      [prospectId, applicationId, run.rows[0].subscription_id],
    );
    const ready = await track();
    check(
      'track: access shown once provisioning succeeded',
      ready.state === 'READY' && ready.access.url.includes(run.rows[0].hostname),
      ready.access?.url,
    );
  }
  const page = await fetch(`${SITE}/fr/request/${token}`);
  // The rendered list, not only the reference: an error page also carries the data.
  const html = await page.text();
  check('site: tracking page', html.includes('okp-progress') && html.includes(reference), page.status);
  const start = await (await fetch(`${SITE}/fr/products/${SLUG}/start`)).text();
  check('site: request page', start.includes('rq-companyName'));

  if (process.argv.includes('--keep')) {
    console.log(`${SITE}/fr/products/${SLUG}/start`);
    console.log(`${SITE}/fr/request/${token}`);
  } else {
    await forms.withdraw(VERTICAL, form.id, LAB_ACTOR);
    check('form: withdrawn', (await call(`/${SLUG}/form`)).status === 404);
    for (const [kind, key] of [
      ['PAGE', 'home'],
      ['IDENTITY', 'identity'],
      ['SETTINGS', 'settings'],
    ]) {
      await s.withdraw(VERTICAL, kind, key, false, LAB_ACTOR);
    }
    await s.updateWorkspace(VERTICAL, { status: 'ARCHIVED' }, LAB_ACTOR);
    await availability('ARCHIVED', 'UNAVAILABLE');
  }
} finally {
  await app.close();
}
console.log(failures ? `${failures} failure(s)` : 'All checks passed');
process.exitCode = failures ? 1 : 0;
