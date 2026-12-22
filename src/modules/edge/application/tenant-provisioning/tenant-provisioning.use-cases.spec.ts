import { describe, expect, it, vi } from 'vitest';
import {
  applyStageTick,
  initialStages,
  type TenantProvisioningRun,
  TenantProvisioningRunStatus,
  TENANT_PROVISIONING_STAGES,
} from '../../domain/tenant-provisioning/tenant-provisioning-run.js';
import { AdvanceTenantProvisioningRunsUseCase } from './tenant-provisioning.use-cases.js';

/** A run whose last stage is the only one left. */
function lastStageRun(): TenantProvisioningRun {
  const now = new Date();
  let run: TenantProvisioningRun = {
    id: 'r', provisioningRequestId: 'p', verticalTenantId: 't', verticalId: 'pr', accountId: 'a', subscriptionId: 's',
    authorizationRowId: 'ar', authorizationId: 'ai', authorizationVersion: 1, correlationId: 'c',
    status: TenantProvisioningRunStatus.PENDING, currentStage: TENANT_PROVISIONING_STAGES[0], stages: initialStages(),
    context: { tenantHostname: 'pharmacie-du-port.okapi.app' },
    lastErrorCode: null, lastErrorMessage: null, nextAttemptAt: now, version: 1, createdBy: 'x', createdAt: now, updatedAt: now, completedAt: null,
  };
  for (const stage of TENANT_PROVISIONING_STAGES.slice(0, -1)) run = applyStageTick(run, stage, { kind: 'DONE' });
  return run;
}

function useCase(onSucceeded: (run: TenantProvisioningRun) => Promise<unknown>) {
  const audit = { create: vi.fn().mockResolvedValue(undefined) };
  const runs = { save: vi.fn(async (run: TenantProvisioningRun) => run) };
  const stages = Object.fromEntries(TENANT_PROVISIONING_STAGES.map((s) => [s, vi.fn().mockResolvedValue({ kind: 'DONE' })]));
  const advance = new AdvanceTenantProvisioningRunsUseCase(runs as never, stages as never, audit as never, {} as never, {
    workerId: 'w',
    autoStart: false,
    onSucceeded,
  });
  return { advance, audit };
}

describe('tenant provisioning run completion', () => {
  it('lists the tenant in the registry as soon as the run succeeds', async () => {
    const onSucceeded = vi.fn().mockResolvedValue(undefined);
    const saved = await useCase(onSucceeded).advance.step(lastStageRun());
    expect(saved.status).toBe(TenantProvisioningRunStatus.SUCCEEDED);
    expect(onSucceeded).toHaveBeenCalledWith(expect.objectContaining({ verticalTenantId: 't' }));
  });

  it('keeps the run succeeded when the registry cannot be updated', async () => {
    const { advance } = useCase(() => Promise.reject(new Error('registry down')));
    const saved = await advance.step(lastStageRun());
    expect(saved.status).toBe(TenantProvisioningRunStatus.SUCCEEDED);
  });
});
