/**
 * Generates (once) the P5 Ed25519 authorization signing key.
 * Private key → Vault (okapi-edge/p5/authorization-signing/<keyId>), never on disk.
 * Prints the PUBLIC trust material for EDGE_P7_AUTHORIZATION_PUBLIC_KEYS_JSON.
 */
import { generateKeyPairSync } from 'node:crypto';
const addr = process.env.VAULT_ADDR ?? 'http://127.0.0.1:8200';
const token = process.env.VAULT_TOKEN;
const keyId = process.argv[2] ?? 'p5-ed25519-2026-12';
if (!token) throw new Error('VAULT_TOKEN required');
const path = `${addr}/v1/secret/data/okapi-edge/p5/authorization-signing/${keyId}`;
const h = { 'X-Vault-Token': token, 'Content-Type': 'application/json' };
let existing = await fetch(path, { headers: h });
if (existing.status === 404) {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const res = await fetch(path, {
    method: 'POST', headers: h,
    body: JSON.stringify({ options: { cas: 0 }, data: {
      privateKeyPem: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
      publicKeyPem: publicKey.export({ type: 'spki', format: 'pem' }).toString(),
      algorithm: 'EdDSA', createdAt: new Date().toISOString(),
    } }),
  });
  if (!res.ok) throw new Error(`vault write ${res.status}`);
  existing = await fetch(path, { headers: h });
}
const pub = (await existing.json()).data.data.publicKeyPem;
process.stdout.write(JSON.stringify([{ keyId, algorithm: 'EdDSA', publicKeyPem: pub }]));
