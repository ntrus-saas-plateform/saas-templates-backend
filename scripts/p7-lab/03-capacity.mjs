/**
 * P7 lab — step 3: declare the shared runtime's capacity and the placement policy
 * through the real P7.3 use cases. Capacity figures are operator declarations for
 * the local lab runtime (not measured): DECLARED source, short validity.
 */
import { bootContext, LAB_ACTOR } from './context.mjs';

const PLATFORM_ID = 'd3341660-717f-46dd-99c2-450732a400dd';
const ENVIRONMENT_ID = '5c5251d7-b4d9-4dae-a7c6-56471651c932';
const app = await bootContext();
const pl = await import('../../dist/modules/edge/application/placement/placement.use-cases.js');
try {
  const inv = await app.get(pl.UpsertCapacityInventoryUseCase).execute({
    actorId: LAB_ACTOR, platformId: PLATFORM_ID, environmentId: ENVIRONMENT_ID,
    resourceType: 'TENANT_SLOT', unit: 'tenant', totalCapacity: 50,
    measurementSource: 'DECLARED', measuredAt: new Date(),
    validUntil: new Date(Date.now() + 30 * 24 * 3600 * 1000),
    metadata: { lab: true, note: 'Local shared runtime (OKAPI_RETAIL BB on 127.0.0.1:3100)' },
  });
  console.log(`• capacity TENANT_SLOT total=${inv.totalCapacity ?? 50} status=${inv.capacityStatus ?? '?'}`);
  // The engine never auto-places under a policy that names no vertical.
  const CODE = 'OKAPI_RETAIL_SHARED_DEFAULT';
  const scope = { environmentType: 'PRODUCTION', verticalIds: ['c59f3b63-9551-46db-a9d6-1bd1cbddce0d'] };
  const { PLACEMENT_REPOSITORY_PORT } = await import('../../dist/modules/edge/domain/placement/placement-repository.port.js');
  const existing = await app.get(PLACEMENT_REPOSITORY_PORT).getActivePolicy(CODE);
  const pol = existing
    ? await app.get(pl.PatchPlacementPolicyUseCase).execute({ actorId: LAB_ACTOR, id: existing.id, expectedVersion: existing.version, patch: { scope } })
    : await app.get(pl.CreatePlacementPolicyUseCase).execute({
        actorId: LAB_ACTOR, code: CODE, name: 'OKAPI Retail — shared runtime default', scope, policyStatus: 'ACTIVE',
      });
  console.log(`• placement policy ${pol.code} ${pol.policyStatus} scope=${JSON.stringify(pol.scope)}`);
} finally {
  await app.close();
}
