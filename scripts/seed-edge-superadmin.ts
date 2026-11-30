/**
 * Create / refresh an Edge Console super-admin:
 *  1) Keycloak user in realm edge-admin (role edge-super-admin)
 *  2) Control-plane edge_administrators row linked by Keycloak sub
 *  3) All platform edge_roles + every permission on EDGE_PLATFORM_SUPER_ADMIN
 *  4) ACTIVE membership + VERTICAL_OWNER on every vertical (full workspace pilot)
 *
 * Defaults (override via env):
 *   EDGE_SUPERADMIN_USERNAME=superadmin
 *   EDGE_SUPERADMIN_PASSWORD=ntrus0707
 *   EDGE_SUPERADMIN_EMAIL=superadmin@ntrushub.local
 *
 * Usage: pnpm seed:edge-superadmin
 */
import { loadEnvFile } from './load-env.js';
import { controlPlanePool } from './control-plane-pg.js';

loadEnvFile();

const KEYCLOAK_URL = (process.env.KEYCLOAK_ADMIN_URL ?? process.env.KEYCLOAK_URL ?? 'http://localhost:8181').replace(
  /\/$/,
  '',
);
const KC_ADMIN = process.env.KEYCLOAK_ADMIN ?? 'admin';
const KC_ADMIN_PASSWORD = process.env.KEYCLOAK_ADMIN_PASSWORD ?? 'admin';
const REALM = process.env.EDGE_KEYCLOAK_ADMIN_REALM ?? 'edge-admin';

const USERNAME = process.env.EDGE_SUPERADMIN_USERNAME ?? 'superadmin';
const PASSWORD = process.env.EDGE_SUPERADMIN_PASSWORD ?? 'ntrus0707';
const EMAIL = process.env.EDGE_SUPERADMIN_EMAIL ?? 'superadmin@ntrushub.local';
const DISPLAY = process.env.EDGE_SUPERADMIN_DISPLAY_NAME ?? 'Edge Super Admin';

const PLATFORM_ROLE_CODES = [
  'EDGE_PLATFORM_SUPER_ADMIN',
  'EDGE_PLATFORM_OPERATOR',
  'EDGE_AUDIT_ADMIN',
  'EDGE_SECURITY_ADMIN',
] as const;

const VERTICAL_ROLE_CODE = 'VERTICAL_OWNER';

