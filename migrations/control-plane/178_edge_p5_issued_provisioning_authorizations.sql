-- Migration 178: P5 provisioning authorization issuer (system of record for issued decisions).
--
-- P5 (commercial) is the only authority allowed to authorize provisioning. Each issued
-- authorization is immutable once signed; revocation is monotonic (revocation_version++).
-- P7 verifies the signature (P5 public key) and re-checks this status synchronously
-- (fail-closed, OQ-04). Payment facts (P6) never issue an authorization by themselves.

CREATE TABLE IF NOT EXISTS edge_p5_issued_provisioning_authorizations (
  id UUID PRIMARY KEY,
  authorization_id UUID NOT NULL,
  authorization_version INTEGER NOT NULL CHECK (authorization_version >= 1),
  operation VARCHAR(64) NOT NULL,
  account_id UUID NOT NULL,
  subscription_id UUID NOT NULL REFERENCES edge_subscriptions(id) ON DELETE RESTRICT,
  product_id UUID NOT NULL REFERENCES edge_products(id) ON DELETE RESTRICT,
  environment_slot VARCHAR(32) NOT NULL DEFAULT 'PROD',
  decision VARCHAR(16) NOT NULL CHECK (decision IN ('ALLOW', 'DENY')),
  status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'REVOKED', 'EXPIRED', 'SUPERSEDED')),
  issuer VARCHAR(128) NOT NULL,
  key_id VARCHAR(128) NOT NULL,
  signature_algorithm VARCHAR(32) NOT NULL,
  payload_digest CHAR(64) NOT NULL,
  canonical_payload JSONB NOT NULL,
  idempotency_key VARCHAR(255) NOT NULL,
  correlation_id UUID NOT NULL,
  issued_by VARCHAR(255) NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revocation_version INTEGER NOT NULL DEFAULT 0,
  revoked_at TIMESTAMPTZ,
  revocation_reason_code VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (authorization_id, authorization_version),
  UNIQUE (idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_p5_issued_auth_subscription
  ON edge_p5_issued_provisioning_authorizations (subscription_id, issued_at DESC);
