ALTER TABLE edge_service_identities
  ADD COLUMN IF NOT EXISTS keycloak_client_id VARCHAR(128);

CREATE UNIQUE INDEX IF NOT EXISTS idx_edge_service_identities_keycloak_client
  ON edge_service_identities (keycloak_client_id)
  WHERE keycloak_client_id IS NOT NULL;

ALTER TABLE edge_iam_notifications
  ADD COLUMN IF NOT EXISTS delivery_attempts INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_attempt_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_error TEXT;

CREATE INDEX IF NOT EXISTS idx_edge_iam_notifications_pending
  ON edge_iam_notifications (created_at, id)
  WHERE delivery_status = 'PENDING';

CREATE INDEX IF NOT EXISTS idx_edge_access_review_due_active
  ON edge_access_review_campaigns (due_at, id)
  WHERE status = 'ACTIVE' AND due_at IS NOT NULL;
