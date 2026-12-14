import { describe, expect, it, vi } from 'vitest';
import { SubscriptionStatus } from '../../domain/subscription/subscription.entity.js';
import { ActivateAfterProvisioningUseCase } from './activate-after-provisioning.use-case.js';
import { ActivateSubscriptionUseCase } from './subscription.use-cases.js';

function setup(patch: Record<string, unknown> = {}, snapshot: unknown = { id: 's' }) {
  const sub = {
    id: 'sub-1',
    status: SubscriptionStatus.PENDING_PROVISIONING,
    commercialValidated: true,
    provisioningRequired: true,
    provisioningConfirmed: true,
    billingRequired: false,
    billingConfirmed: false,
    ...patch,
  };
  const events: unknown[] = [];
  const repo = {
    getById: vi.fn(async () => sub),
    getPolicyByCode: vi.fn(async () => null),
    getLatestSnapshot: vi.fn(async () => snapshot),
    updateSubscription: vi.fn(async (_id: string, p: object) => Object.assign(sub, p)),
    appendStatusHistory: vi.fn(),
    appendLifecycleEvent: vi.fn(async (e: { eventType: string }) => void events.unshift(e)),
    listLifecycleEvents: vi.fn(async () => events),
    listAwaitingActivation: vi.fn(async () => [sub]),
  };
  const useCase = new ActivateAfterProvisioningUseCase(
    repo as never,
    new ActivateSubscriptionUseCase(repo as never),
  );
  return {
    sub,
    repo,
    sweep: () => useCase.sweep('system'),
    run: () => useCase.execute({ actorId: 'system', subscriptionId: 'sub-1' }),
  };
}

describe('ActivateAfterProvisioningUseCase', () => {
  it('activates when provisioning is proven and every gate passes', async () => {
    const { sub, run } = setup();
    expect(await run()).toEqual({ activated: true, reason: null });
    expect(sub.status).toBe(SubscriptionStatus.ACTIVE);
  });

  it.each([
    ['commercial validation is missing', { commercialValidated: false }, { id: 's' }],
    ['billing is required but not confirmed', { billingRequired: true }, { id: 's' }],
    ['only a payment is confirmed', { provisioningConfirmed: false, billingConfirmed: true }, { id: 's' }],
    ['no entitlement snapshot exists', {}, null],
  ])('stays pending when %s', async (_label, patch, snapshot) => {
    const { sub, repo, run } = setup(patch, snapshot);
    expect(await run()).toMatchObject({ activated: false });
    expect(sub.status).toBe(SubscriptionStatus.PENDING_PROVISIONING);
    expect(repo.appendLifecycleEvent).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'ACTIVATION_DEFERRED' }),
    );
  });

  it('activates on a later sweep once the contract is validated, logging the reason once', async () => {
    const { sub, repo, sweep } = setup({ commercialValidated: false });
    expect(await sweep()).toEqual([]);
    expect(await sweep()).toEqual([]);
    const deferred = repo.appendLifecycleEvent.mock.calls.filter(
      ([e]) => e.eventType === 'ACTIVATION_DEFERRED',
    );
    expect(deferred).toHaveLength(1);
    sub.commercialValidated = true;
    expect(await sweep()).toEqual(['sub-1']);
  });

  it('ignores an already active subscription', async () => {
    const { repo, run } = setup({ status: SubscriptionStatus.ACTIVE });
    expect(await run()).toMatchObject({ activated: false });
    expect(repo.updateSubscription).not.toHaveBeenCalled();
  });
});
