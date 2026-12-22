import { initialStages } from '../../domain/tenant-provisioning/tenant-provisioning-run.js';
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type {
  TenantProvisioningRun,
  TenantProvisioningRunRepositoryPort,
} from '../../domain/tenant-provisioning/tenant-provisioning-run.js';

type Row = Record<string, unknown>;

function toRun(r: Row): TenantProvisioningRun {
  return {
    id: String(r.id),
    provisioningRequestId: String(r.provisioning_request_id),
    verticalTenantId: String(r.vertical_tenant_id),
    verticalId: String(r.vertical_id),
    accountId: String(r.account_id),
    subscriptionId: String(r.subscription_id),
    authorizationRowId: String(r.authorization_row_id),
    authorizationId: String(r.authorization_id),
    authorizationVersion: Number(r.authorization_version),
    correlationId: String(r.correlation_id),
    status: r.status as TenantProvisioningRun['status'],
    currentStage: (r.current_stage as TenantProvisioningRun['currentStage']) ?? null,
    // Runs created before a stage was introduced show it as PENDING.
    stages: { ...initialStages(), ...(r.stages as Partial<TenantProvisioningRun['stages']>) },
    context: (r.context as TenantProvisioningRun['context']) ?? {},
    lastErrorCode: (r.last_error_code as string) ?? null,
    lastErrorMessage: (r.last_error_message as string) ?? null,
    nextAttemptAt: r.next_attempt_at ? new Date(r.next_attempt_at as string) : null,
    version: Number(r.version),
    createdBy: String(r.created_by),
    createdAt: new Date(r.created_at as string),
    updatedAt: new Date(r.updated_at as string),
    completedAt: r.completed_at ? new Date(r.completed_at as string) : null,
  };
}

export class PgTenantProvisioningRunRepository implements TenantProvisioningRunRepositoryPort {
  constructor(private readonly pool: () => Pool) {}

