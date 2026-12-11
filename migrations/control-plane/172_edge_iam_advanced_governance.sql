ALTER TABLE edge_delegations
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN IF NOT EXISTS approver_id UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS revoked_by UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TABLE IF NOT EXISTS edge_privileged_access_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES edge_administrators(id) ON DELETE CASCADE,
  approver_id UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  permission_code VARCHAR(128) NOT NULL,
  justification TEXT NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('REQUESTED','APPROVED','ACTIVE','REVOKED','DENIED','EXPIRED')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  decision_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS edge_access_review_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  scope JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(32) NOT NULL CHECK (status IN ('DRAFT','ACTIVE','COMPLETED','CANCELLED')),
  reviewer_id UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  due_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS edge_access_review_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES edge_access_review_campaigns(id) ON DELETE CASCADE,
  administrator_id UUID NOT NULL REFERENCES edge_administrators(id) ON DELETE CASCADE,
  role_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  decision VARCHAR(32) NOT NULL DEFAULT 'PENDING'
    CHECK (decision IN ('PENDING','KEEP','REDUCE','REMOVE')),
  reviewer_id UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  justification TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_access_review_item_unique UNIQUE (campaign_id, administrator_id)
);

CREATE TABLE IF NOT EXISTS edge_service_identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_administrator_id UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('ACTIVE','SUSPENDED','EXPIRED','REVOKED')),
  oauth_scopes JSONB NOT NULL DEFAULT '[]'::jsonb,
  permission_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
  expires_at TIMESTAMPTZ,
  last_used_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_service_identities_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS edge_service_identity_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_identity_id UUID NOT NULL REFERENCES edge_service_identities(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  secret_ref TEXT NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('ACTIVE','ROTATED','REVOKED','EXPIRED')),
  expires_at TIMESTAMPTZ,
  last_used_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS edge_iam_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(32) NOT NULL CHECK (status IN ('DRAFT','VALIDATED','ACTIVE','ARCHIVED')),
  current_version INTEGER NOT NULL DEFAULT 1,
  effective_at TIMESTAMPTZ,
  policy_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  approved_by UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_iam_policies_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS edge_iam_policy_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id UUID NOT NULL REFERENCES edge_iam_policies(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  policy_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(32) NOT NULL CHECK (status IN ('DRAFT','VALIDATED','ACTIVE','ARCHIVED')),
  effective_at TIMESTAMPTZ,
  approved_by UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_iam_policy_versions_unique UNIQUE (policy_id, version)
);

CREATE TABLE IF NOT EXISTS edge_iam_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(128) NOT NULL,
  recipient_administrator_id UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  subject_type VARCHAR(64),
  subject_id UUID,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  delivery_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_edge_privileged_access_status
  ON edge_privileged_access_requests (status, expires_at);
CREATE INDEX IF NOT EXISTS idx_edge_access_review_campaign_status
  ON edge_access_review_campaigns (status, due_at);
CREATE INDEX IF NOT EXISTS idx_edge_access_review_items_reviewer
  ON edge_access_review_items (campaign_id, reviewer_id, decision);
CREATE INDEX IF NOT EXISTS idx_edge_service_identity_status
  ON edge_service_identities (status, expires_at);
CREATE INDEX IF NOT EXISTS idx_edge_service_identity_credential_status
  ON edge_service_identity_credentials (service_identity_id, status, expires_at);
CREATE INDEX IF NOT EXISTS idx_edge_iam_policy_status
  ON edge_iam_policies (status, effective_at);
CREATE INDEX IF NOT EXISTS idx_edge_iam_notifications_status
  ON edge_iam_notifications (delivery_status, created_at DESC);

INSERT INTO edge_permissions (code, description)
VALUES ('delegation:approve', 'Approve sensitive Edge delegations')
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM edge_roles r
JOIN edge_permissions p ON p.code = 'delegation:approve'
WHERE r.code IN ('EDGE_PLATFORM_SUPER_ADMIN', 'EDGE_SECURITY_ADMIN')
ON CONFLICT DO NOTHING;

INSERT INTO edge_permissions (code, description) VALUES
  ('iam:access-reviews:create', 'Create Platform IAM access review campaigns'),
  ('iam:access-reviews:manage', 'Manage and decide Platform IAM access reviews'),
  ('iam:notifications:create', 'Create IAM notification records'),
  ('iam:service-identities:create', 'Create IAM service identities'),
  ('iam:service-identities:manage', 'Suspend or revoke IAM service identities'),
  ('iam:policies:manage', 'Create and activate IAM policies')
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM edge_roles r
JOIN edge_permissions p ON p.code IN (
  'iam:access-reviews:create',
  'iam:access-reviews:manage',
  'iam:notifications:create',
  'iam:service-identities:create',
  'iam:service-identities:manage',
  'iam:policies:manage'
)
WHERE r.code IN ('EDGE_PLATFORM_SUPER_ADMIN', 'EDGE_SECURITY_ADMIN')
ON CONFLICT DO NOTHING;
