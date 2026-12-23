import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type { VerticalRepositoryPort } from '../../domain/ports/vertical-repository.port.js';
import type { Vertical } from '../../domain/vertical/vertical.entity.js';
import { ControlV1BusinessBackendClient } from '../../infrastructure/vertical-control/control-v1-business-backend.client.js';

export const RUNTIME_STATUS_USE_CASE = Symbol('RUNTIME_STATUS_USE_CASE');

/** Probe budget for status lights — never hold the request for the 180s prod default. */
const PROBE_TIMEOUT_MS = 2_500;
/** Cap tenant refs probed per vertical (latest provisioning first). */
const MAX_TENANT_REFS_PER_VERTICAL = 3;

export type BusinessBackendRuntimeStatus = {
  configured: boolean;
  url: string | null;
  /** True when an HTTP response was received (transport-level reachability). */
  reachable: boolean;
  status: 'UP' | 'DEGRADED' | 'DOWN' | 'UNCONFIGURED';
  httpStatus: number | null;
  latencyMs: number | null;
  detail: string | null;
  checkedAt: string;
};

export type VerticalRuntimeStatus = {
  id: string;
  code: string;
  displayName: string;
  lifecycleStatus: string;
  /** True only when BB answered 200 for this vertical's runtime tenant. */
  reachable: boolean;
  /** ACTIVE | READY | NOT_FOUND | NO_RUNTIME | BB_UNREACHABLE | HTTP_xxx … */
  state: string;
  detail: string | null;
  tenantRef: string | null;
  latencyMs: number | null;
  checkedAt: string;
};

export type RuntimeStatusReport = {
  businessBackend: BusinessBackendRuntimeStatus;
  verticals: VerticalRuntimeStatus[];
  checkedAt: string;
};

function errorDetail(err: unknown): string {
  if (err instanceof Error) return err.message.slice(0, 300);
  return String(err).slice(0, 300);
}

/**
 * Live reachability report backing the console status lights:
 * - business backend: `GET /control/v1/health` (ADR-054), short probe timeout;
 * - each vertical: its provisioned BB tenant refs → `GET /control/v1/tenants/:id/state`.
 *
 * Never fabricates success: a light is green only on an actual HTTP 200.
 */
export class RuntimeStatusUseCase {
  private readonly probe: ControlV1BusinessBackendClient;

  constructor(
    private readonly config: EnvironmentConfig,
    private readonly verticals: VerticalRepositoryPort,
    private readonly db: ControlPlaneDatabaseService,
  ) {
    this.probe = new ControlV1BusinessBackendClient({
      baseUrl: config.EDGE_BB_CONTROL_BASE_URL,
      token: config.EDGE_BB_CONTROL_TOKEN,
      allowInsecureHttp: config.EDGE_BB_CONTROL_ALLOW_INSECURE_HTTP,
      timeoutMs: PROBE_TIMEOUT_MS,
    });
  }

  async execute(): Promise<RuntimeStatusReport> {
    const checkedAt = new Date().toISOString();
    const [businessBackend, { items }, { refs, error: refLookupError }] = await Promise.all([
      this.probeBusinessBackend(),
      this.verticals.list({ page: 1, limit: 100 }),
      this.loadTenantRefs(),
    ]);

    const verticals = await Promise.all(
      items
        .filter((vertical) => vertical.status !== 'ARCHIVED')
        .map((vertical) =>
          this.probeVertical(
            vertical,
            refs.get(vertical.id) ?? [],
            businessBackend,
            refLookupError,
          ),
        ),
    );

    return { businessBackend, verticals, checkedAt };
  }

  private async probeBusinessBackend(): Promise<BusinessBackendRuntimeStatus> {
    const checkedAt = new Date().toISOString();
    const url = this.config.EDGE_BB_CONTROL_BASE_URL?.trim() || null;
    if (!this.probe.isConfigured() || !url) {
      return {
        configured: false,
        url: null,
        reachable: false,
        status: 'UNCONFIGURED',
        httpStatus: null,
        latencyMs: null,
        detail: 'EDGE_BB_CONTROL_BASE_URL non configuré',
        checkedAt,
      };
    }

    const started = Date.now();
    try {
      const res = await this.probe.health();
      const latencyMs = Date.now() - started;
      const bodyStatus =
        typeof res.body.status === 'string' ? res.body.status.toUpperCase() : null;
      const status: BusinessBackendRuntimeStatus['status'] = res.ok
        ? bodyStatus === 'DEGRADED'
          ? 'DEGRADED'
          : 'UP'
        : bodyStatus === 'DEGRADED'
          ? 'DEGRADED'
          : 'DOWN';
      return {
        configured: true,
        url,
        reachable: true,
        status,
        httpStatus: res.status,
        latencyMs,
        detail: res.ok ? null : (res.text?.slice(0, 200) || `HTTP ${res.status}`),
        checkedAt,
      };
    } catch (err) {
      return {
        configured: true,
        url,
        reachable: false,
        status: 'DOWN',
        httpStatus: null,
        latencyMs: Date.now() - started,
        detail: errorDetail(err),
        checkedAt,
      };
    }
  }

