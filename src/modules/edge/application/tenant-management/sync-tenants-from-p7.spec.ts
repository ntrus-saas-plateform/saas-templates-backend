import { describe, expect, it, vi } from 'vitest';
import { SyncTenantsFromP7UseCase } from './tenant-management.use-cases.js';

const TENANT = '9227d2d9-a908-4c72-8f51-d70700ac71ed';
const VERTICAL = 'c59f3b63-9551-46db-a9d6-1bd1cbddce0d';

function repo(existing: Record<string, unknown> | null, row: Record<string, unknown> = {}) {
  return {
    listDistinctVerticalTenantIdsFromP7: vi.fn().mockResolvedValue([
      {
        verticalTenantId: TENANT, verticalId: VERTICAL, subscriptionId: null, accountId: null,
        lifecycleStatus: 'ACTIVE', activationRecordId: null, lifecycleRecordId: null, provisioningRequestId: null,
        ...row,
      },
      {
        verticalTenantId: 'another-tenant', verticalId: VERTICAL, subscriptionId: null, accountId: null,
        lifecycleStatus: 'ACTIVE', activationRecordId: null, lifecycleRecordId: null, provisioningRequestId: null,
      },
    ]),
    getByVerticalTenantId: vi.fn().mockResolvedValue(existing),
    upsertByVerticalTenantId: vi.fn(async (r: Record<string, unknown>) => ({ id: 'reg', ...r })),
    appendActivity: vi.fn().mockResolvedValue(undefined),
  };
}

describe('tenant registry import', () => {
  it('names a new tenant after its customer and its address', async () => {
    const r = repo(null, { accountName: 'Pharmacie du Port', hostname: 'pharmacie-du-port.okapi.app' });
    await new SyncTenantsFromP7UseCase(r as never).execute({ actorId: 'a', verticalTenantId: TENANT });
    expect(r.upsertByVerticalTenantId).toHaveBeenCalledTimes(1);
    expect(r.upsertByVerticalTenantId).toHaveBeenCalledWith(
      expect.objectContaining({ tenantCode: 'pharmacie-du-port', displayName: 'Pharmacie du Port' }),
    );
  });

  it('replaces a placeholder code but keeps names chosen by an operator', async () => {
    const placeholder = { id: 'x', version: 1, tenantCode: 'tn-9227d2d9a908', tenantSlug: 'tn-9227d2d9a908', displayName: 'tn-9227d2d9a908' };
    const r1 = repo(placeholder, { accountName: 'Pharmacie du Port', hostname: 'pharmacie-du-port.okapi.app' });
    await new SyncTenantsFromP7UseCase(r1 as never).execute({ actorId: 'a', verticalTenantId: TENANT });
    expect(r1.upsertByVerticalTenantId).toHaveBeenCalledWith(
      expect.objectContaining({ tenantCode: 'pharmacie-du-port', displayName: 'Pharmacie du Port' }),
    );

    const chosen = { id: 'x', version: 1, tenantCode: 'port-pharma', tenantSlug: 'port-pharma', displayName: 'Port Pharma HQ' };
    const r2 = repo(chosen, { accountName: 'Pharmacie du Port', hostname: 'pharmacie-du-port.okapi.app' });
    await new SyncTenantsFromP7UseCase(r2 as never).execute({ actorId: 'a', verticalTenantId: TENANT });
    expect(r2.upsertByVerticalTenantId).toHaveBeenCalledWith(
      expect.objectContaining({ tenantCode: 'port-pharma', displayName: 'Port Pharma HQ' }),
    );
  });
});
