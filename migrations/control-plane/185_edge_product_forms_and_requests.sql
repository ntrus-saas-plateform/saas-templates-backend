-- Migration 185: forms of a product (stored in P10, edited from the product space) and the
-- tracking link a customer receives after sending a request.

CREATE TABLE IF NOT EXISTS edge_customer_request_links (
  id UUID PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES edge_p10_applications(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES edge_product_workspaces(id) ON DELETE CASCADE,
  -- Only the digest is kept: the link itself is shown once.
  token_hash CHAR(64) NOT NULL UNIQUE,
  locale VARCHAR(5) NOT NULL DEFAULT 'fr',
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_edge_customer_request_links_application
  ON edge_customer_request_links (application_id);

INSERT INTO edge_permissions (code, description, scope) VALUES
  ('platform:product_workspace:forms', 'Edit the request forms of a product', 'BOTH'),
  ('platform:product_workspace:requests', 'View the customer requests of a product and renew their tracking link', 'BOTH')
ON CONFLICT (code) DO NOTHING;
INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM (VALUES
  ('EDGE_PLATFORM_SUPER_ADMIN', 'forms,requests'),
  ('VERTICAL_OWNER',            'forms,requests'),
  ('VERTICAL_ADMIN',            'forms,requests'),
  ('VERTICAL_OPERATOR',         'requests'),
  ('VERTICAL_CONTENT_EDITOR',   'forms')
) AS g(role_code, actions)
INNER JOIN edge_roles r ON r.code = g.role_code
INNER JOIN edge_permissions p
  ON p.code LIKE 'platform:product_workspace:%'
 AND split_part(p.code, ':', 3) = ANY (string_to_array(g.actions, ','))
ON CONFLICT DO NOTHING;
