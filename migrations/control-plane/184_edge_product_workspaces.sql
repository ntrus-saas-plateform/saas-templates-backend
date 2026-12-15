-- One management workspace per vertical (= Okapi product): brand identity, commercial
-- settings and pages. Working content lives in "documents"; the public site only ever
-- reads immutable "versions".
CREATE TABLE IF NOT EXISTS edge_product_workspaces (
  id UUID PRIMARY KEY,
  vertical_id UUID NOT NULL UNIQUE REFERENCES edge_verticals(id) ON DELETE RESTRICT,
  public_slug VARCHAR(80) NOT NULL UNIQUE CHECK (public_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Workspace state only. "Sellable" is never stored: it is derived from the commercial catalogue.
  status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED','ARCHIVED')),
  created_by VARCHAR(255) NOT NULL,
  updated_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS edge_product_workspace_documents (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES edge_product_workspaces(id) ON DELETE RESTRICT,
  kind VARCHAR(16) NOT NULL CHECK (kind IN ('IDENTITY','SETTINGS','PAGE')),
  doc_key VARCHAR(80) NOT NULL CHECK (doc_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  content JSONB NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1 CHECK (revision >= 1),
  status VARCHAR(16) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','IN_REVIEW','APPROVED')),
  submitted_by VARCHAR(255),
  approved_by VARCHAR(255),
  review_note TEXT,
  archived_at TIMESTAMPTZ,
  created_by VARCHAR(255) NOT NULL,
  updated_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, kind, doc_key)
);

-- Immutable: the live version is the latest one in effect that was not withdrawn.
CREATE TABLE IF NOT EXISTS edge_product_workspace_versions (
  id UUID PRIMARY KEY,
  document_id UUID NOT NULL REFERENCES edge_product_workspace_documents(id) ON DELETE RESTRICT,
  version_number INTEGER NOT NULL CHECK (version_number >= 1),
  source_revision INTEGER NOT NULL,
  content JSONB NOT NULL,
  effective_from TIMESTAMPTZ NOT NULL,
  published_by VARCHAR(255) NOT NULL,
  approved_by VARCHAR(255),
  restored_from INTEGER,
  withdrawn_at TIMESTAMPTZ,
  withdrawn_by VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (document_id, version_number)
);
CREATE INDEX IF NOT EXISTS idx_edge_product_workspace_versions_live
  ON edge_product_workspace_versions (document_id, effective_from DESC) WHERE withdrawn_at IS NULL;

CREATE OR REPLACE FUNCTION edge_product_workspace_version_immutable() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'A published product version is immutable';
  END IF;
  IF ROW(NEW.document_id, NEW.version_number, NEW.source_revision, NEW.content, NEW.effective_from, NEW.published_by)
     IS DISTINCT FROM ROW(OLD.document_id, OLD.version_number, OLD.source_revision, OLD.content, OLD.effective_from, OLD.published_by) THEN
    RAISE EXCEPTION 'A published product version is immutable';
  END IF;
  RETURN NEW;
END $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS trg_edge_product_workspace_version_immutable ON edge_product_workspace_versions;
CREATE TRIGGER trg_edge_product_workspace_version_immutable
  BEFORE UPDATE OR DELETE ON edge_product_workspace_versions
  FOR EACH ROW EXECUTE FUNCTION edge_product_workspace_version_immutable();

-- Time-limited preview links; only the digest of the token is kept.
CREATE TABLE IF NOT EXISTS edge_product_workspace_previews (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES edge_product_workspaces(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- The site media library gains a collection per product (NULL = shared media of the site).
ALTER TABLE edge_site_media ADD COLUMN IF NOT EXISTS vertical_id UUID REFERENCES edge_verticals(id) ON DELETE RESTRICT;
ALTER TABLE edge_site_media ADD COLUMN IF NOT EXISTS origin VARCHAR(24);
ALTER TABLE edge_site_media DROP CONSTRAINT IF EXISTS edge_site_media_origin_check;
ALTER TABLE edge_site_media ADD CONSTRAINT edge_site_media_origin_check
  CHECK (origin IS NULL OR origin IN ('REAL_CAPTURE','PROTOTYPE','PHOTO','ILLUSTRATION','BRAND'));
CREATE INDEX IF NOT EXISTS idx_edge_site_media_vertical ON edge_site_media (vertical_id) WHERE vertical_id IS NOT NULL;

INSERT INTO edge_permissions (code, description, scope) VALUES
  ('platform:product_workspace:read', 'View a product workspace', 'BOTH'),
  ('platform:product_workspace:brand', 'Edit the brand identity of a product', 'BOTH'),
  ('platform:product_workspace:content', 'Edit the pages and sections of a product', 'BOTH'),
  ('platform:product_workspace:seo', 'Edit the SEO of the product pages', 'BOTH'),
  ('platform:product_workspace:media', 'Manage the media collection of a product', 'BOTH'),
  ('platform:product_workspace:settings', 'Edit sales modes, markets, languages and public address', 'BOTH'),
  ('platform:product_workspace:approve', 'Approve or return the content of a product', 'BOTH'),
  ('platform:product_workspace:publish', 'Publish, schedule, restore or withdraw product versions', 'BOTH')
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_roles (id, code, name, description, scope, is_system) VALUES
  (gen_random_uuid(), 'VERTICAL_CONTENT_EDITOR', 'Vertical Content Editor', 'Writes the pages, SEO and media of one product; cannot approve or publish', 'VERTICAL', TRUE),
  (gen_random_uuid(), 'VERTICAL_BRAND_MANAGER', 'Vertical Brand Manager', 'Manages the identity and media of one product; cannot publish', 'VERTICAL', TRUE),
  (gen_random_uuid(), 'VERTICAL_PUBLISHER', 'Vertical Publisher', 'Approves and publishes the content of one product; does not write it', 'VERTICAL', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM (VALUES
  ('EDGE_PLATFORM_SUPER_ADMIN', 'read,brand,content,seo,media,settings,approve,publish'),
  ('EDGE_PLATFORM_OPERATOR',    'read'),
  ('VERTICAL_OWNER',            'read,brand,content,seo,media,settings,approve,publish'),
  ('VERTICAL_ADMIN',            'read,brand,content,seo,media,settings,approve,publish'),
  ('VERTICAL_OPERATOR',         'read'),
  ('VERTICAL_ANALYST',          'read'),
  ('VERTICAL_VIEWER',           'read'),
  ('VERTICAL_CONTENT_EDITOR',   'read,content,seo,media'),
  ('VERTICAL_BRAND_MANAGER',    'read,brand,media'),
  ('VERTICAL_PUBLISHER',        'read,approve,publish')
) AS g(role_code, actions)
INNER JOIN edge_roles r ON r.code = g.role_code
INNER JOIN edge_permissions p
  ON p.code LIKE 'platform:product_workspace:%'
 AND split_part(p.code, ':', 3) = ANY (string_to_array(g.actions, ','))
ON CONFLICT DO NOTHING;