async function keycloakAdminToken(): Promise<string> {
  const body = new URLSearchParams({
    grant_type: 'password',
    client_id: 'admin-cli',
    username: KC_ADMIN,
    password: KC_ADMIN_PASSWORD,
  });
  const res = await fetch(`${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) {
    throw new Error(`Keycloak admin token failed: ${res.status} ${await res.text()}`);
  }
  const json = (await res.json()) as { access_token: string };
  return json.access_token;
}

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function ensureRealmRole(token: string, name: string, description: string): Promise<void> {
  const list = await fetch(`${KEYCLOAK_URL}/admin/realms/${REALM}/roles`, {
    headers: authHeaders(token),
  });
  if (!list.ok) throw new Error(`List roles: ${list.status}`);
  const roles = (await list.json()) as { name: string }[];
  if (roles.some((r) => r.name === name)) return;
  const create = await fetch(`${KEYCLOAK_URL}/admin/realms/${REALM}/roles`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ name, description }),
  });
  if (!create.ok && create.status !== 409) {
    throw new Error(`Create role ${name}: ${create.status} ${await create.text()}`);
  }
  console.log(`  created Keycloak role ${name}`);
}

async function upsertKeycloakUser(token: string): Promise<string> {
  const search = await fetch(
    `${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=${encodeURIComponent(USERNAME)}&exact=true`,
    { headers: authHeaders(token) },
  );
  if (!search.ok) throw new Error(`Search user: ${search.status}`);
  const found = (await search.json()) as { id: string }[];

  const payload = {
    username: USERNAME,
    enabled: true,
    email: EMAIL,
    emailVerified: true,
    firstName: 'Edge',
    lastName: 'SuperAdmin',
    requiredActions: [] as string[],
  };

  let userId: string;
  if (found[0]?.id) {
    userId = found[0].id;
    const upd = await fetch(`${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
    if (!upd.ok) throw new Error(`Update user: ${upd.status} ${await upd.text()}`);
    console.log(`  updated Keycloak user ${USERNAME} (${userId})`);
  } else {
    const create = await fetch(`${KEYCLOAK_URL}/admin/realms/${REALM}/users`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
    if (!create.ok) throw new Error(`Create user: ${create.status} ${await create.text()}`);
    const loc = create.headers.get('Location');
    userId = loc?.split('/').pop() ?? '';
    if (!userId) {
      const again = await fetch(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=${encodeURIComponent(USERNAME)}&exact=true`,
        { headers: authHeaders(token) },
      );
      userId = ((await again.json()) as { id: string }[])[0]?.id ?? '';
    }
    if (!userId) throw new Error('Created user but could not resolve id');
    console.log(`  created Keycloak user ${USERNAME} (${userId})`);
  }

  const pwd = await fetch(`${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}/reset-password`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ type: 'password', value: PASSWORD, temporary: false }),
  });
  if (!pwd.ok) throw new Error(`Set password: ${pwd.status} ${await pwd.text()}`);

  for (const roleName of ['edge-super-admin', 'edge-operator'] as const) {
    const roleRes = await fetch(`${KEYCLOAK_URL}/admin/realms/${REALM}/roles/${roleName}`, {
      headers: authHeaders(token),
    });
    if (!roleRes.ok) throw new Error(`Get role ${roleName}: ${roleRes.status}`);
    const role = await roleRes.json();
    const map = await fetch(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}/role-mappings/realm`,
      {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify([role]),
      },
    );
    if (!map.ok && map.status !== 204) {
      throw new Error(`Assign realm role ${roleName}: ${map.status} ${await map.text()}`);
    }
  }
  console.log('  assigned Keycloak realm roles: edge-super-admin, edge-operator');
  return userId;
}

async function upsertControlPlaneAdmin(externalIdentityId: string): Promise<string> {
  const pool = controlPlanePool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Ensure SUPER_ADMIN owns every permission (idempotent catch-up for new migrations).
    await client.query(`
      INSERT INTO edge_role_permissions (role_id, permission_id)
      SELECT r.id, p.id
      FROM edge_roles r
      CROSS JOIN edge_permissions p
      WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN'
      ON CONFLICT DO NOTHING
    `);

    const existing = await client.query<{ id: string }>(
      `SELECT id FROM edge_administrators
       WHERE external_identity_id = $1 OR lower(email) = lower($2)
       LIMIT 1`,
      [externalIdentityId, EMAIL],
    );

    let adminId: string;
    if (existing.rows[0]) {
      adminId = existing.rows[0].id;
      await client.query(
        `UPDATE edge_administrators SET
           external_identity_id = $2,
           email = $3,
           display_name = $4,
           status = 'ACTIVE',
           email_verified = TRUE,
           updated_at = NOW()
         WHERE id = $1`,
        [adminId, externalIdentityId, EMAIL, DISPLAY],
      );
      console.log(`  updated edge_administrators ${adminId}`);
    } else {
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO edge_administrators (
           external_identity_id, email, display_name, preferred_language, timezone,
           status, email_verified, mfa_enrolled
         ) VALUES ($1,$2,$3,'en','UTC','ACTIVE',TRUE,FALSE)
         RETURNING id`,
        [externalIdentityId, EMAIL, DISPLAY],
      );
      adminId = inserted.rows[0].id;
      console.log(`  created edge_administrators ${adminId}`);
    }

    const roles = await client.query<{ id: string; code: string }>(
      `SELECT id, code FROM edge_roles WHERE code = ANY($1::text[])`,
      [PLATFORM_ROLE_CODES],
    );
    const missingPlatform = PLATFORM_ROLE_CODES.filter(
      (code) => !roles.rows.some((r) => r.code === code),
    );
    if (missingPlatform.length) {
      throw new Error(`Missing edge_roles: ${missingPlatform.join(', ')} — run migrations`);
    }

    for (const role of roles.rows) {
      await client.query(
        `INSERT INTO edge_role_assignments (administrator_id, role_id, assigned_by)
         SELECT $1, $2, $1
         WHERE NOT EXISTS (
           SELECT 1 FROM edge_role_assignments
           WHERE administrator_id = $1 AND role_id = $2 AND revoked_at IS NULL
             AND membership_id IS NULL
         )`,
        [adminId, role.id],
      );
    }
    console.log(`  assigned platform roles: ${PLATFORM_ROLE_CODES.join(', ')}`);

    const verticalOwner = await client.query<{ id: string }>(
      `SELECT id FROM edge_roles WHERE code = $1 LIMIT 1`,
      [VERTICAL_ROLE_CODE],
    );
    if (!verticalOwner.rows[0]) {
      throw new Error(`${VERTICAL_ROLE_CODE} role missing — run migrations`);
    }

    const verticals = await client.query<{ id: string; code: string }>(
      `SELECT id, code FROM edge_verticals ORDER BY code`,
    );

    let membershipCount = 0;
    for (const vertical of verticals.rows) {
      const membership = await client.query<{ id: string }>(
        `INSERT INTO edge_memberships (
           administrator_id, vertical_id, status, activated_at
         ) VALUES ($1, $2, 'ACTIVE', NOW())
         ON CONFLICT (administrator_id, vertical_id) DO UPDATE
           SET status = 'ACTIVE',
               activated_at = COALESCE(edge_memberships.activated_at, NOW()),
               suspended_at = NULL,
               revoked_at = NULL,
               updated_at = NOW()
         RETURNING id`,
        [adminId, vertical.id],
      );
      const membershipId = membership.rows[0].id;

      await client.query(
        `INSERT INTO edge_role_assignments (
           administrator_id, role_id, membership_id, scope_vertical_id, assigned_by
         )
         SELECT $1, $2, $3, $4, $1
         WHERE NOT EXISTS (
           SELECT 1 FROM edge_role_assignments
           WHERE administrator_id = $1 AND role_id = $2 AND revoked_at IS NULL
             AND membership_id = $3
         )`,
        [adminId, verticalOwner.rows[0].id, membershipId, vertical.id],
      );
      membershipCount += 1;
    }
    console.log(`  vertical memberships + ${VERTICAL_ROLE_CODE}: ${membershipCount}`);

    const coverage = await client.query<{ total: number; granted: number }>(`
      SELECT
        (SELECT count(*)::int FROM edge_permissions) AS total,
        (SELECT count(*)::int FROM edge_role_permissions rp
          JOIN edge_roles r ON r.id = rp.role_id
         WHERE r.code = 'EDGE_PLATFORM_SUPER_ADMIN') AS granted
    `);
    console.log(
      `  SUPER_ADMIN permissions: ${coverage.rows[0].granted}/${coverage.rows[0].total}`,
    );

    await client.query('COMMIT');
    return adminId;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

async function main() {
  console.log(`Keycloak: ${KEYCLOAK_URL} realm=${REALM}`);
  console.log(`User: ${USERNAME} <${EMAIL}>`);

  const token = await keycloakAdminToken();
  await ensureRealmRole(token, 'edge-super-admin', 'Edge platform super administrator');
  await ensureRealmRole(token, 'edge-operator', 'Edge platform operator');
  const externalId = await upsertKeycloakUser(token);

  console.log('Control plane…');
  const adminId = await upsertControlPlaneAdmin(externalId);

  console.log('');
  console.log('Edge Console super-admin ready');
  console.log(`  Keycloak sub : ${externalId}`);
  console.log(`  Admin id     : ${adminId}`);
  console.log(`  Login URL    : http://localhost:3001/edge (realm edge-admin)`);
  console.log(`  Username     : ${USERNAME}`);
  console.log(`  Password     : ${PASSWORD}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
