/**
 * P7 lab — step 2: P5 commercial facts through the real P5 use cases, then a
 * provisioning request. With EDGE_P7_PROVISIONING_ADAPTER=durable the request
 * carries a P5-signed authorization which P7.1 verifies and accepts.
 */
import { bootContext, LAB_ACTOR, loadState, saveState } from './context.mjs';

const VERTICAL_ID = 'c59f3b63-9551-46db-a9d6-1bd1cbddce0d';
// P7_LAB_PLAN / P7_LAB_ORGS ("Siège,Dépôt Limete"): 1..N organizations, bounded by the plan quota.
const planCode = process.env.P7_LAB_PLAN ?? 'OKAPI_RETAIL_LITE';
const organizations = (process.env.P7_LAB_ORGS ?? '').split(',').map((n) => n.trim()).filter(Boolean)
  .map((name, i) => ({ name, isPrimary: i === 0 }));
const app = await bootContext();
const sales = await import('../../dist/modules/edge/application/sales/sales.use-cases.js');
const subs = await import('../../dist/modules/edge/application/subscription/subscription.use-cases.js');
const get = (m, n) => app.get(m[n]);
const s = loadState();
const step = (m) => console.log(`• ${m}`);
try {
  if (!s.accountId || process.argv.includes('--new')) {
    const suffix = Date.now().toString(36).toUpperCase();
    const acc = await get(sales, 'CreateCommercialAccountUseCase').execute({
      actorId: LAB_ACTOR, legalName: `Supermarché Démo ${suffix} SARL`, tradeName: `Supermarché Démo ${suffix}`,
      accountType: 'BUSINESS_ORGANIZATION', country: 'CD', city: 'Kinshasa', industry: 'RETAIL', primaryVerticalId: VERTICAL_ID,
      forceCreateDespiteDuplicates: true,
    });
    s.accountId = acc.id ?? acc.account?.id;
    // A user belongs to a single tenant: every demo tenant gets its own administrator.
    s.adminEmail = process.env.P7_LAB_ADMIN_EMAIL ?? `admin+${suffix.toLowerCase()}@supermarche-demo.test`;
    delete s.subscriptionId;
    saveState(s);
  }
  step(`account ${s.accountId}`);
  if (!s.subscriptionId) {
    const sub = await get(subs, 'CreateSubscriptionUseCase').execute({
      actorId: LAB_ACTOR, accountId: s.accountId, verticalId: VERTICAL_ID, planCode, currency: 'USD',
      metadata: { ...(organizations.length ? { organizations } : {}), adminEmail: s.adminEmail, adminName: 'Admin Démo', profileCode: 'SUPERMARKET', deploymentProfileCode: 'SHARED_SAAS' },
    });
    s.subscriptionId = sub.id; saveState(s);
  }
  step(`subscription ${s.subscriptionId}`);
  const repoMod = await import('../../dist/modules/edge/domain/ports/subscription-repository.port.js');
  const repo = app.get(repoMod.SUBSCRIPTION_REPOSITORY_PORT);
  const status = async () => (await repo.getById(s.subscriptionId)).status;
  for (const [name, from] of [['SubmitSubscriptionUseCase', 'DRAFT'], ['ApproveSubscriptionUseCase', 'PENDING_APPROVAL'], ['RequestActivationUseCase', 'PENDING_ACTIVATION']]) {
    const st = await status();
    if (st !== from) continue;
    try { await get(subs, name).execute({ actorId: LAB_ACTOR, subscriptionId: s.subscriptionId }); }
    catch (e) { step(`${name}: ${e.message}`); }
    step(`${name} → ${await status()}`);
  }
  const snap = await get(subs, 'CalculateAndSnapshotEntitlementsUseCase').execute({ actorId: LAB_ACTOR, subscriptionId: s.subscriptionId, reason: 'p7-lab' });
  step(`entitlement snapshot v${snap.version ?? snap.snapshot?.version ?? '?'}`);
  const req = await get(subs, 'RequestProvisioningUseCase').execute({ actorId: LAB_ACTOR, subscriptionId: s.subscriptionId });
  step(`provisioning request → outcome=${req.outcome} externalRef=${req.externalRef ?? '-'} ${req.failureMessage ?? ''}`);
  if (req.externalRef) { s.provisioningRequestId = req.externalRef; saveState(s); }
} finally {
  saveState(s);
  await app.close();
}
