-- Migration 154: Okapi Edge corporate Site CMS (adge-site source of truth)
-- Control-plane only. Public site reads published rows via /edge/site/public/*.

CREATE TABLE IF NOT EXISTS edge_site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(64) NOT NULL DEFAULT 'default',
  locales JSONB NOT NULL DEFAULT '["en","fr","sw"]'::jsonb,
  contact JSONB NOT NULL DEFAULT '{}'::jsonb,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  customer_access_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  organization_json_ld JSONB NOT NULL DEFAULT '{}'::jsonb,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_settings_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS edge_site_nav_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  placement VARCHAR(16) NOT NULL CHECK (placement IN ('main','footer')),
  column_key VARCHAR(64),
  item_key VARCHAR(64) NOT NULL,
  href VARCHAR(512) NOT NULL,
  mega VARCHAR(32),
  labels JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'published'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_edge_site_nav_placement ON edge_site_nav_items (placement, sort_order);

CREATE TABLE IF NOT EXISTS edge_site_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key VARCHAR(128) NOT NULL,
  title JSONB NOT NULL DEFAULT '{}'::jsonb,
  body JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo JSONB NOT NULL DEFAULT '{}'::jsonb,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_pages_page_key UNIQUE (page_key)
);

CREATE TABLE IF NOT EXISTS edge_site_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  edge_product_id UUID REFERENCES edge_products(id) ON DELETE SET NULL,
  maturity VARCHAR(64) NOT NULL DEFAULT 'in_development',
  maturity_evidence VARCHAR(32) NOT NULL DEFAULT 'UNVERIFIED',
  maturity_evidence_source TEXT,
  industries JSONB NOT NULL DEFAULT '[]'::jsonb,
  segments JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  has_pricing BOOLEAN NOT NULL DEFAULT FALSE,
  copy JSONB NOT NULL DEFAULT '{}'::jsonb,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_products_slug_key UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS edge_site_industries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  maturity VARCHAR(64) NOT NULL DEFAULT 'in_development',
  sort_order INT NOT NULL DEFAULT 0,
  copy JSONB NOT NULL DEFAULT '{}'::jsonb,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_industries_slug_key UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS edge_site_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  industry_slug VARCHAR(128) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  copy JSONB NOT NULL DEFAULT '{}'::jsonb,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_segments_slug_key UNIQUE (slug)
);
CREATE INDEX IF NOT EXISTS idx_edge_site_segments_industry ON edge_site_segments (industry_slug);

CREATE TABLE IF NOT EXISTS edge_site_solutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  industries JSONB NOT NULL DEFAULT '[]'::jsonb,
  products JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  copy JSONB NOT NULL DEFAULT '{}'::jsonb,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_solutions_slug_key UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS edge_site_capabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  name JSONB NOT NULL DEFAULT '{}'::jsonb,
  description JSONB NOT NULL DEFAULT '{}'::jsonb,
  evidence VARCHAR(32) NOT NULL DEFAULT 'UNVERIFIED',
  evidence_source TEXT,
  products JSONB NOT NULL DEFAULT '[]'::jsonb,
  maturity VARCHAR(64),
  platform_level BOOLEAN NOT NULL DEFAULT FALSE,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_capabilities_slug_key UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS edge_site_resource_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  name JSONB NOT NULL DEFAULT '{}'::jsonb,
  description JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'published'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_site_resource_categories_slug_key UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS edge_site_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  category_slug VARCHAR(128) NOT NULL,
  title JSONB NOT NULL DEFAULT '{}'::jsonb,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  body JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo JSONB NOT NULL DEFAULT '{}'::jsonb,
  products JSONB NOT NULL DEFAULT '[]'::jsonb,
  industries JSONB NOT NULL DEFAULT '[]'::jsonb,
  published_at TIMESTAMPTZ,
  sort_order INT NOT NULL DEFAULT 0,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_resources_slug_key UNIQUE (slug)
);
CREATE INDEX IF NOT EXISTS idx_edge_site_resources_category ON edge_site_resources (category_slug, publication_status);

CREATE TABLE IF NOT EXISTS edge_site_plan_presentations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_slug VARCHAR(128) NOT NULL,
  code VARCHAR(128) NOT NULL,
  plan_code VARCHAR(128) NOT NULL,
  commercial_plan_id VARCHAR(128),
  p10_presentation_id UUID,
  title JSONB NOT NULL DEFAULT '{}'::jsonb,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  price_display_mode VARCHAR(32) NOT NULL DEFAULT 'QUOTE_REQUIRED'
    CHECK (price_display_mode IN ('AUTHORITATIVE','INDICATIVE','QUOTE_REQUIRED','ENTERPRISE_CUSTOM')),
  price_display_ref VARCHAR(255),
  currency_hint CHAR(3),
  features_display JSONB NOT NULL DEFAULT '[]'::jsonb,
  cta_label JSONB NOT NULL DEFAULT '{}'::jsonb,
  plan_tier VARCHAR(32) NOT NULL DEFAULT 'lite',
  sort_order INT NOT NULL DEFAULT 0,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_plan_presentations_code_key UNIQUE (code)
);
CREATE INDEX IF NOT EXISTS idx_edge_site_plan_presentations_product ON edge_site_plan_presentations (product_slug, publication_status);

CREATE TABLE IF NOT EXISTS edge_site_pricing_copy (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_slug VARCHAR(128) NOT NULL,
  copy JSONB NOT NULL DEFAULT '{}'::jsonb,
  price_publication VARCHAR(32) NOT NULL DEFAULT 'unpublished',
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  version INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_pricing_copy_product_key UNIQUE (product_slug)
);

CREATE TABLE IF NOT EXISTS edge_site_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(128) NOT NULL,
  url TEXT NOT NULL,
  mime_type VARCHAR(128),
  alt JSONB NOT NULL DEFAULT '{}'::jsonb,
  product_slug VARCHAR(128),
  slot VARCHAR(128),
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  rights JSONB NOT NULL DEFAULT '{}'::jsonb,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'published'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_media_code_key UNIQUE (code)
);
CREATE INDEX IF NOT EXISTS idx_edge_site_media_product ON edge_site_media (product_slug, slot);

CREATE TABLE IF NOT EXISTS edge_site_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intent VARCHAR(64) NOT NULL DEFAULT 'general',
  email VARCHAR(320) NOT NULL,
  name VARCHAR(255),
  company VARCHAR(255),
  phone VARCHAR(64),
  message TEXT,
  product_slug VARCHAR(128),
  industry_slug VARCHAR(128),
  locale VARCHAR(16) NOT NULL DEFAULT 'en',
  source_path VARCHAR(512),
  consent JSONB NOT NULL DEFAULT '{}'::jsonb,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new','reviewed','routed','spam','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_edge_site_leads_created ON edge_site_leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_edge_site_leads_status ON edge_site_leads (status, created_at DESC);

INSERT INTO edge_permissions (code, description) VALUES
  ('platform:site:read', 'Read corporate site CMS content'),
  ('platform:site:manage', 'Create and update corporate site CMS content'),
  ('platform:site:publish', 'Approve and publish corporate site CMS content'),
  ('platform:site:media:manage', 'Manage corporate site media library'),
  ('platform:site:leads:read', 'Read corporate site leads'),
  ('platform:site:leads:manage', 'Manage corporate site leads')
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM edge_roles r CROSS JOIN edge_permissions p
WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN' AND p.code LIKE 'platform:site:%'
ON CONFLICT DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM edge_roles r
INNER JOIN edge_permissions p ON p.code IN (
  'platform:site:read','platform:site:manage','platform:site:publish',
  'platform:site:media:manage','platform:site:leads:read','platform:site:leads:manage'
)
WHERE r.code = 'EDGE_PLATFORM_OPERATOR'
ON CONFLICT DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM edge_roles r
INNER JOIN edge_permissions p ON p.code IN ('platform:site:read','platform:site:leads:read')
WHERE r.code IN ('VERTICAL_OWNER', 'VERTICAL_ADMIN')
ON CONFLICT DO NOTHING;

INSERT INTO schema_migrations (version) VALUES ('154_edge_site_cms_foundation') ON CONFLICT DO NOTHING;
