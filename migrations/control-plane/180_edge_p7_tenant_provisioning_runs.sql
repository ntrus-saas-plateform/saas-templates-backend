-- Migration 180: P7 Tenant Provisioning orchestration (master saga over P7 domain workflows).
CREATE TABLE IF NOT EXISTS edge_p7_tenant_provisioning_runs (
  id UUID PRIMARY KEY,
  provisioning_request_id UUID NOT NULL UNIQUE REFERENCES edge_p7_provisioning_requests(id) ON DELETE RESTRICT,
  product_tenant_id UUID NOT NULL UNIQUE,
  product_id UUID NOT NULL REFERENCES edge_products(id) ON DELETE RESTRICT,
  account_id UUID NOT NULL,
  subscription_id UUID NOT NULL,
  authorization_row_id UUID NOT NULL,
  authorization_id UUID NOT NULL,
  authorization_version INTEGER NOT NULL,
  correlation_id UUID NOT NULL,
  status VARCHAR(16) NOT NULL
    CHECK (status IN ('PENDING','RUNNING','WAITING','SUCCEEDED','FAILED','CANCELLED')),
  current_stage VARCHAR(32),
  stages JSONB NOT NULL,
  context JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_error_code VARCHAR(128),
  last_error_message TEXT,
  next_attempt_at TIMESTAMPTZ,
  lease_owner VARCHAR(128),
  lease_expires_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1,
  created_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_p7_tpr_due
  ON edge_p7_tenant_provisioning_runs (next_attempt_at)
  WHERE status IN ('PENDING','RUNNING','WAITING');
CREATE INDEX IF NOT EXISTS idx_p7_tpr_product_status
  ON edge_p7_tenant_provisioning_runs (product_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS edge_p7_tenant_provisioning_run_events (
  id UUID PRIMARY KEY,
  run_id UUID NOT NULL REFERENCES edge_p7_tenant_provisioning_runs(id) ON DELETE CASCADE,
  action VARCHAR(64) NOT NULL,
  stage VARCHAR(32),
  status VARCHAR(16) NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  actor_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_p7_tpr_events_run ON edge_p7_tenant_provisioning_run_events (run_id, created_at);

INSERT INTO edge_permissions (code, description) VALUES
  ('platform:tenant_provisioning:read', 'View P7 tenant provisioning runs and their stage evidence'),
  ('platform:tenant_provisioning:operate', 'Start, retry or cancel P7 tenant provisioning runs')
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM edge_roles r
INNER JOIN edge_permissions p ON p.code IN (
  'platform:tenant_provisioning:read',
  'platform:tenant_provisioning:operate'
)
WHERE r.code IN ('EDGE_PLATFORM_SUPER_ADMIN', 'EDGE_PLATFORM_OPERATOR')
ON CONFLICT DO NOTHING;
