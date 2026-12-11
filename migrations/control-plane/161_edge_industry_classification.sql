CREATE TABLE IF NOT EXISTS edge_industry_sectors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  parent_sector_id UUID REFERENCES edge_industry_sectors(id) ON DELETE RESTRICT,
  status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
  version INTEGER NOT NULL DEFAULT 1,
  external_taxonomy VARCHAR(64),
  external_code VARCHAR(128),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_industry_sectors_code_key UNIQUE (code),
  CONSTRAINT edge_industry_sectors_not_own_parent CHECK (parent_sector_id IS DISTINCT FROM id),
  CONSTRAINT edge_industry_sectors_external_pair CHECK (
    (external_taxonomy IS NULL AND external_code IS NULL)
    OR (external_taxonomy IS NOT NULL AND external_code IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS edge_industry_sectors_external_code_key
  ON edge_industry_sectors (external_taxonomy, external_code)
  WHERE external_taxonomy IS NOT NULL AND external_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_edge_industry_sectors_parent
  ON edge_industry_sectors (parent_sector_id);

CREATE TABLE IF NOT EXISTS edge_business_profile_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
  version INTEGER NOT NULL DEFAULT 1,
  needs_review BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_business_profile_catalog_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS edge_business_profile_sector_assignments (
  profile_id UUID NOT NULL REFERENCES edge_business_profile_catalog(id) ON DELETE CASCADE,
  sector_id UUID NOT NULL REFERENCES edge_industry_sectors(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (profile_id, sector_id)
);
CREATE INDEX IF NOT EXISTS idx_edge_profile_sector_assignments_sector
  ON edge_business_profile_sector_assignments (sector_id, profile_id);

CREATE TABLE IF NOT EXISTS edge_vertical_industry_sector_assignments (
  vertical_id UUID NOT NULL REFERENCES edge_verticals(id) ON DELETE CASCADE,
  sector_id UUID NOT NULL REFERENCES edge_industry_sectors(id) ON DELETE RESTRICT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  source VARCHAR(24) NOT NULL DEFAULT 'manual'
    CHECK (source IN ('manual', 'legacy_import', 'import')),
  needs_review BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (vertical_id, sector_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS edge_vertical_sector_single_primary
  ON edge_vertical_industry_sector_assignments (vertical_id)
  WHERE is_primary;
CREATE INDEX IF NOT EXISTS idx_edge_vertical_sector_sector
  ON edge_vertical_industry_sector_assignments (sector_id, vertical_id);

CREATE TABLE IF NOT EXISTS edge_vertical_business_profile_assignments (
  vertical_id UUID NOT NULL REFERENCES edge_verticals(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES edge_business_profile_catalog(id) ON DELETE RESTRICT,
  profile_template_id UUID REFERENCES edge_business_profile_templates(id) ON DELETE SET NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  source VARCHAR(24) NOT NULL DEFAULT 'manual'
    CHECK (source IN ('manual', 'legacy_import', 'import')),
  needs_review BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (vertical_id, profile_id),
  CONSTRAINT edge_vertical_profile_template_unique UNIQUE (vertical_id, profile_template_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS edge_vertical_profile_single_primary
  ON edge_vertical_business_profile_assignments (vertical_id)
  WHERE is_primary;
CREATE INDEX IF NOT EXISTS idx_edge_vertical_profile_profile
  ON edge_vertical_business_profile_assignments (profile_id, vertical_id);

-- Preserve existing vertical-scoped profiles as reviewable entries in the
-- shared catalog; no sector or primary-profile classification is inferred.
INSERT INTO edge_business_profile_catalog (
  code, name, description, status, needs_review, metadata
)
SELECT DISTINCT ON (template.code)
  template.code,
  template.name,
  template.description,
  'DRAFT',
  TRUE,
  template.metadata
FROM edge_business_profile_templates AS template
ORDER BY template.code, template.updated_at DESC, template.created_at DESC
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_vertical_business_profile_assignments (
  vertical_id, profile_id, profile_template_id, is_primary, source, needs_review
)
SELECT
  template.vertical_id,
  catalog.id,
  template.id,
  FALSE,
  'legacy_import',
  TRUE
FROM edge_business_profile_templates AS template
JOIN edge_business_profile_catalog AS catalog ON catalog.code = template.code
ON CONFLICT (vertical_id, profile_id) DO NOTHING;
