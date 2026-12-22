import type { Pool, PoolClient } from 'pg';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type {
  OverviewActivityItem,
  OverviewSource,
  OverviewStateCounts,
  ProvisioningOverviewFilters,
  ProvisioningOverviewRepositoryPort,
  ProvisioningOverviewSnapshot,
} from '../../domain/provisioning/provisioning-overview.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const QUEUE_LIMIT = 8;

/** Source → physical table (for deployment detection). */
const TABLES: Record<OverviewSource, string> = {
  provisioning_requests: 'edge_p7_provisioning_requests',
  provisioning_authorizations: 'edge_provisioning_authorizations',
  tenant_lifecycle: 'edge_p7_tenant_lifecycle_records',
  workflows: 'edge_p7_workflow_instances',
  workflow_human_tasks: 'edge_p7_workflow_human_tasks',
  workflow_dead_letters: 'edge_p7_workflow_dead_letters',
  activation_records: 'edge_p7_activation_records',
  vertical_control_endpoints: 'edge_p7_vertical_control_endpoints',
  placement_requests: 'edge_p7_placement_requests',
  capacity_inventory: 'edge_p7_capacity_inventory',
  reconciliation_findings: 'edge_p7_reconciliation_findings',
};



type Row = Record<string, unknown>;

function iso(v: unknown): string {
  return v instanceof Date ? v.toISOString() : String(v ?? '');
}
function strOrNull(v: unknown): string | null {
  return v == null ? null : String(v);
}

/**
 * Read-only aggregation over P7 domain tables for the console dashboard.
 * Runs in a single REPEATABLE READ, READ ONLY transaction so every figure
 * comes from the same snapshot. Never writes, never touches business data.
 */
export class PgProvisioningOverviewRepository implements ProvisioningOverviewRepositoryPort {
  constructor(private readonly controlPlaneDatabase: ControlPlaneDatabaseService) {}

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  async snapshot(filters: ProvisioningOverviewFilters): Promise<ProvisioningOverviewSnapshot> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const deployed = await this.deployedTables(client);
      const has = (s: OverviewSource) => deployed.has(TABLES[s]);

      const verticalId = filters.verticalId && UUID_RE.test(filters.verticalId) ? filters.verticalId : null;
      const slot = filters.environmentSlot?.trim().toUpperCase() || null;

      /** WHERE fragment + params for vertical / created_at window. */
      const scope = (opts: { vertical?: boolean; slot?: boolean; createdCol?: string }) => {
        const where: string[] = [];
        const params: unknown[] = [];
        if (opts.vertical !== false && verticalId) {
          params.push(verticalId);
          where.push(`vertical_id = $${params.length}`);
        }
        if (opts.slot && slot) {
          params.push(slot);
          where.push(`environment_slot = $${params.length}`);
        }
        const col = opts.createdCol ?? 'created_at';
        if (filters.from) {
          params.push(filters.from);
          where.push(`${col} >= $${params.length}`);
        }
        if (filters.to) {
          params.push(filters.to);
          where.push(`${col} <= $${params.length}`);
        }
        return { sql: where.length ? ` WHERE ${where.join(' AND ')}` : '', params };
      };

      const grouped = async (
        source: OverviewSource,
        statusCol: string,
        opts: Parameters<typeof scope>[0] = {},
      ): Promise<Record<string, number> | null> => {
        if (!has(source)) return null;
        const s = scope(opts);
        const { rows } = await client.query<{ k: string; n: string }>(
          `SELECT ${statusCol} AS k, COUNT(*)::text AS n FROM ${TABLES[source]}${s.sql} GROUP BY 1`,
          s.params,
        );
        return Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
      };

      const counts: OverviewStateCounts = {
        provisioning_requests: await grouped('provisioning_requests', 'request_status', { slot: true }),
        provisioning_authorizations: await this.authorizationsAtRisk(client, has, verticalId, slot),
        tenant_lifecycle: await grouped('tenant_lifecycle', 'lifecycle_status'),
        workflows: await grouped('workflows', 'state'),
        // Human tasks / dead letters have no vertical column: scoped via workflow.
        workflow_human_tasks: await this.viaWorkflow(client, has, 'workflow_human_tasks', 'status', verticalId),
        workflow_dead_letters: await this.viaWorkflow(client, has, 'workflow_dead_letters', 'status', verticalId),
        activation_records: await grouped('activation_records', 'activation_status'),
        vertical_control_endpoints: await grouped('vertical_control_endpoints', 'status'),
        placement_requests: await grouped('placement_requests', 'request_status'),
        capacity_inventory: await grouped('capacity_inventory', 'capacity_status', { vertical: false }),
        reconciliation_findings: await grouped('reconciliation_findings', 'finding_status'),
      };

