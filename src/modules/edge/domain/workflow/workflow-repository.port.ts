import type {
  WorkflowAttemptRecord,
  WorkflowCheckpointRecord,
  WorkflowCompensationRecord,
  WorkflowDeadLetterRecord,
  WorkflowDefinitionRecord,
  WorkflowDefinitionSnapshot,
  WorkflowDefinitionStatus,
  WorkflowDefinitionVersionRecord,
  WorkflowHistoryEntry,
  WorkflowHistoryResourceType,
  WorkflowHumanTaskRecord,
  WorkflowInstanceRecord,
  WorkflowInstanceState,
  WorkflowStepRecord,
  WorkflowStepStatus,
  WorkflowWorkerRecord,
} from './workflow.types.js';

export const WORKFLOW_REPOSITORY_PORT = Symbol('WORKFLOW_REPOSITORY_PORT');

export interface WorkflowListFilter {
  limit?: number;
  offset?: number;
  status?: string;
  q?: string;
  /** Dual-mode workspace scope via product → vertical */
  verticalId?: string;
  productId?: string;
  /** Human-task assignee filter (exact match) */
  assignee?: string;
  /** When true, only tasks with null assignee */
  unassignedOnly?: boolean;
  /** ISO timestamp — instances/tasks created at or after */
  createdAfter?: string;
  /** ISO timestamp — human tasks due at or before (overdue window) */
  dueBefore?: string;
}

export interface ClaimStepResult {
  step: WorkflowStepRecord;
  workflow: WorkflowInstanceRecord;
  attempt: WorkflowAttemptRecord;
}

