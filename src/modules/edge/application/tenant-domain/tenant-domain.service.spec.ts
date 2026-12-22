import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  type CustomHostnameObservation,
  subdomainCandidates,
  type TenantDomain,
  type TenantDomainContext,
} from '../../domain/tenant-domain/tenant-domain.js';
import {
  withHost,
  withoutHost,
} from '../../infrastructure/tenant-domain/tenant-domain.adapters.js';
import { TenantDomainService } from './tenant-domain.service.js';

const ACTOR = '00000000-0000-4000-8000-000000000001';
const TENANT = '9d236ce8-03c4-4a9b-a0bd-a12c8c378ae4';
const OTHER = 'ea361a03-8a66-4398-9186-dcb899b74695';

function setup(
  options: {
    configured?: boolean;
    baseDomain?: string;
    context?: Partial<TenantDomainContext>;
  } = {},
) {
  const rows: TenantDomain[] = [];
  const taken = (hostname: string) =>
    rows.some((r) => r.hostname === hostname && !['FAILED', 'REMOVED'].includes(r.status));
  const insert = (
    i: { verticalTenantId: string; verticalId: string; hostname: string; actorId: string },
    kind: TenantDomain['kind'],
  ) => {
    if (taken(i.hostname)) return null;
    const row: TenantDomain = {
      id: randomUUID(),
      verticalTenantId: i.verticalTenantId,
      verticalId: i.verticalId,
      hostname: i.hostname,
      kind,
      status: kind === 'SUBDOMAIN' ? 'RESERVED' : 'PENDING',
      isPrimary: kind === 'SUBDOMAIN',
      providerHostnameId: null,
      providerHostnameStatus: null,
      providerTlsStatus: null,
      dnsStatus: 'UNKNOWN',
      dnsRecords: [],
      lastError: null,
      lastCheckedAt: null,
      activatedAt: null,
      createdBy: i.actorId,
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
    };
    rows.push(row);
    return { ...row };
  };
  const context: TenantDomainContext = {
    verticalId: randomUUID(),
    provisioned: true,
    displayName: 'Épicerie Gombe',
    requestedSubdomain: null,
    maxCustomDomains: null,
    organizations: [
      { id: '1', name: 'Siège', alias: 'a', isPrimary: true, status: 'READY' },
      { id: '2', name: 'Magasin', alias: 'b', isPrimary: false, status: 'READY' },
    ],
    ...options.context,
  };
  const save = (id: string, version: number, patch: Partial<TenantDomain>) => {
    const row = rows.find((r) => r.id === id)!;
    if (row.version !== version) throw new DomainError(ErrorCode.CONFLICT, 'stale');
    Object.assign(row, patch, { version: version + 1 });
    return { ...row };
  };
  const repo = {
    reserveSubdomain: vi.fn(async (i) => {
      const mine = rows.find(
        (r) => r.verticalTenantId === i.verticalTenantId && r.kind === 'SUBDOMAIN',
      );
      return mine ? { ...mine } : insert(i, 'SUBDOMAIN');
    }),
    createCustom: vi.fn(async (i) => insert(i, 'CUSTOM')),
    get: vi.fn(async (id: string) => {
      const row = rows.find((r) => r.id === id);
      return row ? { ...row } : null;
    }),
    listByTenant: vi.fn(async (t: string) =>
      rows.filter((r) => r.verticalTenantId === t && r.status !== 'REMOVED').map((r) => ({ ...r })),
    ),
    list: vi.fn(),
    update: vi.fn(async (d: TenantDomain, patch) => save(d.id, d.version, patch)),
    setPrimary: vi.fn(async (d: TenantDomain) => {
      for (const r of rows) if (r.verticalTenantId === d.verticalTenantId) r.isPrimary = false;
      const row = rows.find((r) => r.id === d.id)!;
      row.isPrimary = true;
      return { ...row };
    }),
    claimDue: vi.fn(async () =>
      rows
        .filter((r) => ['PENDING', 'REMOVING', 'ACTIVE'].includes(r.status))
        .map((r) => ({ ...r })),
    ),
    markDeprovisionedForRemoval: vi.fn(async () => 0),
    tenantContext: vi.fn(async () => context),
  };
  const seen: CustomHostnameObservation = {
    id: 'cf-1',
    hostname: 'erp.client.com',
    hostnameStatus: 'pending',
    tlsStatus: 'pending_validation',
    records: [
      { type: 'CNAME', name: 'erp.client.com', value: 'customers.okapi.app', purpose: 'ROUTING' },
    ],
    errors: [],
  };
  const provider = {
    isConfigured: () => options.configured ?? true,
    create: vi.fn(async (hostname: string) => ({ ...seen, hostname })),
    get: vi.fn(async (): Promise<CustomHostnameObservation | null> => ({ ...seen })),
    remove: vi.fn(async () => undefined),
  };
  const identity = {
    allowHost: vi.fn(async () => undefined),
    revokeHost: vi.fn(async () => undefined),
  };
  const remote = {
    apply: vi.fn(async () => undefined),
    openRequests: vi.fn(
      async (): Promise<
        Array<{ verticalTenantId: string; hostname: string; request: 'ADD' | 'REMOVE' }>
      > => [],
    ),
  };
  const audit = { create: vi.fn(async () => undefined) };
  const service = new TenantDomainService(
    repo as never,
    provider,
    identity,
    remote,
    audit as never,
    async () => true,
    {
      baseDomain: 'baseDomain' in options ? options.baseDomain : 'okapi.app',
      cnameTarget: 'customers.okapi.app',
      defaultMaxCustomDomains: 1,
    },
  );
  return { service, rows, repo, provider, identity, remote, seen, context };
}