      let findingsBySeverity: Record<string, number> | null = null;
      if (has('reconciliation_findings')) {
        const s = scope({});
        const extra = s.sql ? `${s.sql} AND` : ' WHERE';
        const { rows } = await client.query<{ k: string; n: string }>(
          `SELECT severity AS k, COUNT(*)::text AS n FROM edge_p7_reconciliation_findings${extra}
             finding_status IN ('OPEN','REMEDIATING','QUARANTINED') GROUP BY 1`,
          s.params,
        );
        findingsBySeverity = Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
      }

      const list = async (
        source: OverviewSource,
        sql: (where: string, limitParam: string) => string,
        map: (r: Row) => OverviewActivityItem,
        opts: Parameters<typeof scope>[0] & { extraWhere?: string } = {},
      ): Promise<OverviewActivityItem[]> => {
        if (!has(source)) return [];
        const s = scope(opts);
        const clauses = [s.sql.replace(/^ WHERE /, ''), opts.extraWhere].filter(Boolean);
        const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
        s.params.push(QUEUE_LIMIT);
        const { rows } = await client.query<Row>(sql(where, `$${s.params.length}`), s.params);
        return rows.map(map);
      };

      const queues: ProvisioningOverviewSnapshot['queues'] = {
        recentRequests: await list(
          'provisioning_requests',
          (w, l) =>
            `SELECT id, request_number, request_status, vertical_id, vertical_tenant_id, operation, created_at
               FROM edge_p7_provisioning_requests${w} ORDER BY created_at DESC LIMIT ${l}`,
          (r) => ({
            kind: 'request',
            id: String(r.id),
            status: String(r.request_status),
            verticalId: strOrNull(r.vertical_id),
            tenantId: strOrNull(r.vertical_tenant_id),
            label: `${String(r.request_number ?? r.id)} · ${String(r.operation ?? '')}`.trim(),
            at: iso(r.created_at),
            href: `/edge/provisioning-requests/${String(r.id)}`,
          }),
          { slot: true },
        ),
        interventions: await list(
          'workflows',
          (w, l) =>
            `SELECT id, workflow_type, state, vertical_id, current_step_key, updated_at
               FROM edge_p7_workflow_instances${w} ORDER BY updated_at DESC LIMIT ${l}`,
          (r) => ({
            kind: 'workflow_intervention',
            id: String(r.id),
            status: String(r.state),
            verticalId: strOrNull(r.vertical_id),
            tenantId: null,
            label: `${String(r.workflow_type)} · ${String(r.current_step_key ?? '—')}`,
            at: iso(r.updated_at),
            href: `/edge/provisioning/workflows/${String(r.id)}`,
          }),
          { extraWhere: `state IN ('REQUIRES_INTERVENTION','WAITING_APPROVAL','PAUSED','COMPENSATION_FAILED')` },
        ),
        failures: await list(
          'workflows',
          (w, l) =>
            `SELECT id, workflow_type, state, vertical_id, current_step_key, updated_at
               FROM edge_p7_workflow_instances${w} ORDER BY updated_at DESC LIMIT ${l}`,
          (r) => ({
            kind: 'workflow_failed',
            id: String(r.id),
            status: String(r.state),
            verticalId: strOrNull(r.vertical_id),
            tenantId: null,
            label: `${String(r.workflow_type)} · ${String(r.current_step_key ?? '—')}`,
            at: iso(r.updated_at),
            href: `/edge/provisioning/workflows/${String(r.id)}`,
          }),
          { extraWhere: `state IN ('FAILED','TIMED_OUT')` },
        ),
        recentActivations: await list(
          'activation_records',
          (w, l) =>
            `SELECT id, tenant_id, vertical_id, activation_status, activated_at, updated_at
               FROM edge_p7_activation_records${w} ORDER BY COALESCE(activated_at, updated_at) DESC LIMIT ${l}`,
          (r) => ({
            kind: 'activation',
            id: String(r.id),
            status: String(r.activation_status),
            verticalId: strOrNull(r.vertical_id),
            tenantId: strOrNull(r.tenant_id),
            label: String(r.tenant_id),
            at: iso(r.activated_at ?? r.updated_at),
            href: `/edge/provisioning/readiness`,
          }),
          { extraWhere: `activation_status IN ('ACTIVE','READY_FOR_ACTIVATION','ACTIVATING','FAILED','BLOCKED')` },
        ),
        recentLifecycle: await list(
          'tenant_lifecycle',
          (w, l) =>
            `SELECT id, tenant_id, vertical_id, lifecycle_status, updated_at
               FROM edge_p7_tenant_lifecycle_records${w} ORDER BY updated_at DESC LIMIT ${l}`,
          (r) => ({
            kind: 'lifecycle',
            id: String(r.id),
            status: String(r.lifecycle_status),
            verticalId: strOrNull(r.vertical_id),
            tenantId: strOrNull(r.tenant_id),
            label: String(r.tenant_id),
            at: iso(r.updated_at),
            href: `/edge/provisioning/lifecycle`,
          }),
          { extraWhere: `lifecycle_status <> 'ACTIVE'` },
        ),
        divergences: await list(
          'reconciliation_findings',
          (w, l) =>
            `SELECT id, finding_code, severity, finding_status, tenant_id, vertical_id, created_at
               FROM edge_p7_reconciliation_findings${w}
              ORDER BY CASE severity WHEN 'CRITICAL' THEN 0 WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END,
                       created_at DESC LIMIT ${l}`,
          (r) => ({
            kind: 'divergence',
            id: String(r.id),
            status: `${String(r.severity)} · ${String(r.finding_status)}`,
            verticalId: strOrNull(r.vertical_id),
            tenantId: strOrNull(r.tenant_id),
            label: String(r.finding_code),
            at: iso(r.created_at),
            href: `/edge/provisioning/reconciliation`,
          }),
          { extraWhere: `finding_status IN ('OPEN','REMEDIATING','QUARANTINED')` },
        ),
        backendAlerts: await list(
          'vertical_control_endpoints',
          (w, l) =>
            `SELECT id, code, status, vertical_id, last_health_status, updated_at
               FROM edge_p7_vertical_control_endpoints${w} ORDER BY updated_at DESC LIMIT ${l}`,
          (r) => ({
            kind: 'backend',
            id: String(r.id),
            status: String(r.status),
            verticalId: strOrNull(r.vertical_id),
            tenantId: null,
            label: `${String(r.code)} · ${String(r.last_health_status ?? 'UNKNOWN')}`,
            at: iso(r.updated_at),
            href: `/edge/provisioning/vertical-controls/endpoints/${String(r.id)}`,
          }),
          { extraWhere: `status IN ('DEGRADED','UNAVAILABLE','QUARANTINED')` },
        ),
      };

