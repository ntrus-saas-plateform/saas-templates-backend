import { SERVICE_ACTORS } from '../../domain/service-actors.js';
import { randomUUID } from 'node:crypto';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type { ProvisioningRepositoryPort } from '../../domain/provisioning/provisioning-repository.port.js';
import {
  applyStageTick,
  initialStages,
  isTerminal,
  retryFailedRun,
  StageStatus,
  type TenantProvisioningRun,
  type TenantProvisioningRunRepositoryPort,
  TenantProvisioningRunStatus,
  TenantProvisioningStage,
} from '../../domain/tenant-provisioning/tenant-provisioning-run.js';
import type { StageExecutor } from './tenant-provisioning.stages.js';

async function audit(
  repo: AuditEventRepositoryPort,
  eventType: string,
  actorId: string,
  runId: string,
  details: Record<string, unknown>,
) {
  await repo.create({ eventType, actorId, subjectType: 'TENANT_PROVISIONING_RUN', subjectId: runId, details });
}

/**
 * Starts the master provisioning saga for an ACCEPTED P7.1 request.
 * Idempotent per provisioning request (one run, one Vertical Tenant id).
 */
export class StartTenantProvisioningRunUseCase {
  constructor(
    private readonly runs: TenantProvisioningRunRepositoryPort,
    private readonly provisioning: ProvisioningRepositoryPort,
    private readonly auditRepo: AuditEventRepositoryPort,
  ) {}

  async execute(input: { actorId: string; provisioningRequestId: string }) {
    const existing = await this.runs.getByProvisioningRequest(input.provisioningRequestId);
    if (existing) return existing;
    const req = await this.provisioning.getRequestById(input.provisioningRequestId);
    if (!req) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Provisioning request not found');
    if (String(req.requestStatus) !== 'ACCEPTED') {
      throw new DomainError(ErrorCode.INVALID_STATE_TRANSITION, `Provisioning request is ${req.requestStatus}, ACCEPTED required`);
    }
    const r = req as unknown as {
      id: string; accountId: string; verticalId: string; subscriptionId: string; authorizationRowId: string;
      authorizationId: string; authorizationVersion: number; correlationId: string; verticalTenantId: string | null;
    };
    const run = await this.runs.create({
      id: randomUUID(),
      provisioningRequestId: r.id,
      // Conditional reuse decided at P7.1 acceptance; otherwise a new Vertical Tenant identity.
      verticalTenantId: r.verticalTenantId ?? randomUUID(),
      verticalId: r.verticalId,
      accountId: r.accountId,
      subscriptionId: r.subscriptionId,
      authorizationRowId: r.authorizationRowId,
      authorizationId: r.authorizationId,
      authorizationVersion: r.authorizationVersion,
      correlationId: r.correlationId,
      status: TenantProvisioningRunStatus.PENDING,
      currentStage: TenantProvisioningStage.AUTHORIZATION,
      stages: initialStages(),
      context: {},
      lastErrorCode: null,
      lastErrorMessage: null,
      nextAttemptAt: new Date(),
      createdBy: input.actorId,
      completedAt: null,
    });
    await audit(this.auditRepo, 'p7.tenant_provisioning.run.created', input.actorId, run.id, {
      provisioningRequestId: r.id,
      verticalTenantId: run.verticalTenantId,
      verticalId: run.verticalId,
    });
    return run;
  }
}

/**
 * Worker tick: claims due runs (leased), executes exactly one stage step each,
 * persists the result with optimistic locking. Crash-safe: an expired lease is
 * re-claimed and the stage resumes from its persisted context.
 */
export class AdvanceTenantProvisioningRunsUseCase {
  constructor(
    private readonly runs: TenantProvisioningRunRepositoryPort,
    private readonly stages: Record<TenantProvisioningStage, StageExecutor>,
    private readonly auditRepo: AuditEventRepositoryPort,
    private readonly start: StartTenantProvisioningRunUseCase,
    private readonly options: {
      workerId: string;
      autoStart: boolean;
      leaseMs?: number;
      batch?: number;
      /** Runs once a tenant is live, e.g. to list it in the tenant registry. Its failure never undoes the run. */
      onSucceeded?: (run: TenantProvisioningRun) => Promise<unknown>;
    },
  ) {}

