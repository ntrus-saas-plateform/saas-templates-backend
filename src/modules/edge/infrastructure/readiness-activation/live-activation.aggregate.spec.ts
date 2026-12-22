import { describe, expect, it, vi } from 'vitest';
import { createLiveActivationExecutor } from './live-activation.executor.js';
import { ReadinessCheckStatus } from '../../domain/readiness-activation/activation.types.js';
import type { WorkflowHandlerInput } from '../../domain/workflow/workflow-handler.port.js';

/**
 * AUD-P2-05 — the readiness aggregate step is the activation gate: a NOT_READY
 * evaluation must surface as a FAILED step, never as SUCCEEDED.
 */
function setup(checks: Array<{ checkCode: string; checkStatus: string; required: boolean }>) {
  const evaluation = {
    id: 'eval-1',
    tenantId: 'tenant-1',
    verticalId: 'vertical-1',
    subscriptionId: null,
    accountId: null,
    provisioningRequestId: 'req-1',
    authorizationRowId: 'auth-1',
    authorizationVersion: 1,
    evaluationStatus: 'EVALUATING',
    workflowId: 'wf-1',
    overallScore: null,
    blockingCodes: [],
    summary: {},
    evaluatedAt: null,
    expiresAt: null,
    metadata: {},
    createdBy: 'test',
    updatedBy: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 1,
  };
  const repo = {
    getEvaluation: vi.fn(async () => evaluation),
    listChecks: vi.fn(async () => checks),
    upsertCheck: vi.fn(async () => undefined),
    updateEvaluation: vi.fn(async () => undefined),
    createEvidence: vi.fn(async () => undefined),
    getActivationRecord: vi.fn(async () => null),
    updateActivationRecord: vi.fn(async () => undefined),
  };
  const authorization = {
    revalidateBoundAuthorization: vi.fn(async () => ({
      authorizationRowId: 'auth-1',
      authorizationVersion: 1,
    })),
  };
  const lease = { validateLease: vi.fn(async () => ({ valid: true })) };
  const exec = createLiveActivationExecutor({
    repo: repo as never,
    authorization: authorization as never,
    lease: lease as never,
  });
  const input: WorkflowHandlerInput = {
    workflowId: 'wf-1',
    stepId: 'step-1',
    stepKey: 'readiness.aggregate',
    handlerKey: 'readiness.aggregate',
    fencingToken: 1,
    attemptNumber: 1,
    inputSnapshot: { evaluationId: 'eval-1' },
    workflowInput: {},
    correlationId: 'corr-1',
    workerId: 'worker-1',
  };
  return { exec, input, repo };
}

describe('readiness.aggregate gate (AUD-P2-05)', () => {
  it('fails the step, non-retryable, when a required check FAILED', async () => {
    const { exec, input, repo } = setup([
      { checkCode: 'auth.p71_revalidated', checkStatus: ReadinessCheckStatus.PASSED, required: true },
      { checkCode: 'infra.resources_ready', checkStatus: ReadinessCheckStatus.FAILED, required: true },
    ]);
    const outcome = await exec(input, 'readiness.aggregate');
    expect(outcome.status).toBe('FAILED');
    if (outcome.status !== 'FAILED') return;
    expect(outcome.retryable).toBe(false);
    expect(outcome.message).toContain('infra.resources_ready');
    // The aggregate verdict is still persisted for operators.
    expect(repo.upsertCheck).toHaveBeenCalledWith(
      expect.objectContaining({ checkCode: 'aggregate.ready', checkStatus: ReadinessCheckStatus.FAILED }),
    );
  });

  it('succeeds only when every required check PASSED', async () => {
    const { exec, input } = setup([
      { checkCode: 'auth.p71_revalidated', checkStatus: ReadinessCheckStatus.PASSED, required: true },
      { checkCode: 'infra.resources_ready', checkStatus: ReadinessCheckStatus.PASSED, required: true },
    ]);
    const outcome = await exec(input, 'readiness.aggregate');
    expect(outcome.status).toBe('SUCCEEDED');
  });

  it('treats a required SKIPPED check as blocking', async () => {
    const { exec, input } = setup([
      { checkCode: 'auth.p71_revalidated', checkStatus: ReadinessCheckStatus.PASSED, required: true },
      { checkCode: 'pc.endpoints_active', checkStatus: ReadinessCheckStatus.SKIPPED, required: true },
    ]);
    const outcome = await exec(input, 'readiness.aggregate');
    expect(outcome.status).toBe('FAILED');
  });
});
