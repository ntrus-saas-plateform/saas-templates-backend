INSERT INTO edge_permissions (code, description, scope)
VALUES (
  'authorization:roles:delete',
  'Delete custom Edge roles',
  'GLOBAL'
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM edge_roles r
CROSS JOIN edge_permissions p
WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN'
  AND p.code = 'authorization:roles:delete'
ON CONFLICT DO NOTHING;