  /** `workflowId`: a child workflow just ended, resume the run that waits for it. */
  async execute(input: { workflowId?: string; skipAutoStart?: boolean } = {}): Promise<{ started: number; advanced: number; startErrors: string[] }> {
    let started = 0;
    const startErrors: string[] = [];
    if (this.options.autoStart && !input.skipAutoStart) {
      for (const requestId of await this.runs.listAcceptedRequestsWithoutRun(5)) {
        try {
          await this.start.execute({ actorId: SERVICE_ACTORS.TENANT_PROVISIONING_WORKER, provisioningRequestId: requestId });
          started += 1;
        } catch (err) {
          // One bad request must not block the others; reported to the worker log, retried next tick.
          startErrors.push(`${requestId}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
    const claimed = await this.runs.claimDue({
      workerId: this.options.workerId,
      leaseMs: this.options.leaseMs ?? 120_000,
      limit: this.options.batch ?? 5,
      workflowId: input.workflowId,
    });
    // Independent runs: one tenant must not wait for another.
    const settled = await Promise.allSettled(claimed.map((run) => this.drive(run)));
    const failure = settled.find((r) => r.status === 'rejected');
    if (failure) throw failure.reason;
    return { started, advanced: claimed.length, startErrors };
  }

  /** Chains the stages that can go on right away, under the same lease. */
  private async drive(run: TenantProvisioningRun): Promise<void> {
    const leaseMs = this.options.leaseMs ?? 120_000;
    let current = run;
    do {
      current = await this.step(current, leaseMs);
    } while (canContinueNow(current));
  }

  async step(run: TenantProvisioningRun, leaseMs?: number): Promise<TenantProvisioningRun> {
    if (isTerminal(run.status) || !run.currentStage) return run;
    const stage = run.currentStage;
    const actorId = SERVICE_ACTORS.TENANT_PROVISIONING_WORKER;
    const running: TenantProvisioningRun = {
      ...run,
      status: run.status === TenantProvisioningRunStatus.PENDING ? TenantProvisioningRunStatus.RUNNING : run.status,
      stages: {
        ...run.stages,
        [stage]: {
          ...run.stages[stage],
          status: run.stages[stage].status === StageStatus.PENDING ? StageStatus.RUNNING : run.stages[stage].status,
          startedAt: run.stages[stage].startedAt ?? new Date().toISOString(),
        },
      },
    };
    let result;
    try {
      result = await this.stages[stage](running, actorId);
    } catch (err) {
      result = {
        kind: 'FAILED' as const,
        errorCode: 'STAGE_EXECUTOR_ERROR',
        errorMessage: err instanceof Error ? err.message : String(err),
        retryable: true,
      };
    }
    const next = applyStageTick(running, stage, result);
    const saved = await this.runs.save(next, {
      action: result.kind === 'DONE' ? 'STAGE_DONE' : result.kind === 'FAILED' ? 'STAGE_FAILED' : 'STAGE_PROGRESS',
      stage,
      actorId,
      details: {
        refs: result.refs ?? {},
        ...(result.kind === 'FAILED' ? { errorCode: result.errorCode, errorMessage: result.errorMessage, retryable: result.retryable } : {}),
      },
    }, { keepLeaseMs: leaseMs && canContinueNow(next) ? leaseMs : undefined });
    if (saved.status === TenantProvisioningRunStatus.SUCCEEDED) {
      await audit(this.auditRepo, 'p7.tenant_provisioning.run.succeeded', actorId, saved.id, { verticalTenantId: saved.verticalTenantId });
      await this.options.onSucceeded?.(saved).catch((err: unknown) =>
        audit(this.auditRepo, 'p7.tenant_provisioning.run.registry_sync_failed', actorId, saved.id, {
          errorMessage: err instanceof Error ? err.message : String(err),
        }),
      );
    } else if (saved.status === TenantProvisioningRunStatus.FAILED) {
      await audit(this.auditRepo, 'p7.tenant_provisioning.run.failed', actorId, saved.id, {
        stage, errorCode: saved.lastErrorCode, errorMessage: saved.lastErrorMessage,
      });
    }
    return saved;
  }
}

function canContinueNow(run: TenantProvisioningRun): boolean {
  return !isTerminal(run.status) && run.nextAttemptAt != null && run.nextAttemptAt.getTime() <= Date.now();
}

export class RetryTenantProvisioningRunUseCase {
  constructor(private readonly runs: TenantProvisioningRunRepositoryPort, private readonly auditRepo: AuditEventRepositoryPort) {}

  async execute(input: { actorId: string; runId: string; reason: string }) {
    const run = await this.runs.get(input.runId);
    if (!run) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Run not found');
    if (!input.reason?.trim()) throw new DomainError(ErrorCode.VALIDATION_ERROR, 'A retry reason is required');
    let retried: TenantProvisioningRun;
    try {
      retried = retryFailedRun(run);
    } catch (e) {
      throw new DomainError(ErrorCode.INVALID_STATE_TRANSITION, e instanceof Error ? e.message : 'Cannot retry');
    }
    const stage = run.currentStage;
    const saved = await this.runs.save(retried, {
      action: 'RETRY', stage, actorId: input.actorId, details: { reason: input.reason, previousError: run.lastErrorCode },
    });
    await audit(this.auditRepo, 'p7.tenant_provisioning.run.retried', input.actorId, run.id, { stage, reason: input.reason });
    return saved;
  }
}

export class CancelTenantProvisioningRunUseCase {
  constructor(private readonly runs: TenantProvisioningRunRepositoryPort, private readonly auditRepo: AuditEventRepositoryPort) {}

  async execute(input: { actorId: string; runId: string; reason: string }) {
    const run = await this.runs.get(input.runId);
    if (!run) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Run not found');
    if (isTerminal(run.status)) throw new DomainError(ErrorCode.INVALID_STATE_TRANSITION, `Run is already ${run.status}`);
    if (!input.reason?.trim()) throw new DomainError(ErrorCode.VALIDATION_ERROR, 'A cancellation reason is required');
    const saved = await this.runs.save(
      { ...run, status: TenantProvisioningRunStatus.CANCELLED, completedAt: new Date(), nextAttemptAt: null, lastErrorCode: 'CANCELLED_BY_OPERATOR', lastErrorMessage: input.reason },
      { action: 'CANCEL', stage: run.currentStage, actorId: input.actorId, details: { reason: input.reason, note: 'Completed stages are NOT rolled back automatically — use lifecycle deprovision.' } },
    );
    await audit(this.auditRepo, 'p7.tenant_provisioning.run.cancelled', input.actorId, run.id, { reason: input.reason });
    return saved;
  }
}

export class ListTenantProvisioningRunsUseCase {
  constructor(private readonly runs: TenantProvisioningRunRepositoryPort) {}
  execute(filter: { status?: string; verticalId?: string; provisioningRequestId?: string; limit?: number; offset?: number }) {
    return this.runs.list(filter);
  }
}

export class GetTenantProvisioningRunUseCase {
  constructor(private readonly runs: TenantProvisioningRunRepositoryPort) {}
  async execute(id: string) {
    const run = await this.runs.get(id);
    if (!run) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Run not found');
    return { run, events: await this.runs.listEvents(id) };
  }
}
