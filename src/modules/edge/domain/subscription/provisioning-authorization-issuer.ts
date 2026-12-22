import { randomUUID } from 'node:crypto';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  canonicalizeAuthorizationPayload,
  computePayloadDigest,
} from '../provisioning/authorization-verification.js';
import {
  type CanonicalProvisioningAuthorization,
  P7_AUTHORIZATION_AUDIENCE,
  P7_AUTHORIZATION_SCHEMA_VERSION,
} from '../provisioning/provisioning.types.js';

/** Issuer identity P5 signs with; P7 allowlists it (EDGE_P7_AUTHORIZATION_ALLOWED_ISSUERS). */
export const P5_AUTHORIZATION_ISSUER = 'okapi.edge.p5';
export const P5_AUTHORIZATION_SERVICE_IDENTITY = 'svc:okapi-edge-p5-commercial';
/** Default authorization validity — short-lived, P7 re-checks status synchronously anyway. */
export const P5_AUTHORIZATION_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Commercial states in which P5 may authorize provisioning.
 * A payment (P6) never authorizes by itself: the subscription must have been
 * commercially approved/activated by P5.
 */
export const P5_AUTHORIZABLE_SUBSCRIPTION_STATUSES = new Set([
  'PENDING_PROVISIONING',
  'ACTIVE',
  'TRIALING',
]);

export const PROVISIONING_AUTHORIZATION_SIGNER_PORT = Symbol('PROVISIONING_AUTHORIZATION_SIGNER_PORT');
export const ISSUED_AUTHORIZATION_REPOSITORY_PORT = Symbol('ISSUED_AUTHORIZATION_REPOSITORY_PORT');

/** Asymmetric signer — private key material never leaves the secret manager boundary. */
export interface ProvisioningAuthorizationSignerPort {
  readonly keyId: string;
  readonly algorithm: 'EdDSA';
  isConfigured(): boolean;
  sign(canonicalJson: string): Promise<string>;
}

export type IssuedAuthorizationRecord = {
  id: string;
  authorizationId: string;
  authorizationVersion: number;
  subscriptionId: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'SUPERSEDED';
  decision: 'ALLOW' | 'DENY';
  expiresAt: Date;
  revocationVersion: number;
  revocationReasonCode: string | null;
  canonicalPayload: CanonicalProvisioningAuthorization;
};

export interface IssuedAuthorizationRepositoryPort {
  findByIdempotencyKey(key: string): Promise<IssuedAuthorizationRecord | null>;
  find(authorizationId: string, version: number): Promise<IssuedAuthorizationRecord | null>;
  insert(input: {
    auth: CanonicalProvisioningAuthorization;
    issuedBy: string;
  }): Promise<IssuedAuthorizationRecord>;
  revoke(input: { authorizationId: string; reasonCode: string }): Promise<IssuedAuthorizationRecord | null>;
}

export type AuthorizationSubject = {
  subscriptionId: string;
  subscriptionStatus: string;
  subscriptionVersion?: number | string | null;
  accountId: string;
  verticalId: string;
  entitlementSnapshotReference: string;
  entitlementVersion: string;
  commercialPolicyVersion?: string | null;
  contractReference?: string | null;
  environmentSlot?: 'PROD' | 'STAGING' | 'DR' | 'TEMP_TEST';
  extraProdSlotEntitled?: boolean;
  verticalTenantId?: string | null;
};

/**
 * Pure P5 decision + canonical payload construction (before signature).
 * Throws when P5 cannot authorize — callers must not fabricate an authorization.
 */
