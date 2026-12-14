import { DomainError } from '../../../../core/domain/errors/domain-error.js';
import type { SubscriptionRepositoryPort } from '../../domain/ports/subscription-repository.port.js';
import { SubscriptionStatus } from '../../domain/subscription/subscription.entity.js';
import type { ActivateSubscriptionUseCase } from './subscription.use-cases.js';

export type ActivationAfterProvisioningResult = {
  readonly activated: boolean;
  readonly reason: string | null;
};

/**
 * P5 side of a completed P7 provisioning. Only a completed provisioning reaches this point,
 * never a payment. Every P5 gate still applies; when one is missing the
 * subscription stays pending with the reason on its timeline, it is not marked as failed.
 */
export class ActivateAfterProvisioningUseCase {
  constructor(
    private readonly subscriptions: SubscriptionRepositoryPort,
    private readonly activate: ActivateSubscriptionUseCase,
  ) {}

  /** Re-evaluates every provisioned subscription still pending; returns the activated ids. */
  async sweep(actorId: string, limit = 50): Promise<readonly string[]> {
    const activated: string[] = [];
    for (const sub of await this.subscriptions.listAwaitingActivation(limit)) {
      const result = await this.execute({ actorId, subscriptionId: sub.id });
      if (result.activated) activated.push(sub.id);
    }
    return activated;
  }

  async execute(input: {
    actorId: string;
    subscriptionId: string;
    correlationId?: string | null;
  }): Promise<ActivationAfterProvisioningResult> {
    const sub = await this.subscriptions.getById(input.subscriptionId);
    if (!sub) return { activated: false, reason: 'SUBSCRIPTION_NOT_FOUND' };
    if (
      sub.status !== SubscriptionStatus.PENDING_PROVISIONING &&
      sub.status !== SubscriptionStatus.PENDING_ACTIVATION
    ) {
      return { activated: false, reason: `NOT_PENDING:${sub.status}` };
    }
    if (!sub.provisioningConfirmed) {
      return this.keepPending(input, 'Provisioning is not confirmed');
    }
    if (!(await this.subscriptions.getLatestSnapshot(sub.id))) {
      return this.keepPending(input, 'No entitlement snapshot was calculated');
    }
    try {
      await this.activate.execute({
        actorId: input.actorId,
        subscriptionId: sub.id,
        keepPendingOnGateFailure: true,
      });
      return { activated: true, reason: null };
    } catch (error) {
      // Infrastructure errors are rethrown: the next sweep tries again.
      if (!(error instanceof DomainError)) throw error;
      return this.keepPending(input, error.message);
    }
  }

  private async keepPending(
    input: { actorId: string; subscriptionId: string; correlationId?: string | null },
    reason: string,
  ): Promise<ActivationAfterProvisioningResult> {
    // The sweep comes back every few seconds: only a new reason goes on the timeline.
    const last = (await this.subscriptions.listLifecycleEvents(input.subscriptionId)).find(
      (e) => e.eventType === 'ACTIVATION_DEFERRED',
    );
    if (last?.payload.reason === reason) return { activated: false, reason };
    await this.subscriptions.appendLifecycleEvent({
      subscriptionId: input.subscriptionId,
      eventType: 'ACTIVATION_DEFERRED',
      payload: { reason, after: 'PROVISIONING_COMPLETED' },
      actorId: input.actorId,
      correlationId: input.correlationId ?? null,
    });
    return { activated: false, reason };
  }
}
