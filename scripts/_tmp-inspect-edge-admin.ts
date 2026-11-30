import { loadEnvFile } from './load-env.js';
import { controlPlanePool } from './control-plane-pg.js';

loadEnvFile();
const pool = controlPlanePool();

const roles = await pool.query(`SELECT code, name FROM edge_roles ORDER BY code`);
console.log('ROLES', JSON.stringify(roles.rows, null, 2));

const perms = await pool.query(`
  SELECT
    (SELECT count(*)::int FROM edge_permissions) AS total_perms,
    (SELECT count(*)::int FROM edge_role_permissions rp
      JOIN edge_roles r ON r.id = rp.role_id
      WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN') AS super_admin_perms
`);
console.log('PERMS', perms.rows[0]);

const missing = await pool.query(`
  SELECT p.code FROM edge_permissions p
  WHERE NOT EXISTS (
    SELECT 1 FROM edge_role_permissions rp
    JOIN edge_roles r ON r.id = rp.role_id
    WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN' AND rp.permission_id = p.id
  )
  ORDER BY p.code
`);
console.log('MISSING_FROM_SUPER_ADMIN', missing.rows.map((r) => r.code));

const admins = await pool.query(`
  SELECT id, email, display_name, status, external_identity_id
  FROM edge_administrators
  ORDER BY created_at DESC
  LIMIT 10
`);
console.log('ADMINS', JSON.stringify(admins.rows, null, 2));

await pool.end();