  async create(run: Omit<TenantProvisioningRun, 'version' | 'createdAt' | 'updatedAt'>) {
    const client = await this.pool().connect();
    try {
      await client.query('BEGIN');
      const r = await client.query(
        `INSERT INTO edge_p7_tenant_provisioning_runs
          (id, provisioning_request_id, vertical_tenant_id, vertical_id, account_id, subscription_id,
           authorization_row_id, authorization_id, authorization_version, correlation_id, status,
           current_stage, stages, context, next_attempt_at, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (provisioning_request_id) DO NOTHING
         RETURNING *`,
        [
          run.id, run.provisioningRequestId, run.verticalTenantId, run.verticalId, run.accountId,
          run.subscriptionId, run.authorizationRowId, run.authorizationId, run.authorizationVersion,
          run.correlationId, run.status, run.currentStage, JSON.stringify(run.stages),
          JSON.stringify(run.context), run.nextAttemptAt, run.createdBy,
        ],
      );
      if (r.rowCount === 0) {
        await client.query('ROLLBACK');
        const existing = await this.getByProvisioningRequest(run.provisioningRequestId);
        if (!existing) throw new DomainError(ErrorCode.CONFLICT, 'Run creation conflict');
        return existing;
      }
      await client.query(
        `INSERT INTO edge_p7_tenant_provisioning_run_events (id, run_id, action, stage, status, details, actor_id)
         VALUES ($1,$2,'CREATED',$3,$4,$5,$6)`,
        [randomUUID(), run.id, run.currentStage, run.status, JSON.stringify({ verticalTenantId: run.verticalTenantId }), run.createdBy],
      );
      await client.query('COMMIT');
      return toRun(r.rows[0]);
    } catch (e) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw e;
    } finally {
      client.release();
    }
  }

  async get(id: string) {
    const r = await this.pool().query('SELECT * FROM edge_p7_tenant_provisioning_runs WHERE id = $1', [id]);
    return r.rows[0] ? toRun(r.rows[0]) : null;
  }

  async getByProvisioningRequest(provisioningRequestId: string) {
    const r = await this.pool().query(
      'SELECT * FROM edge_p7_tenant_provisioning_runs WHERE provisioning_request_id = $1',
      [provisioningRequestId],
    );
    return r.rows[0] ? toRun(r.rows[0]) : null;
  }

  async list(filter: { status?: string; verticalId?: string; provisioningRequestId?: string; limit?: number; offset?: number }) {
    const where: string[] = [];
    const params: unknown[] = [];
    if (filter.status) {
      params.push(filter.status);
      where.push(`status = $${params.length}`);
    }
    if (filter.verticalId) {
      params.push(filter.verticalId);
      where.push(`vertical_id = $${params.length}`);
    }
    if (filter.provisioningRequestId) {
      params.push(filter.provisioningRequestId);
      where.push(`provisioning_request_id = $${params.length}`);
    }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = await this.pool().query(`SELECT count(*)::int n FROM edge_p7_tenant_provisioning_runs ${w}`, params);
    params.push(Math.min(filter.limit ?? 50, 200), filter.offset ?? 0);
    const r = await this.pool().query(
      `SELECT * FROM edge_p7_tenant_provisioning_runs ${w} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );
    return { items: r.rows.map(toRun), total: total.rows[0].n as number };
  }

  async claimDue(input: { workerId: string; leaseMs: number; limit: number; workflowId?: string }) {
    const r = await this.pool().query(
      `UPDATE edge_p7_tenant_provisioning_runs t
          SET lease_owner = $1, lease_expires_at = NOW() + make_interval(secs => $2::int / 1000.0)
        WHERE t.id IN (
          SELECT id FROM edge_p7_tenant_provisioning_runs
           WHERE status IN ('PENDING','RUNNING','WAITING')
             AND (next_attempt_at IS NULL OR next_attempt_at <= NOW()
                  OR ($4::text IS NOT NULL AND status = 'WAITING' AND context::text LIKE '%' || $4 || '%'))
             AND (lease_expires_at IS NULL OR lease_expires_at < NOW())
           ORDER BY next_attempt_at NULLS FIRST
           LIMIT $3
           FOR UPDATE SKIP LOCKED)
        RETURNING t.*`,
      [input.workerId, input.leaseMs, input.limit, input.workflowId ?? null],
    );
    return r.rows.map(toRun);
  }

  async save(
    run: TenantProvisioningRun,
    event: { action: string; stage: string | null; details: Record<string, unknown>; actorId: string },
    options: { keepLeaseMs?: number } = {},
  ) {
    // One statement = one transaction and one round trip: the event exists if and only if the
    // optimistic update went through.
    const r = await this.pool().query(
      `WITH saved AS (
         UPDATE edge_p7_tenant_provisioning_runs
            SET status = $3, current_stage = $4, stages = $5, context = $6, last_error_code = $7,
                last_error_message = $8, next_attempt_at = $9, completed_at = $10,
                lease_owner = CASE WHEN $11::int IS NULL THEN NULL ELSE lease_owner END,
                lease_expires_at = NOW() + make_interval(secs => $11::int / 1000.0), version = version + 1, updated_at = NOW()
          WHERE id = $1 AND version = $2
          RETURNING *
       ), logged AS (
         INSERT INTO edge_p7_tenant_provisioning_run_events (id, run_id, action, stage, status, details, actor_id)
         SELECT $12::uuid, saved.id, $13, $14, saved.status, $15::jsonb, $16 FROM saved
       )
       SELECT * FROM saved`,
      [
        run.id, run.version, run.status, run.currentStage, JSON.stringify(run.stages),
        JSON.stringify(run.context), run.lastErrorCode, run.lastErrorMessage, run.nextAttemptAt,
        run.completedAt, options.keepLeaseMs ?? null,
        randomUUID(), event.action, event.stage, JSON.stringify(event.details), event.actorId,
      ],
    );
    if (r.rows.length === 0) {
      throw new DomainError(ErrorCode.CONFLICT, 'Tenant provisioning run was modified concurrently');
    }
    return toRun(r.rows[0]);
  }

  async listEvents(runId: string) {
    const r = await this.pool().query(
      `SELECT * FROM edge_p7_tenant_provisioning_run_events WHERE run_id = $1 ORDER BY created_at ASC`,
      [runId],
    );
    return r.rows.map((e) => ({
      id: String(e.id),
      action: String(e.action),
      stage: (e.stage as string) ?? null,
      status: String(e.status),
      details: (e.details as Record<string, unknown>) ?? {},
      actorId: String(e.actor_id),
      createdAt: new Date(e.created_at as string),
    }));
  }

  async listAcceptedRequestsWithoutRun(limit: number) {
    const r = await this.pool().query(
      `SELECT pr.id FROM edge_p7_provisioning_requests pr
         LEFT JOIN edge_p7_tenant_provisioning_runs run ON run.provisioning_request_id = pr.id
        WHERE pr.request_status = 'ACCEPTED' AND run.id IS NULL
        ORDER BY pr.created_at ASC LIMIT $1`,
      [limit],
    );
    return r.rows.map((x) => String(x.id));
  }
}
