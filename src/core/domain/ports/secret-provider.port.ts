export interface SecretProviderPort {
  /**
   * Resolve a credentials reference to a plaintext secret.
   * Supported refs depend on the provider (shared env key, secret_store, or Vault path).
   */
  resolve(reference: string): Promise<string>;

  /** Persist a secret under an explicit, provider-managed reference. */
  storeSecret(reference: string, secret: string): Promise<void>;

  /** Delete a provider-managed reference. Shared environment credentials are never deletable. */
  deleteSecret(reference: string): Promise<void>;

  /**
   * Legacy operation that persists a dedicated tenant DB password and returns
   * its reference. Single-database provisioning uses `DATABASE_URL` instead.
   */
  putTenantDatabasePassword(tenantId: string, password: string): Promise<string>;

  /**
   * Remove a per-tenant DB secret (secret_store or Vault). No-op for shared env refs.
   */
  deleteTenantDatabasePassword(reference: string): Promise<void>;
}

export const SECRET_PROVIDER_PORT = Symbol('SECRET_PROVIDER_PORT');

/** Prefix for control-plane secret_store references. */
export const SECRET_STORE_REF_PREFIX = 'secret:';

/** Prefix for HashiCorp Vault KV v2 logical paths (without mount). */
export const VAULT_REF_PREFIX = 'vault:';

export function assertManagedSecretReference(reference: string): void {
  const prefix = reference.startsWith(SECRET_STORE_REF_PREFIX)
    ? SECRET_STORE_REF_PREFIX
    : reference.startsWith(VAULT_REF_PREFIX)
      ? VAULT_REF_PREFIX
      : null;
  const path = prefix ? reference.slice(prefix.length) : '';
  if (
    !prefix ||
    path.length === 0 ||
    path.length > 512 ||
    !/^[A-Za-z0-9._/-]+$/.test(path) ||
    path.split('/').some((segment) => !segment || segment === '.' || segment === '..')
  ) {
    throw new Error('Secret reference must be a safe secret: or vault: path');
  }
}