export function buildUnsignedProvisioningAuthorization(input: {
  subject: AuthorizationSubject;
  operation?: string;
  correlationId: string;
  causationId?: string | null;
  idempotencyKey: string;
  keyId: string;
  now?: Date;
  ttlMs?: number;
  authorizationId?: string;
}): CanonicalProvisioningAuthorization {
  const s = input.subject;
  if (!P5_AUTHORIZABLE_SUBSCRIPTION_STATUSES.has(s.subscriptionStatus)) {
    throw new DomainError(
      ErrorCode.INVALID_STATE_TRANSITION,
      `P5 cannot authorize provisioning for subscription in status ${s.subscriptionStatus}`,
      [{ code: 'P5_SUBSCRIPTION_NOT_AUTHORIZABLE', status: s.subscriptionStatus }],
    );
  }
  if (!s.entitlementSnapshotReference) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Entitlement snapshot reference required', [
      { code: 'P5_ENTITLEMENTS_REQUIRED' },
    ]);
  }
  const slot = s.environmentSlot ?? 'PROD';
  if (slot !== 'PROD' && s.extraProdSlotEntitled !== true) {
    throw new DomainError(ErrorCode.FORBIDDEN, `Slot ${slot} requires an explicit P5 entitlement`, [
      { code: 'SLOT_ENTITLEMENT_REQUIRED' },
    ]);
  }
  const now = input.now ?? new Date();
  const iso = now.toISOString();
  const auth: Omit<CanonicalProvisioningAuthorization, 'payload_digest'> = {
    authorization_id: input.authorizationId ?? randomUUID(),
    authorization_version: 1,
    schema_version: P7_AUTHORIZATION_SCHEMA_VERSION,
    authorization_type: 'PROVISION',
    operation: input.operation ?? 'PROVISION',
    account_id: s.accountId,
    subscription_id: s.subscriptionId,
    vertical_id: s.verticalId,
    vertical_tenant_id: s.verticalTenantId ?? null,
    correlation_id: input.correlationId,
    causation_id: input.causationId ?? null,
    idempotency_key: input.idempotencyKey,
    decision: 'ALLOW',
    authorization_status: 'ACTIVE',
    decision_reason_code: 'COMMERCIALLY_AUTHORIZED',
    decision_timestamp: iso,
    issued_at: iso,
    not_before: iso,
    expires_at: new Date(now.getTime() + (input.ttlMs ?? P5_AUTHORIZATION_TTL_MS)).toISOString(),
    entitlement_snapshot_reference: s.entitlementSnapshotReference,
    entitlement_version: s.entitlementVersion,
    subscription_version: s.subscriptionVersion != null ? String(s.subscriptionVersion) : null,
    commercial_policy_version: s.commercialPolicyVersion ?? null,
    contract_reference: s.contractReference ?? null,
    billing_evaluation_reference: null,
    issuer: P5_AUTHORIZATION_ISSUER,
    audience: P7_AUTHORIZATION_AUDIENCE,
    key_id: input.keyId,
    signature_algorithm: 'EdDSA',
    signature: null,
    issued_by_service_identity: P5_AUTHORIZATION_SERVICE_IDENTITY,
    revocation_status: 'NOT_REVOKED',
    revocation_version: null,
    revoked_at: null,
    revocation_reason_code: null,
    revocation_reference: null,
    environment_slot: slot,
    extra_prod_slot_entitled: s.extraProdSlotEntitled ?? false,
  };
  const digest = computePayloadDigest(
    canonicalizeAuthorizationPayload({ ...auth, payload_digest: '' } as CanonicalProvisioningAuthorization),
  );
  return { ...auth, payload_digest: digest };
}

/** Attach the detached signature over the exact canonical bytes P7 verifies. */
export async function signProvisioningAuthorization(
  unsigned: CanonicalProvisioningAuthorization,
  signer: ProvisioningAuthorizationSignerPort,
): Promise<CanonicalProvisioningAuthorization> {
  if (!signer.isConfigured()) {
    throw new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, 'P5 authorization signing key unavailable (fail-closed)', [
      { code: 'P5_SIGNER_UNAVAILABLE' },
    ]);
  }
  const canonical = canonicalizeAuthorizationPayload(unsigned);
  const signature = await signer.sign(canonical);
  return { ...unsigned, signature };
}
