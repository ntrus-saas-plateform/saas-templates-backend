/**
 * Personal API token format: `uat_<tenantId>.<secret>`
 * Hash = sha256(full plaintext). Tenant id is embedded so multi-tenant lookup works.
 */
export function buildPersonalApiTokenPlaintext(tenantId: string, secret: string): string {
  return `uat_${tenantId}.${secret}`;
}