export interface WorkflowRepositoryPort {
  // Definitions
  createDefinition(
    input: Omit<WorkflowDefinitionRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'> & {
      version?: number;
      draftSnapshot: WorkflowDefinitionSnapshot;
    },
    client?: unknown,
  ): Promise<{ definition: WorkflowDefinitionRecord; version: WorkflowDefinitionVersionRecord }>;
  updateDefinitionDraft(
    id: string,
    patch: Partial<WorkflowDefinitionRecord> & { draftSnapshot?: WorkflowDefinitionSnapshot },
    expectedVersion: number,
    client?: unknown,
  ): Promise<WorkflowDefinitionRecord>;
  getDefinition(id: string): Promise<WorkflowDefinitionRecord | null>;
  getDefinitionByCode(code: string): Promise<WorkflowDefinitionRecord | null>;
  listDefinitions(
    filter: WorkflowListFilter,
  ): Promise<{ items: WorkflowDefinitionRecord[]; total: number }>;
  getDefinitionVersion(
    definitionId: string,
    versionNumber: number,
  ): Promise<WorkflowDefinitionVersionRecord | null>;
  getLatestDefinitionVersion(
    definitionId: string,
  ): Promise<WorkflowDefinitionVersionRecord | null>;
  setDefinitionStatus(
    id: string,
    status: WorkflowDefinitionStatus,
    expectedVersion: number,
    meta: { approvedBy?: string | null; publishedAt?: Date | null },
    client?: unknown,
  ): Promise<WorkflowDefinitionRecord>;
  publishDefinitionVersion(
    definitionId: string,
    versionNumber: number,
    snapshot: WorkflowDefinitionSnapshot,
    client?: unknown,
  ): Promise<WorkflowDefinitionVersionRecord>;

  // Instances
  createInstance(
    input: Omit<WorkflowInstanceRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'> & {
      version?: number;
      id?: string;
    },
    client?: unknown,
  ): Promise<WorkflowInstanceRecord>;
  getInstance(id: string): Promise<WorkflowInstanceRecord | null>;
  getInstanceByIdempotencyKey(key: string): Promise<WorkflowInstanceRecord | null>;
  listInstances(
    filter: WorkflowListFilter & { workflowType?: string },
  ): Promise<{ items: WorkflowInstanceRecord[]; total: number }>;
  /** Serializes concurrent step outcomes of one workflow (SELECT … FOR UPDATE). */
  lockInstance(id: string, client: unknown): Promise<WorkflowInstanceRecord | null>;
  updateInstanceState(
    id: string,
    patch: Partial<WorkflowInstanceRecord>,
    expectedVersion: number,
    client?: unknown,
  ): Promise<WorkflowInstanceRecord>;
  listInstancesForReconcile(limit: number): Promise<WorkflowInstanceRecord[]>;

  // Steps
  createSteps(
    steps: Array<
      Omit<WorkflowStepRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'> & { version?: number }
    >,
    client?: unknown,
  ): Promise<WorkflowStepRecord[]>;
  getStep(id: string): Promise<WorkflowStepRecord | null>;
  listSteps(
    workflowId: string,
    client?: unknown,
    options?: { lock?: boolean },
  ): Promise<WorkflowStepRecord[]>;
  updateStep(
    id: string,
    patch: Partial<WorkflowStepRecord>,
    expectedVersion: number,
    client?: unknown,
  ): Promise<WorkflowStepRecord>;
  /**
   * Atomically claim one eligible READY/RETRY_PENDING step with FOR UPDATE SKIP LOCKED.
   * Increments fencing token and sets lease.
   */
  claimStepForUpdateSkipLocked(params: {
    workerId: string;
    leaseMs: number;
    handlerKeys?: string[];
    workflowId?: string;
    /** The claiming worker runs the step itself: persist CLAIMED then RUNNING at once. */
    startImmediately?: boolean;
    /** Writes of the same transaction, sent together with the claim. */
    alongside?: (step: WorkflowStepRecord, workflow: WorkflowInstanceRecord) => Promise<unknown>;
    client?: unknown;
  }): Promise<ClaimStepResult | null>;
  /** Claims a step already locked by the caller's transaction (no new SELECT). */
  claimLockedStep(
    step: WorkflowStepRecord,
    workflow: WorkflowInstanceRecord,
    params: {
      workerId: string;
      leaseMs: number;
      startImmediately?: boolean;
      alongside?: (step: WorkflowStepRecord, workflow: WorkflowInstanceRecord) => Promise<unknown>;
      client: unknown;
    },
  ): Promise<ClaimStepResult>;
  renewLease(params: {
    stepId: string;
    workerId: string;
    fencingToken: number;
    expectedVersion: number;
    leaseMs: number;
    client?: unknown;
  }): Promise<WorkflowStepRecord>;
  completeStep(params: {
    stepId: string;
    workerId: string;
    fencingToken: number;
    expectedVersion: number;
    outputSnapshot: Record<string, unknown>;
    /** Step as held by the worker; the version check still rejects a stale one. */
    current?: WorkflowStepRecord;
    client?: unknown;
  }): Promise<WorkflowStepRecord>;
  failStep(params: {
    stepId: string;
    workerId: string;
    fencingToken: number;
    expectedVersion: number;
    errorClass: string;
    diagnostics?: Record<string, unknown>;
    nextStatus: WorkflowStepStatus;
    nextRetryAt?: Date | null;
    client?: unknown;
  }): Promise<WorkflowStepRecord>;
  listExpiredLeases(now: Date, limit: number): Promise<WorkflowStepRecord[]>;
  listDueRetries(now: Date, limit: number): Promise<WorkflowStepRecord[]>;

  // Attempts / checkpoints
  appendAttempt(
    input: Omit<WorkflowAttemptRecord, 'id' | 'createdAt'>,
    client?: unknown,
  ): Promise<WorkflowAttemptRecord>;
  listAttempts(workflowId: string): Promise<WorkflowAttemptRecord[]>;
  createCheckpoint(
    input: Omit<WorkflowCheckpointRecord, 'id' | 'createdAt'>,
    client?: unknown,
  ): Promise<WorkflowCheckpointRecord>;
  listCheckpoints(workflowId: string): Promise<WorkflowCheckpointRecord[]>;

  // Compensations
  createCompensation(
    input: Omit<WorkflowCompensationRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'> & {
      version?: number;
    },
    client?: unknown,
  ): Promise<WorkflowCompensationRecord>;
  listCompensations(workflowId: string): Promise<WorkflowCompensationRecord[]>;
  updateCompensation(
    id: string,
    patch: Partial<WorkflowCompensationRecord>,
    expectedVersion: number,
    client?: unknown,
  ): Promise<WorkflowCompensationRecord>;

  // Human tasks
  createHumanTask(
    input: Omit<WorkflowHumanTaskRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'> & {
      version?: number;
    },
    client?: unknown,
  ): Promise<WorkflowHumanTaskRecord>;
  getHumanTask(id: string): Promise<WorkflowHumanTaskRecord | null>;
  listHumanTasks(
    filter: WorkflowListFilter & { workflowId?: string },
  ): Promise<{ items: WorkflowHumanTaskRecord[]; total: number }>;
  updateHumanTask(
    id: string,
    patch: Partial<WorkflowHumanTaskRecord>,
    expectedVersion: number,
    client?: unknown,
  ): Promise<WorkflowHumanTaskRecord>;
  listExpiredHumanTasks(now: Date, limit: number): Promise<WorkflowHumanTaskRecord[]>;

  // History / DLQ / workers
  appendHistory(
    entry: Omit<WorkflowHistoryEntry, 'id' | 'createdAt'>,
    client?: unknown,
  ): Promise<WorkflowHistoryEntry>;
  listHistory(
    filter: WorkflowListFilter & {
      workflowId?: string;
      resourceType?: WorkflowHistoryResourceType | string;
      resourceId?: string;
    },
  ): Promise<{ items: WorkflowHistoryEntry[]; total: number }>;
  createDeadLetter(
    input: Omit<WorkflowDeadLetterRecord, 'id' | 'createdAt' | 'resolvedAt' | 'resolvedBy'>,
    client?: unknown,
  ): Promise<WorkflowDeadLetterRecord>;
  listDeadLetters(
    filter: WorkflowListFilter,
  ): Promise<{ items: WorkflowDeadLetterRecord[]; total: number }>;

  upsertWorker(
    input: {
      workerId: string;
      identity: string;
      workerVersion: string;
      status?: WorkflowWorkerRecord['status'];
      metadata?: Record<string, unknown>;
    },
    client?: unknown,
  ): Promise<WorkflowWorkerRecord>;
  heartbeatWorker(
    workerId: string,
    metadata?: Record<string, unknown>,
    client?: unknown,
  ): Promise<WorkflowWorkerRecord>;
  getWorker(workerId: string): Promise<WorkflowWorkerRecord | null>;
  listWorkers(
    filter: WorkflowListFilter,
  ): Promise<{ items: WorkflowWorkerRecord[]; total: number }>;
}