const codeOf = async (p: Promise<unknown>) =>
  p.then(
    () => 'RESOLVED',
    (e: DomainError) => e.details?.[0]?.['code'] ?? e.code,
  );

describe('tenant subdomain', () => {
  it('is one per tenant, named after the customer and not after an organization', async () => {
    const t = setup();
    const first = await t.service.reserveSubdomain(TENANT, ACTOR);
    const again = await t.service.reserveSubdomain(TENANT, ACTOR);
    expect(first?.hostname).toBe('epicerie-gombe.okapi.app');
    expect(again?.id).toBe(first?.id);
    expect(t.rows).toHaveLength(1);
  });

  it('gives another name to a second tenant called the same', async () => {
    const t = setup();
    await t.service.reserveSubdomain(TENANT, ACTOR);
    const other = await t.service.reserveSubdomain(OTHER, ACTOR);
    expect(other?.hostname).toBe('epicerie-gombe-2.okapi.app');
  });

  it('refuses a chosen name that is taken instead of changing it', async () => {
    const t = setup({ context: { requestedSubdomain: 'gombe' } });
    await t.service.reserveSubdomain(TENANT, ACTOR);
    expect(await codeOf(t.service.reserveSubdomain(OTHER, ACTOR))).toBe('SUBDOMAIN_TAKEN');
  });

  it('reports the absence of a base domain without inventing one', async () => {
    const t = setup({ baseDomain: undefined });
    expect(await t.service.reserveSubdomain(TENANT, ACTOR)).toBeNull();
    expect(await codeOf(t.service.assignSubdomain(TENANT, ACTOR))).toBe('BASE_DOMAIN_UNAVAILABLE');
  });

  it('never uses a reserved name', () => {
    expect(() => subdomainCandidates({ requested: 'admin', name: 'x', tenantId: TENANT })).toThrow(
      /reserved/,
    );
    expect(subdomainCandidates({ name: 'Admin', tenantId: TENANT })[0]).toBe('admin-2');
  });

  it('is not active until the Business Backend confirms it', async () => {
    const t = setup();
    await t.service.reserveSubdomain(TENANT, ACTOR);
    t.remote.apply.mockRejectedValueOnce(new Error('HTTP 503'));
    await expect(t.service.activateSubdomain(TENANT, ACTOR)).rejects.toThrow('HTTP 503');
    expect(t.rows[0]!.status).toBe('RESERVED');
    expect((await t.service.activateSubdomain(TENANT, ACTOR))?.status).toBe('ACTIVE');
  });

  it('cannot be removed', async () => {
    const t = setup();
    const d = (await t.service.reserveSubdomain(TENANT, ACTOR))!;
    expect(await codeOf(t.service.remove(d.id, ACTOR, 'why'))).toBe('SUBDOMAIN_PERMANENT');
  });
});

