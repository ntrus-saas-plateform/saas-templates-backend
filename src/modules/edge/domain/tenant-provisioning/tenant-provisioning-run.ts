/**
 * P7 — Tenant Provisioning orchestration (master saga).
 *
 * One run per ACCEPTED provisioning request (1 Vertical Tenant = 1 vertical).
 * The run never performs side effects itself: each stage delegates to the
 * owning P7 domain (placement, infrastructure, identity, vertical control,
 * readiness, activation, lifecycle), most of which execute through durable
 * P7.4 workflows. The run records progress, evidence references and explicit
 * partial failures. A stage is only DONE on positive proof from its domain.
 */

export enum TenantProvisioningStage {
  AUTHORIZATION = 'AUTHORIZATION',
  PLACEMENT = 'PLACEMENT',
  INFRASTRUCTURE = 'INFRASTRUCTURE',
  IDENTITY = 'IDENTITY',
  BUSINESS_BACKEND = 'BUSINESS_BACKEND',
  CONFIGURATION = 'CONFIGURATION',
  EXPERIENCE = 'EXPERIENCE',
  READINESS = 'READINESS',
  ACTIVATION = 'ACTIVATION',
  REGISTRY = 'REGISTRY',
}

export const TENANT_PROVISIONING_STAGES: readonly TenantProvisioningStage[] = [
  TenantProvisioningStage.AUTHORIZATION,
  TenantProvisioningStage.PLACEMENT,
  TenantProvisioningStage.INFRASTRUCTURE,
  TenantProvisioningStage.IDENTITY,
  TenantProvisioningStage.BUSINESS_BACKEND,
  TenantProvisioningStage.CONFIGURATION,
  TenantProvisioningStage.EXPERIENCE,
  TenantProvisioningStage.READINESS,
  TenantProvisioningStage.ACTIVATION,
  TenantProvisioningStage.REGISTRY,
];

export enum TenantProvisioningRunStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  WAITING = 'WAITING',
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum StageStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  WAITING = 'WAITING',
  DONE = 'DONE',
  FAILED = 'FAILED',
}

export type StageState = {
  status: StageStatus;
  attempts: number;
  startedAt: string | null;
  completedAt: string | null;
  /** Domain references proving the stage (workflow id, resource ids…) — never secrets. */
  refs: Record<string, string | number | boolean | null>;
  errorCode: string | null;
  errorMessage: string | null;
  retryable: boolean | null;
};

export type TenantProvisioningRun = {
  id: string;
  provisioningRequestId: string;
  verticalTenantId: string;
  verticalId: string;
  accountId: string;
  subscriptionId: string;
  authorizationRowId: string;
  authorizationId: string;
  authorizationVersion: number;
  correlationId: string;
  status: TenantProvisioningRunStatus;
  currentStage: TenantProvisioningStage | null;
  stages: Record<TenantProvisioningStage, StageState>;
  /** Accumulated non-secret context shared between stages. */
  context: Record<string, string | number | boolean | null>;
  lastErrorCode: string | null;
  lastErrorMessage: string | null;
  nextAttemptAt: Date | null;
  version: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
};

/** Result a stage executor returns for one tick. */
export type StageTickResult =
  | { kind: 'DONE'; refs?: StageState['refs']; context?: TenantProvisioningRun['context'] }
  | { kind: 'WAITING'; refs?: StageState['refs']; context?: TenantProvisioningRun['context']; pollAfterMs?: number }
  | { kind: 'FAILED'; errorCode: string; errorMessage: string; retryable: boolean; refs?: StageState['refs'] };

/** Max automatic attempts for a retryable stage failure before the run FAILS explicitly. */
export const STAGE_MAX_AUTO_ATTEMPTS = 3;

export function initialStages(): Record<TenantProvisioningStage, StageState> {
  const out = {} as Record<TenantProvisioningStage, StageState>;
  for (const s of TENANT_PROVISIONING_STAGES) {
    out[s] = {
      status: StageStatus.PENDING,
      attempts: 0,
      startedAt: null,
      completedAt: null,
      refs: {},
      errorCode: null,
      errorMessage: null,
      retryable: null,
    };
  }
  return out;
}

