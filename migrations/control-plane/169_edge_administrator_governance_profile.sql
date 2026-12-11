ALTER TABLE edge_administrators
  ADD COLUMN IF NOT EXISTS identity_type VARCHAR(32) NOT NULL DEFAULT 'HUMAN',
  ADD COLUMN IF NOT EXISTS department VARCHAR(255),
  ADD COLUMN IF NOT EXISTS job_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS phone VARCHAR(64),
  ADD COLUMN IF NOT EXISTS manager_administrator_id UUID REFERENCES edge_administrators(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS account_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS administrative_notes TEXT;

ALTER TABLE edge_administrators DROP CONSTRAINT IF EXISTS edge_administrators_status_check;
ALTER TABLE edge_administrators
  ADD CONSTRAINT edge_administrators_status_check CHECK (status IN (
    'INVITED',
    'INVITATION_PENDING',
    'ACTIVE',
    'SUSPENDED',
    'DEACTIVATION_PENDING',
    'DEACTIVATED',
    'EXPIRED',
    'LOCKED',
    'OFFBOARDING',
    'ARCHIVED'
  ));

ALTER TABLE edge_administrators DROP CONSTRAINT IF EXISTS edge_administrators_identity_type_check;
ALTER TABLE edge_administrators
  ADD CONSTRAINT edge_administrators_identity_type_check CHECK (
    identity_type IN ('HUMAN', 'EXTERNAL', 'SERVICE')
  );

CREATE INDEX IF NOT EXISTS idx_edge_administrators_governance
  ON edge_administrators (identity_type, department, status);
