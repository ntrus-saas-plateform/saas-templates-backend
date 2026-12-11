import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import type { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type { VerticalRepositoryPort } from '../../domain/ports/vertical-repository.port.js';
import type { Vertical } from '../../domain/vertical/vertical.entity.js';
import { RuntimeStatusUseCase } from './runtime-status.use-case.js';

const CONFIG = {
  EDGE_BB_CONTROL_BASE_URL: 'http://bb.test',
  EDGE_BB_CONTROL_TOKEN: 'lab-token',
  EDGE_BB_CONTROL_ALLOW_INSECURE_HTTP: true,
} as EnvironmentConfig;

function vertical(id: string, code: string, status: string): Vertical {
  return {
    id,
    code,
    slug: code.toLowerCase(),
    displayName: code,
    description: null,
    status: status as Vertical['status'],
    iconRef: null,
    visualIdentityRef: null,
    imageRef: null,
    themeColors: {},
    translations: {},
    keycloakOrganizationId: null,
    configurationVersion: 1,
    activatedAt: null,
    suspendedAt: null,
    deactivatedAt: null,
    suspensionReason: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    createdBy: null,
    updatedBy: null,
  } as Vertical;
}

type FetchReply = { ok: boolean; status: number; body: unknown };

/**
 * Routes the client's fetch calls. The handler may throw to simulate a
 * transport failure (ECONNREFUSED etc.).
 */
function stubFetch(handler: (url: string) => FetchReply) {
  const fetchMock = vi.fn(async (input: unknown) => {
    const reply = handler(String(input));
    return {
      ok: reply.ok,
      status: reply.status,
      text: async () => JSON.stringify(reply.body),
    } as unknown as Response;
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function makeVerticals(items: Vertical[]): VerticalRepositoryPort {
  return {
    list: vi.fn(async () => ({ items, total: items.length })),
  } as unknown as VerticalRepositoryPort;
}

function makeDb(rows: Array<{ vertical_id: string; tenant_ref: string }>): ControlPlaneDatabaseService {
  return {
    getPool: () => ({ query: vi.fn(async () => ({ rows })) }),
  } as unknown as ControlPlaneDatabaseService;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('RuntimeStatusUseCase', () => {
  it('reports BB UP and a vertical runtime reachable on HTTP 200', async () => {
    const fetchMock = stubFetch((url) => {
      if (url.endsWith('/control/v1/health')) {
        return { ok: true, status: 200, body: { status: 'UP' } };
      }
      if (url.includes('/control/v1/tenants/tenant-1/state')) {
        return { ok: true, status: 200, body: { status: 'active' } };
      }
      throw new Error(`unexpected url ${url}`);
    });
    const useCase = new RuntimeStatusUseCase(
      CONFIG,
      makeVerticals([vertical('v1', 'PHARMACY', 'ACTIVE')]),
      makeDb([{ vertical_id: 'v1', tenant_ref: 'tenant-1' }]),
    );

    const report = await useCase.execute();

    expect(report.businessBackend).toMatchObject({
      configured: true,
      reachable: true,
      status: 'UP',
      httpStatus: 200,
      url: 'http://bb.test',
    });
    expect(report.businessBackend.latencyMs).toBeTypeOf('number');
    expect(report.verticals).toHaveLength(1);
    expect(report.verticals[0]).toMatchObject({
      id: 'v1',
      reachable: true,
      state: 'ACTIVE',
      tenantRef: 'tenant-1',
      detail: null,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('marks every vertical BB_UNREACHABLE when the transport fails, without per-tenant probes', async () => {
    const fetchMock = stubFetch(() => {
      throw new Error('connect ECONNREFUSED 127.0.0.1:3100');
    });
    const useCase = new RuntimeStatusUseCase(
      CONFIG,
      makeVerticals([
        vertical('v1', 'PHARMACY', 'ACTIVE'),
        vertical('v2', 'EDGE_HOTELS', 'CONFIGURING'),
      ]),
      makeDb([{ vertical_id: 'v1', tenant_ref: 'tenant-1' }]),
    );

    const report = await useCase.execute();

    expect(report.businessBackend).toMatchObject({
      reachable: false,
      status: 'DOWN',
      httpStatus: null,
    });
    expect(report.businessBackend.detail).toContain('ECONNREFUSED');
    expect(report.verticals).toHaveLength(2);
    for (const v of report.verticals) {
      expect(v.reachable).toBe(false);
      expect(v.state).toBe('BB_UNREACHABLE');
    }
    // Only the BB health probe ran — no tenant state calls on a dead backend.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('treats a 503 health response as DOWN (reachable transport, unhealthy service)', async () => {
    stubFetch(() => ({ ok: false, status: 503, body: { status: 'DOWN' } }));
    const useCase = new RuntimeStatusUseCase(
      CONFIG,
      makeVerticals([vertical('v1', 'PHARMACY', 'ACTIVE')]),
      makeDb([{ vertical_id: 'v1', tenant_ref: 'tenant-1' }]),
    );

    const report = await useCase.execute();

    expect(report.businessBackend).toMatchObject({
      reachable: true,
      status: 'DOWN',
      httpStatus: 503,
    });
    expect(report.verticals[0]).toMatchObject({
      reachable: false,
      state: 'BB_UNREACHABLE',
      detail: 'Business backend DOWN',
    });
  });

  it('reports NO_RUNTIME for a vertical without provisioned BB tenant refs', async () => {
    stubFetch(() => ({ ok: true, status: 200, body: { status: 'UP' } }));
    const useCase = new RuntimeStatusUseCase(
      CONFIG,
      makeVerticals([vertical('v1', 'PHARMACY', 'ACTIVE')]),
      makeDb([]),
    );

    const report = await useCase.execute();

    expect(report.verticals[0]).toMatchObject({
      reachable: false,
      state: 'NO_RUNTIME',
      tenantRef: null,
    });
    expect(report.verticals[0]?.detail).toContain('Aucun runtime BB provisionné');
  });

  it('reports NOT_FOUND when BB does not know the provisioned tenant', async () => {
    stubFetch((url) => {
      if (url.endsWith('/control/v1/health')) {
        return { ok: true, status: 200, body: { status: 'UP' } };
      }
      return { ok: false, status: 404, body: { message: 'Tenant introuvable' } };
    });
    const useCase = new RuntimeStatusUseCase(
      CONFIG,
      makeVerticals([vertical('v1', 'PHARMACY', 'ACTIVE')]),
      makeDb([{ vertical_id: 'v1', tenant_ref: 'ghost' }]),
    );

    const report = await useCase.execute();

    expect(report.verticals[0]).toMatchObject({
      reachable: false,
      state: 'NOT_FOUND',
      tenantRef: 'ghost',
    });
  });

  it('fails closed when EDGE_BB_CONTROL_BASE_URL is missing', async () => {
    const fetchMock = stubFetch(() => {
      throw new Error('fetch should not be called');
    });
    const useCase = new RuntimeStatusUseCase(
      { ...CONFIG, EDGE_BB_CONTROL_BASE_URL: undefined } as EnvironmentConfig,
      makeVerticals([vertical('v1', 'PHARMACY', 'ACTIVE')]),
      makeDb([]),
    );

    const report = await useCase.execute();

    expect(report.businessBackend).toMatchObject({
      configured: false,
      reachable: false,
      status: 'UNCONFIGURED',
    });
    expect(report.verticals[0]).toMatchObject({
      reachable: false,
      state: 'BB_UNREACHABLE',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('excludes archived verticals from the report', async () => {
    stubFetch(() => ({ ok: true, status: 200, body: { status: 'UP' } }));
    const useCase = new RuntimeStatusUseCase(
      CONFIG,
      makeVerticals([
        vertical('v1', 'PHARMACY', 'ACTIVE'),
        vertical('v9', 'OLD_ONE', 'ARCHIVED'),
      ]),
      makeDb([]),
    );

    const report = await useCase.execute();

    expect(report.verticals.map((v) => v.id)).toEqual(['v1']);
  });
});