      await client.query('COMMIT');
      return { counts, findingsBySeverity, queues };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
  }

  private async deployedTables(client: PoolClient): Promise<Set<string>> {
    const names = Object.values(TABLES);
    const { rows } = await client.query<{ name: string }>(
      `SELECT n AS name FROM unnest($1::text[]) AS n WHERE to_regclass(n) IS NOT NULL`,
      [names],
    );
    return new Set(rows.map((r) => r.name));
  }

  /**
   * Authorizations still backing a non-terminal request that are revoked or
   * expired — the ones that must block further provisioning steps.
   */
  private async authorizationsAtRisk(
    client: PoolClient,
    has: (s: OverviewSource) => boolean,
    verticalId: string | null,
    slot: string | null,
  ): Promise<Record<string, number> | null> {
    if (!has('provisioning_authorizations') || !has('provisioning_requests')) return null;
    const params: unknown[] = [];
    const extra: string[] = [];
    if (verticalId) {
      params.push(verticalId);
      extra.push(`r.vertical_id = $${params.length}`);
    }
    if (slot) {
      params.push(slot);
      extra.push(`r.environment_slot = $${params.length}`);
    }
    const { rows } = await client.query<{ k: string; n: string }>(
      `SELECT CASE WHEN a.revocation_status = 'REVOKED' THEN 'REVOKED' ELSE 'EXPIRED' END AS k,
              COUNT(DISTINCT a.id)::text AS n
         FROM edge_provisioning_authorizations a
         JOIN edge_p7_provisioning_requests r ON r.authorization_row_id = a.id
        WHERE r.request_status IN ('REQUESTED','ACCEPTED')
          AND (a.revocation_status = 'REVOKED' OR (a.expires_at IS NOT NULL AND a.expires_at <= NOW()))
          ${extra.length ? `AND ${extra.join(' AND ')}` : ''}
        GROUP BY 1`,
      params,
    );
    return Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
  }

  private async viaWorkflow(
    client: PoolClient,
    has: (s: OverviewSource) => boolean,
    source: 'workflow_human_tasks' | 'workflow_dead_letters',
    statusCol: string,
    verticalId: string | null,
  ): Promise<Record<string, number> | null> {
    if (!has(source)) return null;
    const params: unknown[] = [];
    let join = '';
    if (verticalId && has('workflows')) {
      params.push(verticalId);
      join = ` JOIN edge_p7_workflow_instances w ON w.id = t.workflow_id AND w.vertical_id = $1`;
    }
    const { rows } = await client.query<{ k: string; n: string }>(
      `SELECT t.${statusCol} AS k, COUNT(*)::text AS n FROM ${TABLES[source]} t${join} GROUP BY 1`,
      params,
    );
    return Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
  }
}
