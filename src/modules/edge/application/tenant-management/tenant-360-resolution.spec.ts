import { describe, expect, it, vi } from 'vitest';
import { DomainError } from '../../../../core/domain/errors/domain-error.js';
import type { TenantManagementRepositoryPort } from '../../domain/tenant-management/tenant-management-repository.port.js';
import { GetTenant360UseCase } from './tenant-management.use-cases.js';

const REGISTRY_ID = '11111111-1111-4111-8111-111111111111';
const PRODUCT_TENANT_ID = '22222222-2222-4222-8222-222222222222';

function repoWith(found: { byId?: boolean; byProductTenant?: boolean }) {
  const registry = { id: REGISTRY_ID, productTenantId: PRODUCT_TENANT_ID, accountId: null, subscriptionId: null };
  const listTags = vi.fn(async () => []);
  const repo = new Proxy(
    {
      getById: vi.fn(async (id: string) => (found.byId && id === REGISTRY_ID ? registry : null)),
      getByProductTenantId: vi.fn(async (id: string) =>
        found.byProductTenant && id === PRODUCT_TENANT_ID ? registry : null,
      ),
      listTags,
      countOpenExceptions: async () => 0,
      listLifecycleRequests: async () => ({ items: [], total: 0 }),
      listFindings: async () => ({ items: [], total: 0 }),
      listActivity: async () => ({ items: [], total: 0 }),
      getCommercialProjection: async () => ({ availability: 'UNAVAILABLE' }),
    } as Record<string, unknown>,
    { get: (t, k: string) => (k in t ? t[k] : async () => (k.startsWith('list') ? [] : null)) },
  ) as unknown as TenantManagementRepositoryPort;
  return { repo, listTags };
}

describe('GetTenant360UseCase identity resolution', () => {
  it('opens a tenant by its registry id', async () => {
    const { repo, listTags } = repoWith({ byId: true });
    const res = await new GetTenant360UseCase(repo).execute(REGISTRY_ID);
    expect(res.registry.id).toBe(REGISTRY_ID);
    expect(listTags).toHaveBeenCalledWith(REGISTRY_ID);
  });

  it('opens a tenant by the product tenant id provisioning screens hold, and reads with the registry id', async () => {
    const { repo, listTags } = repoWith({ byProductTenant: true });
    const res = await new GetTenant360UseCase(repo).execute(PRODUCT_TENANT_ID);
    expect(res.registry.id).toBe(REGISTRY_ID);
    expect(listTags).toHaveBeenCalledWith(REGISTRY_ID);
  });

  it('still reports an unknown tenant as not found', async () => {
    const { repo } = repoWith({});
    await expect(new GetTenant360UseCase(repo).execute(PRODUCT_TENANT_ID)).rejects.toBeInstanceOf(DomainError);
  });
});