export function nextStage(stage: TenantProvisioningStage | null): TenantProvisioningStage | null {
  if (stage == null) return TENANT_PROVISIONING_STAGES[0];
  const i = TENANT_PROVISIONING_STAGES.indexOf(stage);
  return i >= 0 && i < TENANT_PROVISIONING_STAGES.length - 1 ? TENANT_PROVISIONING_STAGES[i + 1] : null;
}

export function isTerminal(status: TenantProvisioningRunStatus): boolean {
  return (
    status === TenantProvisioningRunStatus.SUCCEEDED ||
    status === TenantProvisioningRunStatus.FAILED ||
    status === TenantProvisioningRunStatus.CANCELLED
  );
}

/**
 * Pure transition: apply one stage tick to a run. Returns the new run state
 * (without persistence). Invariants:
 *  - stages complete strictly in order;
 *  - SUCCEEDED only when every stage is DONE;
 *  - a non-retryable failure, or a retryable one past STAGE_MAX_AUTO_ATTEMPTS,
 *    FAILS the run with the stage, code and message kept (explicit partial failure).
 */
export function applyStageTick(
  run: TenantProvisioningRun,
  stage: TenantProvisioningStage,
  result: StageTickResult,
  now: Date = new Date(),
): TenantProvisioningRun {
  if (isTerminal(run.status)) return run;
  if (run.currentStage !== stage) {
    throw new Error(`Stage ${stage} is not the current stage (${run.currentStage})`);
  }
  const iso = now.toISOString();
  const prev = run.stages[stage];
  const stages = { ...run.stages };
  const context = { ...run.context, ...('context' in result && result.context ? result.context : {}) };
  const refs = { ...prev.refs, ...(result.refs ?? {}) };

  if (result.kind === 'DONE') {
    stages[stage] = { ...prev, status: StageStatus.DONE, completedAt: iso, refs, errorCode: null, errorMessage: null, retryable: null, startedAt: prev.startedAt ?? iso };
    const following = nextStage(stage);
    if (!following) {
      return { ...run, stages, context, status: TenantProvisioningRunStatus.SUCCEEDED, currentStage: null, completedAt: now, nextAttemptAt: null, lastErrorCode: null, lastErrorMessage: null };
    }
    return { ...run, stages, context, status: TenantProvisioningRunStatus.RUNNING, currentStage: following, nextAttemptAt: now };
  }

  if (result.kind === 'WAITING') {
    stages[stage] = { ...prev, status: StageStatus.WAITING, refs, startedAt: prev.startedAt ?? iso };
    return {
      ...run,
      stages,
      context,
      status: TenantProvisioningRunStatus.WAITING,
      nextAttemptAt: new Date(now.getTime() + (result.pollAfterMs ?? 3000)),
    };
  }

  const attempts = prev.attempts + 1;
  const exhausted = !result.retryable || attempts >= STAGE_MAX_AUTO_ATTEMPTS;
  stages[stage] = {
    ...prev,
    status: exhausted ? StageStatus.FAILED : StageStatus.PENDING,
    attempts,
    refs,
    errorCode: result.errorCode,
    errorMessage: result.errorMessage,
    retryable: result.retryable,
    startedAt: prev.startedAt ?? iso,
  };
  if (exhausted) {
    return {
      ...run,
      stages,
      context,
      status: TenantProvisioningRunStatus.FAILED,
      lastErrorCode: result.errorCode,
      lastErrorMessage: `[${stage}] ${result.errorMessage}`,
      completedAt: now,
      nextAttemptAt: null,
    };
  }
  return {
    ...run,
    stages,
    context,
    status: TenantProvisioningRunStatus.RUNNING,
    lastErrorCode: result.errorCode,
    lastErrorMessage: `[${stage}] ${result.errorMessage}`,
    nextAttemptAt: new Date(now.getTime() + 2 ** attempts * 5000),
  };
}

