ALTER TABLE edge_industry_sectors
  ADD COLUMN IF NOT EXISTS icon_ref TEXT,
  ADD COLUMN IF NOT EXISTS image_ref TEXT,
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE edge_industry_sectors
  DROP CONSTRAINT IF EXISTS edge_industry_sectors_status_check;
ALTER TABLE edge_industry_sectors
  DROP CONSTRAINT IF EXISTS edge_industry_sectors_translations_object;
ALTER TABLE edge_industry_sectors
  ADD CONSTRAINT edge_industry_sectors_status_check
  CHECK (status IN ('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED'));
ALTER TABLE edge_industry_sectors
  ADD CONSTRAINT edge_industry_sectors_translations_object
  CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE edge_business_profile_catalog
  ADD COLUMN IF NOT EXISTS icon_ref TEXT,
  ADD COLUMN IF NOT EXISTS image_ref TEXT,
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE edge_business_profile_catalog
  DROP CONSTRAINT IF EXISTS edge_business_profile_catalog_status_check;
ALTER TABLE edge_business_profile_catalog
  DROP CONSTRAINT IF EXISTS edge_business_profile_catalog_translations_object;
ALTER TABLE edge_business_profile_catalog
  ADD CONSTRAINT edge_business_profile_catalog_status_check
  CHECK (status IN ('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED'));
ALTER TABLE edge_business_profile_catalog
  ADD CONSTRAINT edge_business_profile_catalog_translations_object
  CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE edge_verticals
  DROP CONSTRAINT IF EXISTS edge_verticals_theme_colors_object;
ALTER TABLE edge_verticals
  DROP CONSTRAINT IF EXISTS edge_verticals_translations_object;
ALTER TABLE edge_verticals
  ADD COLUMN IF NOT EXISTS image_ref TEXT,
  ADD COLUMN IF NOT EXISTS theme_colors JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE edge_verticals
  ADD CONSTRAINT edge_verticals_theme_colors_object
  CHECK (jsonb_typeof(theme_colors) = 'object');
ALTER TABLE edge_verticals
  ADD CONSTRAINT edge_verticals_translations_object
  CHECK (jsonb_typeof(translations) = 'object');

CREATE INDEX IF NOT EXISTS idx_edge_industry_sectors_status
  ON edge_industry_sectors (status, name);
CREATE INDEX IF NOT EXISTS idx_edge_business_profile_catalog_status
  ON edge_business_profile_catalog (status, name);
