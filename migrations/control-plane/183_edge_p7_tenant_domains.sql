-- Migration 183: domains of a Product Tenant.
-- A tenant has exactly ONE platform subdomain, shared by all its organizations, plus the custom
-- domains it asks for (Cloudflare for SaaS custom hostnames).
CREATE TABLE IF NOT EXISTS edge_p7_tenant_domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_tenant_id UUID NOT NULL,
  product_id UUID NOT NULL,
  hostname VARCHAR(253) NOT NULL CHECK (hostname = lower(hostname)),
  kind VARCHAR(16) NOT NULL CHECK (kind IN ('SUBDOMAIN','CUSTOM')),
  -- RESERVED: subdomain chosen, tenant not provisioned yet. ACTIVE needs positive proof.
  status VARCHAR(16) NOT NULL CHECK (status IN ('RESERVED','PENDING','ACTIVE','FAILED','REMOVING','REMOVED')),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  -- Observed at the provider, never assumed.
  provider_hostname_id VARCHAR(64),
  provider_hostname_status VARCHAR(40),
  provider_tls_status VARCHAR(40),
  dns_status VARCHAR(16) NOT NULL DEFAULT 'UNKNOWN' CHECK (dns_status IN ('UNKNOWN','RESOLVED','UNRESOLVED')),
  dns_records JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_error TEXT,
  last_checked_at TIMESTAMPTZ,
  activated_at TIMESTAMPTZ,
  removed_at TIMESTAMPTZ,
  created_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1)
);
-- A subdomain is never handed to another tenant; a custom hostname can be claimed again once released.
CREATE UNIQUE INDEX IF NOT EXISTS edge_p7_tenant_domains_hostname_key
  ON edge_p7_tenant_domains (hostname) WHERE status NOT IN ('FAILED','REMOVED');
CREATE UNIQUE INDEX IF NOT EXISTS edge_p7_tenant_domains_one_subdomain_key
  ON edge_p7_tenant_domains (product_tenant_id) WHERE kind = 'SUBDOMAIN';
CREATE UNIQUE INDEX IF NOT EXISTS edge_p7_tenant_domains_primary_key
  ON edge_p7_tenant_domains (product_tenant_id) WHERE is_primary;
CREATE INDEX IF NOT EXISTS idx_edge_p7_tenant_domains_tenant
  ON edge_p7_tenant_domains (product_tenant_id);
CREATE INDEX IF NOT EXISTS idx_edge_p7_tenant_domains_due
  ON edge_p7_tenant_domains (last_checked_at) WHERE status IN ('PENDING','REMOVING','ACTIVE');

INSERT INTO edge_permissions (code, description) VALUES
  ('platform:tenant_domains:read', 'View the subdomain and the custom domains of Product Tenants'),
  ('platform:tenant_domains:operate', 'Add, check, promote or remove custom domains of Product Tenants')
ON CONFLICT (code) DO NOTHING;
INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM edge_roles r
INNER JOIN edge_permissions p ON p.code IN ('platform:tenant_domains:read','platform:tenant_domains:operate')
WHERE r.code IN ('EDGE_PLATFORM_SUPER_ADMIN','EDGE_PLATFORM_OPERATOR')
ON CONFLICT DO NOTHING;