/** Operator retry of a FAILED run: resumes at the failed stage (completed stages are kept). */
export function retryFailedRun(run: TenantProvisioningRun, now: Date = new Date()): TenantProvisioningRun {
  if (run.status !== TenantProvisioningRunStatus.FAILED || !run.currentStage) {
    throw new Error('Only a FAILED run with a failed stage can be retried');
  }
  const stage = run.currentStage;
  const stages = { ...run.stages, [stage]: { ...run.stages[stage], status: StageStatus.PENDING, attempts: 0 } };
  const context: TenantProvisioningRun['context'] = { ...run.context, retryEpoch: retryEpoch(run) + 1 };
  // References created by the failed attempt are dropped so the retry starts a genuinely new one.
  for (const key of STAGE_ATTEMPT_REFERENCES[stage] ?? []) delete context[key];
  return { ...run, stages, context, status: TenantProvisioningRunStatus.RUNNING, completedAt: null, nextAttemptAt: now, lastErrorCode: null, lastErrorMessage: null };
}

const STAGE_ATTEMPT_REFERENCES: Partial<Record<TenantProvisioningStage, readonly string[]>> = {
  PLACEMENT: ['placementRequestId', 'placementDecisionId'],
  IDENTITY: ['identityWorkflowId', 'keycloakTopologyId'],
  BUSINESS_BACKEND: ['businessWorkflowId'],
  CONFIGURATION: ['configurationWorkflowId'],
  EXPERIENCE: ['experienceWorkflowId'],
  READINESS: ['readinessEvaluationId', 'readinessWorkflowId'],
  ACTIVATION: ['activationRecordId', 'activationWorkflowId'],
};

function retryEpoch(run: TenantProvisioningRun): number {
  return typeof run.context.retryEpoch === 'number' ? run.context.retryEpoch : 0;
}

/**
 * Idempotency key of a stage side effect: stable across crashes and automatic
 * retries, new after an operator retry (otherwise the failed result is replayed).
 */
export function stageIdempotencyKey(run: TenantProvisioningRun, name: string): string {
  const epoch = retryEpoch(run);
  return `tpr:${run.id}:${name}${epoch > 0 ? `:r${epoch}` : ''}`;
}

export const TENANT_PROVISIONING_RUN_REPOSITORY_PORT = Symbol('TENANT_PROVISIONING_RUN_REPOSITORY_PORT');

export interface TenantProvisioningRunRepositoryPort {
  create(run: Omit<TenantProvisioningRun, 'version' | 'createdAt' | 'updatedAt'>): Promise<TenantProvisioningRun>;
  get(id: string): Promise<TenantProvisioningRun | null>;
  getByProvisioningRequest(provisioningRequestId: string): Promise<TenantProvisioningRun | null>;
  list(filter: { status?: string; verticalId?: string; provisioningRequestId?: string; limit?: number; offset?: number }): Promise<{ items: TenantProvisioningRun[]; total: number }>;
  /** Claim due runs with a lease (FOR UPDATE SKIP LOCKED) — at most one worker per run. */
  /** `workflowId`: also claim the run WAITING on that child workflow, before its next poll. */
  claimDue(input: { workerId: string; leaseMs: number; limit: number; workflowId?: string }): Promise<TenantProvisioningRun[]>;
  /** Optimistic save; releases the lease unless `keepLeaseMs` renews it. Throws on version conflict. */
  save(run: TenantProvisioningRun, event: { action: string; stage: string | null; details: Record<string, unknown>; actorId: string }, options?: { keepLeaseMs?: number }): Promise<TenantProvisioningRun>;
  listEvents(runId: string): Promise<Array<{ id: string; action: string; stage: string | null; status: string; details: Record<string, unknown>; actorId: string; createdAt: Date }>>;
  /** ACCEPTED provisioning requests that have no run yet (auto-start). */
  listAcceptedRequestsWithoutRun(limit: number): Promise<string[]>;
}