  /**
   * BB tenant refs per vertical: the ids handed to `bb_control` at provisioning
   * (`edge_subscription_provisioning_requests.tenant_ref`), newest first.
   */
  private async loadTenantRefs(): Promise<{
    refs: Map<string, string[]>;
    error: string | null;
  }> {
    const refs = new Map<string, string[]>();
    try {
      const result = await this.db
        .getPool()
        .query<{ vertical_id: string; tenant_ref: string }>(
          `SELECT s.vertical_id::text AS vertical_id, pr.tenant_ref
             FROM edge_subscription_provisioning_requests pr
             JOIN edge_subscriptions s ON s.id = pr.subscription_id
            WHERE pr.tenant_ref IS NOT NULL AND pr.tenant_ref <> ''
            ORDER BY pr.created_at DESC`,
        );
      for (const row of result.rows) {
        const list = refs.get(row.vertical_id) ?? [];
        if (!list.includes(row.tenant_ref) && list.length < MAX_TENANT_REFS_PER_VERTICAL) {
          list.push(row.tenant_ref);
        }
        refs.set(row.vertical_id, list);
      }
      return { refs, error: null };
    } catch (err) {
      // Status lights must not hard-fail on the lookup — degrade with an honest reason.
      return { refs, error: errorDetail(err) };
    }
  }

  private async probeVertical(
    vertical: Vertical,
    tenantRefs: string[],
    businessBackend: BusinessBackendRuntimeStatus,
    refLookupError: string | null,
  ): Promise<VerticalRuntimeStatus> {
    const base = {
      id: vertical.id,
      code: vertical.code,
      displayName: vertical.displayName,
      lifecycleStatus: vertical.status,
      tenantRef: tenantRefs[0] ?? null,
      latencyMs: null as number | null,
    };
    const stamp = () => ({ ...base, checkedAt: new Date().toISOString() });

    if (!businessBackend.configured || businessBackend.status === 'UNCONFIGURED') {
      return {
        ...stamp(),
        reachable: false,
        state: 'BB_UNREACHABLE',
        detail: 'EDGE_BB_CONTROL_BASE_URL non configuré',
      };
    }
    if (!businessBackend.reachable) {
      return {
        ...stamp(),
        reachable: false,
        state: 'BB_UNREACHABLE',
        detail: businessBackend.detail ?? 'Business backend injoignable',
      };
    }
    if (businessBackend.status !== 'UP') {
      return {
        ...stamp(),
        reachable: false,
        state: 'BB_UNREACHABLE',
        detail: `Business backend ${businessBackend.status}`,
      };
    }
    if (!tenantRefs.length) {
      return {
        ...stamp(),
        reachable: false,
        state: 'NO_RUNTIME',
        detail: refLookupError
          ? `Aucun runtime BB provisionné (lookup: ${refLookupError})`
          : 'Aucun runtime BB provisionné pour cette verticale',
      };
    }

    let last: VerticalRuntimeStatus | null = null;
    for (const ref of tenantRefs) {
      const started = Date.now();
      try {
        const res = await this.probe.getTenantState(ref);
        const latencyMs = Date.now() - started;
        if (res.status === 200) {
          const rawState =
            typeof res.body.status === 'string'
              ? res.body.status
              : typeof res.body.state === 'string'
                ? res.body.state
                : 'ACTIVE';
          return {
            ...stamp(),
            tenantRef: ref,
            reachable: true,
            state: rawState.toUpperCase(),
            latencyMs,
            detail: null,
          };
        }
        last = {
          ...stamp(),
          tenantRef: ref,
          reachable: false,
          state: res.status === 404 ? 'NOT_FOUND' : `HTTP_${res.status}`,
          latencyMs,
          detail: res.text ? res.text.slice(0, 200) : `HTTP ${res.status}`,
        };
        // BB answered with a server error — stop probing the remaining refs.
        if (res.status >= 500) break;
      } catch (err) {
        last = {
          ...stamp(),
          tenantRef: ref,
          reachable: false,
          state: 'BB_UNREACHABLE',
          latencyMs: Date.now() - started,
          detail: errorDetail(err),
        };
        break;
      }
    }
    return last!;
  }
}
