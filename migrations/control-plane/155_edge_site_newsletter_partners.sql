-- Migration 155: Edge Site CMS newsletter, partners, media storage_key

CREATE TABLE IF NOT EXISTS edge_site_newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(320) NOT NULL,
  locale VARCHAR(16) NOT NULL DEFAULT 'en',
  status VARCHAR(32) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','unsubscribed','bounced')),
  consent JSONB NOT NULL DEFAULT '{}'::jsonb,
  source_path VARCHAR(512),
  confirmed_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT edge_site_newsletter_subscribers_email_key UNIQUE (email)
);
CREATE INDEX IF NOT EXISTS idx_edge_site_newsletter_subscribers_status
  ON edge_site_newsletter_subscribers (status, created_at DESC);

CREATE TABLE IF NOT EXISTS edge_site_newsletter_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(128) NOT NULL,
  subject TEXT NOT NULL,
  html_body TEXT,
  text_body TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','sending','sent','failed','cancelled')),
  from_address TEXT,
  sent_at TIMESTAMPTZ,
  sent_count INT NOT NULL DEFAULT 0,
  fail_count INT NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID,
  CONSTRAINT edge_site_newsletter_campaigns_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS edge_site_newsletter_sends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL
    REFERENCES edge_site_newsletter_campaigns(id) ON DELETE CASCADE,
  subscriber_id UUID
    REFERENCES edge_site_newsletter_subscribers(id) ON DELETE SET NULL,
  email VARCHAR(320) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','sent','failed')),
  resend_message_id TEXT,
  error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_edge_site_newsletter_sends_campaign
  ON edge_site_newsletter_sends (campaign_id, created_at DESC);

CREATE TABLE IF NOT EXISTS edge_site_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  website_url TEXT,
  logo_url TEXT,
  logo_storage_key TEXT,
  partner_type VARCHAR(32) NOT NULL DEFAULT 'other'
    CHECK (partner_type IN ('implementation','reseller','technology','other')),
  sort_order INT NOT NULL DEFAULT 0,
  publication_status VARCHAR(32) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','in_review','approved','published','archived')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID,
  CONSTRAINT edge_site_partners_slug_key UNIQUE (slug)
);
CREATE INDEX IF NOT EXISTS idx_edge_site_partners_status
  ON edge_site_partners (publication_status, sort_order);

ALTER TABLE edge_site_media ADD COLUMN IF NOT EXISTS storage_key TEXT;

INSERT INTO edge_permissions (code, description) VALUES
  ('platform:site:newsletter:read', 'Read corporate site newsletter subscribers and campaigns'),
  ('platform:site:newsletter:manage', 'Manage corporate site newsletter subscribers and campaigns'),
  ('platform:site:newsletter:send', 'Send corporate site newsletter campaigns'),
  ('platform:site:partners:manage', 'Manage corporate site partners')
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM edge_roles r CROSS JOIN edge_permissions p
WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN'
  AND p.code IN (
    'platform:site:newsletter:read',
    'platform:site:newsletter:manage',
    'platform:site:newsletter:send',
    'platform:site:partners:manage'
  )
ON CONFLICT DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM edge_roles r
INNER JOIN edge_permissions p ON p.code IN (
  'platform:site:newsletter:read',
  'platform:site:newsletter:manage',
  'platform:site:newsletter:send',
  'platform:site:partners:manage'
)
WHERE r.code = 'EDGE_PLATFORM_OPERATOR'
ON CONFLICT DO NOTHING;

INSERT INTO schema_migrations (version) VALUES ('155_edge_site_newsletter_partners') ON CONFLICT DO NOTHING;
