INSERT INTO edge_permissions (code, description)
VALUES (
  'platform:administrators:export',
  'Export Edge administrator directory data'
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT role.id, permission.id
FROM edge_roles role
JOIN edge_permissions permission
  ON permission.code = 'platform:administrators:export'
WHERE role.code IN ('EDGE_PLATFORM_SUPER_ADMIN', 'EDGE_SECURITY_ADMIN')
ON CONFLICT DO NOTHING;
