-- Classify permission scope from the system role grants already seeded by prior migrations.
ALTER TABLE edge_permissions
  ADD COLUMN IF NOT EXISTS scope VARCHAR(16) NOT NULL DEFAULT 'GLOBAL';

ALTER TABLE edge_permissions
  DROP CONSTRAINT IF EXISTS edge_permissions_scope_check;

ALTER TABLE edge_permissions
  ADD CONSTRAINT edge_permissions_scope_check
  CHECK (scope IN ('GLOBAL', 'VERTICAL', 'BOTH'));

WITH grants AS (
  SELECT
    p.id,
    bool_or(r.scope = 'VERTICAL') AS has_vertical_grant,
    bool_or(r.scope = 'GLOBAL' AND r.code <> 'EDGE_PLATFORM_SUPER_ADMIN') AS has_global_grant
  FROM edge_permissions p
  LEFT JOIN edge_role_permissions rp ON rp.permission_id = p.id
  LEFT JOIN edge_roles r ON r.id = rp.role_id AND r.is_system = true
  GROUP BY p.id
)
UPDATE edge_permissions p
SET scope = CASE
  WHEN grants.has_vertical_grant AND grants.has_global_grant THEN 'BOTH'
  WHEN grants.has_vertical_grant THEN 'VERTICAL'
  ELSE 'GLOBAL'
END
FROM grants
WHERE grants.id = p.id;
