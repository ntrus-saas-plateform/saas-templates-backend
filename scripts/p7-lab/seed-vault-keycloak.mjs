/**
 * P7 lab — Keycloak service accounts. Keycloak persists, the dev Vault does not: this puts
 * the secrets back in Vault and creates what the Business Backend needs in the shared realm.
 * Secrets go Keycloak → Vault inside this process and are never printed. Idempotent.
 *
 *  - okapi-edge-p7-provisioner (master): control plane, secret under the bootstrap path AND
 *    under the reference the registered server uses;
 *  - okapi-business-backend (shared realm only): users + organizations of that realm.
 *    Keycloak 26.0 has no finer role than `manage-realm` for the organizations API.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import pg from 'pg';

const CONTAINER = process.env.P7_LAB_KEYCLOAK_CONTAINER ?? 'saas-templates-backend-keycloak-local';
const KC = process.env.P7_LAB_KEYCLOAK_URL ?? 'http://127.0.0.1:8181';
const VAULT = process.env.VAULT_ADDR ?? 'http://127.0.0.1:8200';
const VAULT_TOKEN = process.env.VAULT_TOKEN ?? 'root';
const REALM = process.env.P7_LAB_SHARED_REALM ?? 'okapi-shared';
const SMTP_PORT = process.env.P7_LAB_SMTP_PORT ?? '2525';

const containerEnv = Object.fromEntries(
  JSON.parse(execFileSync('docker', ['inspect', CONTAINER, '--format', '{{json .Config.Env}}'], { encoding: 'utf8' }))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
);

async function adminToken() {
  for (let i = 0; i < 60; i++) {
    const r = await fetch(`${KC}/realms/master/protocol/openid-connect/token`, {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'password', client_id: 'admin-cli',
        username: containerEnv.KEYCLOAK_ADMIN, password: containerEnv.KEYCLOAK_ADMIN_PASSWORD,
      }),
    }).catch(() => null);
    if (r?.ok) return (await r.json()).access_token;
    await new Promise((ok) => setTimeout(ok, 2000));
  }
  throw new Error('Keycloak admin login failed');
}
const token = await adminToken();
async function kc(method, path, body) {
  const r = await fetch(`${KC}/admin/realms${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!r.ok) throw Object.assign(new Error(`Keycloak ${method} ${path}: ${r.status}`), { status: r.status });
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}
async function vaultWrite(path, data) {
  const r = await fetch(`${VAULT}/v1/secret/data/${path}`, {
    method: 'POST', headers: { 'X-Vault-Token': VAULT_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ data }),
  });
  if (!r.ok) throw new Error(`Vault write ${path}: ${r.status}`);
}
const vaultHas = async (path) =>
  (await fetch(`${VAULT}/v1/secret/data/${path}`, { headers: { 'X-Vault-Token': VAULT_TOKEN } })).ok;
const clientSecret = async (realm, clientId) => {
  const [client] = await kc('GET', `/${realm}/clients?clientId=${clientId}`);
  return client ? { client, secret: (await kc('GET', `/${realm}/clients/${client.id}/client-secret`)).value } : null;
};

// 1. Control plane provisioner
const provisioner = await clientSecret('master', 'okapi-edge-p7-provisioner');
if (!provisioner) throw new Error('Client okapi-edge-p7-provisioner is missing in realm master');
await vaultWrite('okapi-edge/p7/bootstrap/keycloak-provisioner', {
  clientId: 'okapi-edge-p7-provisioner', clientSecret: provisioner.secret,
});
const env = Object.fromEntries(readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_0-9]+=/.test(l))
  .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^"|"$/g, '')]));
const db = new pg.Client({ connectionString: env.DATABASE_URL });
await db.connect();
const { rows } = await db.query(
  `SELECT admin_credential_ref AS ref FROM edge_p7_keycloak_servers WHERE base_url = $1 AND admin_client_id = 'okapi-edge-p7-provisioner'`, [KC]);
await db.end();
for (const { ref } of rows) {
  if (!ref || (await vaultHas(`okapi-edge/p7/secrets/${ref}`))) continue;
  await vaultWrite(`okapi-edge/p7/secrets/${ref}`, {
    kind: 'keycloak-admin-service-account', status: 'ACTIVE', createdAt: new Date().toISOString(), expiresAt: null,
    material: { value: provisioner.secret }, metadata: { restoredBy: 'p7-lab' },
  });
  console.log(`vault: ${ref} restored`);
}

// 2. Business Backend service account, limited to the shared realm
try {
  await kc('GET', `/${REALM}`);
} catch (e) {
  if (e.status !== 404) throw e;
  console.log(`realm ${REALM} does not exist yet: run the first provisioning, then this script again`);
  process.exit(0);
}
let bb = await clientSecret(REALM, 'okapi-business-backend');
if (!bb) {
  await kc('POST', `/${REALM}/clients`, {
    clientId: 'okapi-business-backend', name: 'Okapi Business Backend (service account)', protocol: 'openid-connect',
    publicClient: false, serviceAccountsEnabled: true, standardFlowEnabled: false, directAccessGrantsEnabled: false,
  });
  bb = await clientSecret(REALM, 'okapi-business-backend');
  const account = await kc('GET', `/${REALM}/clients/${bb.client.id}/service-account-user`);
  const [management] = await kc('GET', `/${REALM}/clients?clientId=realm-management`);
  const roles = [];
  for (const name of ['manage-users', 'view-users', 'query-users', 'manage-realm']) {
    roles.push(await kc('GET', `/${REALM}/clients/${management.id}/roles/${name}`));
  }
  await kc('POST', `/${REALM}/users/${account.id}/role-mappings/clients/${management.id}`, roles);
  console.log(`keycloak: okapi-business-backend created in ${REALM}`);
}
await vaultWrite('okapi-bb/keycloak-admin', { realm: REALM, clientId: 'okapi-business-backend', clientSecret: bb.secret });

// 3. Lab mailbox (scripts/p7-lab/mail-sink.mjs): no message ever leaves this machine
await kc('PUT', `/${REALM}`, {
  smtpServer: {
    host: 'host.docker.internal', port: SMTP_PORT, from: 'no-reply@okapi-lab.test',
    fromDisplayName: 'Okapi (lab)', auth: 'false', ssl: 'false', starttls: 'false',
  },
});
console.log('vault: Keycloak service accounts stored; realm mail → local sink');
