-- Migration 152: Product × Market targeting and readiness assessments
-- Explicit product-market relationship (not inferred from vertical alone).
-- Publication readiness (edge_readiness_evaluations) remains separate.

INSERT INTO edge_permissions (code, description) VALUES
  ('platform:product_market:read', 'Read product-market targets and readiness assessments'),
  ('platform:product_market:manage', 'Manage product-market targets and readiness assessments')
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM edge_roles r
CROSS JOIN edge_permissions p
WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN'
  AND p.code LIKE 'platform:product_market:%'
ON CONFLICT DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM edge_roles r
INNER JOIN edge_permissions p ON p.code IN (
  'platform:product_market:read',
  'platform:product_market:manage'
)
WHERE r.code IN ('EDGE_PLATFORM_OPERATOR', 'VERTICAL_OWNER', 'VERTICAL_ADMIN')
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS edge_product_market_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES edge_products(id) ON DELETE CASCADE,
  market_id UUID NOT NULL REFERENCES edge_commercial_markets(id) ON DELETE CASCADE,
  status VARCHAR(32) NOT NULL DEFAULT 'TARGETED'
    CHECK (status IN ('TARGETED', 'ACTIVE', 'SUSPENDED', 'WITHDRAWN')),
  notes TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  CONSTRAINT edge_product_market_targets_uniq UNIQUE (product_id, market_id)
);

CREATE INDEX IF NOT EXISTS idx_edge_product_market_targets_product
  ON edge_product_market_targets (product_id);
CREATE INDEX IF NOT EXISTS idx_edge_product_market_targets_market
  ON edge_product_market_targets (market_id);
CREATE INDEX IF NOT EXISTS idx_edge_product_market_targets_status
  ON edge_product_market_targets (status);

CREATE TABLE IF NOT EXISTS edge_product_market_readiness_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES edge_products(id) ON DELETE CASCADE,
  market_id UUID NOT NULL REFERENCES edge_commercial_markets(id) ON DELETE CASCADE,
  target_id UUID REFERENCES edge_product_market_targets(id) ON DELETE SET NULL,
  assessment_version INT NOT NULL DEFAULT 1,
  status VARCHAR(32) NOT NULL DEFAULT 'IN_PROGRESS'
    CHECK (status IN (
      'NOT_ASSESSED',
      'IN_PROGRESS',
      'BLOCKED',
      'READY_FOR_REVIEW',
      'APPROVED',
      'REJECTED',
      'EXPIRED'
    )),
  result VARCHAR(32)
    CHECK (result IS NULL OR result IN (
      'NOT_READY',
      'NEEDS_REVIEW',
      'READY',
      'BLOCKED'
    )),
  checks JSONB NOT NULL DEFAULT '[]'::jsonb,
  blockers JSONB NOT NULL DEFAULT '[]'::jsonb,
  warnings JSONB NOT NULL DEFAULT '[]'::jsonb,
  decision_rationale TEXT,
  reviewer_id UUID,
  assessed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  row_version INT NOT NULL DEFAULT 1,
  CONSTRAINT edge_pm_readiness_product_market_version_uniq
    UNIQUE (product_id, market_id, assessment_version)
);

CREATE INDEX IF NOT EXISTS idx_edge_pm_readiness_product
  ON edge_product_market_readiness_assessments (product_id, market_id);
CREATE INDEX IF NOT EXISTS idx_edge_pm_readiness_status
  ON edge_product_market_readiness_assessments (status);

INSERT INTO schema_migrations (version)
VALUES ('152_edge_product_market_readiness')
ON CONFLICT DO NOTHING;
