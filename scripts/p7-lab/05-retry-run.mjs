/** P7 lab — retries a FAILED tenant provisioning run through the audited use case: node 05-retry-run.mjs <runId> "<reason>" */
import { bootContext, LAB_ACTOR } from './context.mjs';
const [runId, reason] = process.argv.slice(2);
const app = await bootContext();
const uc = await import('../../dist/modules/edge/application/tenant-provisioning/tenant-provisioning.use-cases.js');
try {
  const r = await app.get(uc.RetryTenantProvisioningRunUseCase).execute({ actorId: LAB_ACTOR, runId, reason });
  console.log(`• run ${r.id} → ${r.status} at ${r.currentStage}`);
} finally { await app.close(); }
