INSERT INTO edge_permissions (code, description)
VALUES (
  'iam:access-reviews:read',
  'Read Platform IAM access review campaigns and evidence'
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO edge_role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM edge_roles r
JOIN edge_permissions p ON p.code='iam:access-reviews:read'
WHERE r.code IN ('EDGE_PLATFORM_SUPER_ADMIN', 'EDGE_SECURITY_ADMIN')
ON CONFLICT DO NOTHING;
