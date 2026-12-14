/**
 * Stores the Cloudflare API token in Vault and prints the reference to put in
 * EDGE_CLOUDFLARE_TOKEN_REF. The token is read from the CLOUDFLARE_API_TOKEN variable of this
 * one command; it is never printed nor written to a file.
 *
 * Token permission: Zone › SSL and Certificates › Edit, limited to the SaaS zone.
 * Run: node --import tsx scripts/store-cloudflare-token.mts   (needs VAULT_ADDR / VAULT_TOKEN)
 */
import { VaultKvClient } from '../src/modules/edge/infrastructure/vault/vault-kv.client.js';
import { VaultP7SecretsProvider } from '../src/modules/edge/infrastructure/vault/vault-p7-secrets.provider.js';

const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
if (!token) throw new Error('CLOUDFLARE_API_TOKEN is required');
if (!process.env.VAULT_ADDR) throw new Error('VAULT_ADDR is required');

const vault = new VaultKvClient({
  addr: process.env.VAULT_ADDR,
  token: process.env.VAULT_TOKEN,
  roleId: process.env.VAULT_ROLE_ID,
  secretId: process.env.VAULT_SECRET_ID,
  namespace: process.env.VAULT_NAMESPACE,
  mount: process.env.VAULT_KV_MOUNT ?? 'secret',
});
const stored = await new VaultP7SecretsProvider(vault).put({
  kind: 'cloudflare-api-token',
  material: { token },
});
console.log(`EDGE_CLOUDFLARE_TOKEN_REF=${stored.credentialRef}`);
