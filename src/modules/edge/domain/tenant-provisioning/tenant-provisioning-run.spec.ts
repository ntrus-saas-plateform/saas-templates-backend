import { describe, expect, it } from 'vitest';
import {
  applyStageTick,
  initialStages,
  retryFailedRun,
  stageIdempotencyKey,
  STAGE_MAX_AUTO_ATTEMPTS,
  StageStatus,
  type TenantProvisioningRun,
  TenantProvisioningRunStatus,
  TenantProvisioningStage as S,
  TENANT_PROVISIONING_STAGES,
} from './tenant-provisioning-run.js';

function run(): TenantProvisioningRun {
  const now = new Date();
  return {
    id: 'r', provisioningRequestId: 'p', verticalTenantId: 't', verticalId: 'pr', accountId: 'a', subscriptionId: 's',
    authorizationRowId: 'ar', authorizationId: 'ai', authorizationVersion: 1, correlationId: 'c',
    status: TenantProvisioningRunStatus.PENDING, currentStage: S.AUTHORIZATION, stages: initialStages(), context: {},
    lastErrorCode: null, lastErrorMessage: null, nextAttemptAt: now, version: 1, createdBy: 'x', createdAt: now, updatedAt: now, completedAt: null,
  };
}

describe('tenant provisioning saga transitions', () => {
  it('succeeds only after every stage is DONE, strictly in order', () => {
    let r = run();
    for (const stage of TENANT_PROVISIONING_STAGES) {
      expect(r.status).not.toBe(TenantProvisioningRunStatus.SUCCEEDED);
      r = applyStageTick(r, stage, { kind: 'DONE', refs: { [stage]: true } });
    }
    expect(r.status).toBe(TenantProvisioningRunStatus.SUCCEEDED);
    expect(Object.values(r.stages).every((s) => s.status === StageStatus.DONE)).toBe(true);
  });

  it('refuses to tick a stage out of order', () => {
    expect(() => applyStageTick(run(), S.ACTIVATION, { kind: 'DONE' })).toThrow(/not the current stage/);
  });

  it('WAITING keeps the stage and schedules a poll; context accumulates', () => {
    const r = applyStageTick(run(), S.AUTHORIZATION, { kind: 'WAITING', context: { a: '1' }, pollAfterMs: 1000 });
    expect(r.status).toBe(TenantProvisioningRunStatus.WAITING);
    expect(r.currentStage).toBe(S.AUTHORIZATION);
    expect(r.context.a).toBe('1');
  });

  it('a non-retryable failure fails the run explicitly with stage + code', () => {
    const r = applyStageTick(run(), S.AUTHORIZATION, { kind: 'FAILED', errorCode: 'AUTHORIZATION_NOT_VALID', errorMessage: 'revoked', retryable: false });
    expect(r.status).toBe(TenantProvisioningRunStatus.FAILED);
    expect(r.stages.AUTHORIZATION.status).toBe(StageStatus.FAILED);
    expect(r.lastErrorMessage).toContain('[AUTHORIZATION]');
  });

  it('retryable failures back off, then fail after the attempt budget', () => {
    let r = run();
    for (let i = 1; i < STAGE_MAX_AUTO_ATTEMPTS; i++) {
      r = applyStageTick(r, S.AUTHORIZATION, { kind: 'FAILED', errorCode: 'X', errorMessage: 'x', retryable: true });
      expect(r.status).toBe(TenantProvisioningRunStatus.RUNNING);
    }
    r = applyStageTick(r, S.AUTHORIZATION, { kind: 'FAILED', errorCode: 'X', errorMessage: 'x', retryable: true });
    expect(r.status).toBe(TenantProvisioningRunStatus.FAILED);
  });

  it('operator retry resumes at the failed stage and keeps completed ones', () => {
    let r = applyStageTick(run(), S.AUTHORIZATION, { kind: 'DONE' });
    r = applyStageTick(r, S.PLACEMENT, { kind: 'FAILED', errorCode: 'P', errorMessage: 'p', retryable: false });
    const again = retryFailedRun(r);
    expect(again.currentStage).toBe(S.PLACEMENT);
    expect(again.stages.AUTHORIZATION.status).toBe(StageStatus.DONE);
    expect(again.status).toBe(TenantProvisioningRunStatus.RUNNING);
  });

  it('operator retry drops failed references and changes idempotency keys; auto retry does not', () => {
    let r = applyStageTick(run(), S.AUTHORIZATION, { kind: 'DONE' });
    r = applyStageTick(r, S.PLACEMENT, { kind: 'WAITING', context: { placementRequestId: 'old' } });
    const key = stageIdempotencyKey(r, 'placement');
    r = applyStageTick(r, S.PLACEMENT, { kind: 'FAILED', errorCode: 'X', errorMessage: 'x', retryable: true });
    expect(stageIdempotencyKey(r, 'placement')).toBe(key);
    r = applyStageTick(r, S.PLACEMENT, { kind: 'FAILED', errorCode: 'P', errorMessage: 'p', retryable: false });
    const again = retryFailedRun(r);
    expect(again.context.placementRequestId).toBeUndefined();
    expect(stageIdempotencyKey(again, 'placement')).not.toBe(key);
  });
});