describe('custom domains', () => {
  let t: ReturnType<typeof setup>;
  const add = (hostname = 'erp.client.com', verticalTenantId = TENANT) =>
    t.service.addCustom({ verticalTenantId, hostname, actorId: ACTOR });
  const live = { hostnameStatus: 'active', tlsStatus: 'active' };

  beforeEach(() => {
    t = setup();
  });

  it('is explicitly unavailable without Cloudflare, and nothing is recorded', async () => {
    t = setup({ configured: false });
    expect(await codeOf(add())).toBe('CUSTOM_DOMAINS_UNAVAILABLE');
    expect(t.rows).toHaveLength(0);
  });

  it('stays pending and hands over the DNS records until Cloudflare proves it', async () => {
    const d = await add();
    expect(d).toMatchObject({ status: 'PENDING', providerHostnameId: 'cf-1' });
    expect(t.identity.allowHost).not.toHaveBeenCalled();
    expect(t.remote.apply).toHaveBeenCalledWith(
      TENANT,
      expect.objectContaining({ status: 'PENDING', dnsRecords: t.seen.records }),
    );
  });

  it('needs the certificate as well as the hostname', async () => {
    const d = await add();
    Object.assign(t.seen, { hostnameStatus: 'active' });
    expect((await t.service.refresh(d.id, ACTOR)).status).toBe('PENDING');
    Object.assign(t.seen, live);
    expect((await t.service.refresh(d.id, ACTOR)).status).toBe('ACTIVE');
    expect(t.identity.allowHost).toHaveBeenCalledWith(TENANT, 'erp.client.com');
  });

  it('is not active while the Business Backend refuses it, then recovers', async () => {
    const d = await add();
    Object.assign(t.seen, live);
    t.remote.apply.mockRejectedValueOnce(new Error('HTTP 503'));
    expect(await t.service.refresh(d.id, ACTOR)).toMatchObject({
      status: 'PENDING',
      lastError: 'HTTP 503',
    });
    expect((await t.service.refresh(d.id, ACTOR)).status).toBe('ACTIVE');
  });

  it('survives a renewal but not the loss of the hostname, and falls back to the subdomain', async () => {
    const sub = (await t.service.reserveSubdomain(TENANT, ACTOR))!;
    const d = await add();
    Object.assign(t.seen, live);
    await t.service.refresh(d.id, ACTOR);
    await t.service.makePrimary(d.id, ACTOR);
    Object.assign(t.seen, { tlsStatus: 'pending_validation' });
    expect((await t.service.refresh(d.id, ACTOR)).status).toBe('ACTIVE');
    Object.assign(t.seen, { hostnameStatus: 'moved' });
    expect((await t.service.refresh(d.id, ACTOR)).status).toBe('PENDING');
    expect(t.rows.find((r) => r.id === sub.id)?.isPrimary).toBe(true);
  });

  it('refuses the platform zone, private names and the domain of another tenant', async () => {
    expect(await codeOf(add('autre.okapi.app'))).toBe('HOSTNAME_RESERVED');
    expect(await codeOf(add('customers.okapi.app'))).toBe('HOSTNAME_RESERVED');
    expect(await codeOf(add('erp.internal'))).toBe('HOSTNAME_NOT_PUBLIC');
    expect(await codeOf(add('10.0.0.1'))).toBe('HOSTNAME_INVALID');
    await add();
    expect(await codeOf(add('erp.client.com', OTHER))).toBe('HOSTNAME_CONFLICT');
  });

  it('applies the plan ceiling', async () => {
    await add();
    expect(await codeOf(add('two.client.com'))).toBe('CUSTOM_DOMAIN_QUOTA_EXCEEDED');
    t = setup({ context: { maxCustomDomains: 0 } });
    expect(await codeOf(add())).toBe('CUSTOM_DOMAIN_QUOTA_EXCEEDED');
  });

  it('needs an active tenant', async () => {
    t = setup({ context: { provisioned: false } });
    expect(await codeOf(add())).toBe('TENANT_NOT_ACTIVE');
  });

  it('keeps an outage retryable and ends on a refusal', async () => {
    t.provider.create.mockRejectedValueOnce(
      new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, 'Cloudflare cannot be reached'),
    );
    const d = await add();
    expect(d).toMatchObject({ status: 'PENDING', lastError: 'Cloudflare cannot be reached' });
    t.provider.create.mockRejectedValueOnce(new DomainError(ErrorCode.VALIDATION_ERROR, 'refused'));
    expect((await t.service.refresh(d.id, ACTOR)).status).toBe('FAILED');
  });

  it('frees a hostname nobody proved within the window', async () => {
    const d = await add();
    t.rows[0]!.createdAt = new Date(Date.now() - 8 * 24 * 3600 * 1000);
    expect((await t.service.refresh(d.id, ACTOR)).status).toBe('FAILED');
    expect(t.provider.remove).toHaveBeenCalledWith('cf-1');
    expect((await add('erp.client.com', OTHER)).status).toBe('PENDING');
  });

  it('stops serving before deleting, and resumes an interrupted removal', async () => {
    const d = await add();
    t.provider.remove.mockRejectedValueOnce(new Error('timeout'));
    expect((await t.service.remove(d.id, ACTOR, 'client left')).status).toBe('REMOVING');
    expect(t.identity.revokeHost).toHaveBeenCalled();
    await t.service.sweep(ACTOR);
    expect(t.rows[0]!.status).toBe('REMOVED');
  });

  it('answers the requests of the tenants', async () => {
    t.remote.openRequests.mockResolvedValueOnce([
      { verticalTenantId: TENANT, hostname: 'erp.client.com', request: 'ADD' },
      { verticalTenantId: OTHER, hostname: 'x.okapi.app', request: 'ADD' },
    ]);
    const r = await t.service.sweep(ACTOR);
    expect(r).toMatchObject({ imported: 2, errors: [] });
    expect(t.rows.map((d) => d.hostname)).toEqual(['erp.client.com']);
    expect(t.remote.apply).toHaveBeenCalledWith(
      OTHER,
      expect.objectContaining({ status: 'DISABLED', message: expect.stringContaining('platform') }),
    );
  });
});

describe('hosts accepted by the OIDC clients', () => {
  it('mirrors the redirect paths of the subdomain, then removes only that host', () => {
    const before = {
      redirectUris: ['https://shop.okapi.app/api/auth/callback', 'https://central.okapi.app/cb'],
      webOrigins: ['https://shop.okapi.app'],
    };
    const after = withHost(before, 'erp.client.com', 'shop.okapi.app');
    expect(after.redirectUris).toContain('https://erp.client.com/api/auth/callback');
    expect(after.redirectUris).not.toContain('https://erp.client.com/cb');
    expect(withHost(after, 'erp.client.com', 'shop.okapi.app')).toEqual(after);
    expect(withoutHost(after, 'erp.client.com')).toEqual(before);
  });
});
