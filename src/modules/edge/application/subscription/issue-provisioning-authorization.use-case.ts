import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type { SubscriptionRepositoryPort } from '../../domain/ports/subscription-repository.port.js';
import type { CanonicalProvisioningAuthorization } from '../../domain/provisioning/provisioning.types.js';
import {
  buildUnsignedProvisioningAuthorization,
  type IssuedAuthorizationRepositoryPort,
  type ProvisioningAuthorizationSignerPort,
  signProvisioningAuthorization,
} from '../../domain/subscription/provisioning-authorization-issuer.js';

/**
 * P5 — issue a signed provisioning authorization for a commercially authorized
 * subscription. Idempotent per (subscription, operation, correlation scope).
 *
 * Invariants:
 *  - only P5 issues; a P6 payment fact alone never reaches this use case;
 *  - fail-closed when the signing key is unavailable (no unsigned fallback);
 *  - entitlements come from the latest P5 entitlement snapshot (P5 ceiling).
 */
export class IssueProvisioningAuthorizationUseCase {
  constructor(
    private readonly subscriptions: SubscriptionRepositoryPort,
    private readonly issued: IssuedAuthorizationRepositoryPort,
    private readonly signer: ProvisioningAuthorizationSignerPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    subscriptionId: string;
    correlationId: string;
    idempotencyKey: string;
    operation?: string;
  }): Promise<CanonicalProvisioningAuthorization> {
    const replay = await this.issued.findByIdempotencyKey(input.idempotencyKey);
    if (replay) return replay.canonicalPayload;

    const sub = await this.subscriptions.getById(input.subscriptionId);
    if (!sub) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Subscription not found');

    const snapshot = await this.subscriptions.getLatestSnapshot(sub.id);
    if (!snapshot) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'No P5 entitlement snapshot for subscription — calculate entitlements before authorizing provisioning',
        [{ code: 'P5_ENTITLEMENTS_REQUIRED', subscriptionId: sub.id }],
      );
    }

    const s = sub as unknown as {
      id: string;
      status: string;
      version?: number | null;
      accountId: string;
      verticalId: string;
      contractId?: string | null;
    };
    const unsigned = buildUnsignedProvisioningAuthorization({
      subject: {
        subscriptionId: s.id,
        subscriptionStatus: s.status,
        subscriptionVersion: s.version ?? null,
        accountId: s.accountId,
        verticalId: s.verticalId,
        contractReference: s.contractId ?? null,
        entitlementSnapshotReference: snapshot.id,
        entitlementVersion: String(snapshot.version),
        environmentSlot: 'PROD',
      },
      operation: input.operation,
      correlationId: input.correlationId,
      idempotencyKey: input.idempotencyKey,
      keyId: this.signer.keyId,
    });
    const signed = await signProvisioningAuthorization(unsigned, this.signer);
    await this.issued.insert({ auth: signed, issuedBy: input.actorId });
    // Durable audit is mandatory for an issued authorization (fail-closed).
    try {
      await this.audit.create({
      eventType: 'p5.provisioning_authorization.issued',
      actorId: input.actorId,
      subjectType: 'SUBSCRIPTION',
      subjectId: sub.id,
      details: {
        authorizationId: signed.authorization_id,
        authorizationVersion: signed.authorization_version,
        keyId: signed.key_id,
        payloadDigest: signed.payload_digest,
        entitlementSnapshotReference: signed.entitlement_snapshot_reference,
        expiresAt: signed.expires_at,
      },
      });
    } catch (err) {
      await this.issued.revoke({ authorizationId: signed.authorization_id, reasonCode: 'AUDIT_WRITE_FAILED' });
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        'Durable audit write required for issued provisioning authorization',
        [{ subscriptionId: sub.id }],
        err instanceof Error ? err : undefined,
      );
    }
    return signed;
  }
}
