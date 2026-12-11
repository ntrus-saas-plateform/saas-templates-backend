CREATE TABLE IF NOT EXISTS edge_administrator_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  CONSTRAINT edge_administrator_groups_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS edge_administrator_group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES edge_administrator_groups(id) ON DELETE CASCADE,
  administrator_id UUID NOT NULL REFERENCES edge_administrators(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  added_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_administrator_group_members_key
    UNIQUE (group_id, administrator_id)
);

CREATE TABLE IF NOT EXISTS edge_administrator_group_roles (
  group_id UUID NOT NULL REFERENCES edge_administrator_groups(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES edge_roles(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_edge_administrator_group_members_admin
  ON edge_administrator_group_members (administrator_id, revoked_at, expires_at);
