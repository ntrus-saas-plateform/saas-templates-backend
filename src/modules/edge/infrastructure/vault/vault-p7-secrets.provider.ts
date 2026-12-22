import { randomUUID } from 'node:crypto';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { InfrastructureErrorCode } from '../../domain/infrastructure-provisioning/infrastructure.types.js';
import type {
  SecretMaterial,
  SecretsProviderPort,
  StoredSecretRef,
} from '../../domain/infrastructure-provisioning/secrets-provider.port.js';
import type { CredentialProviderPort, ResolvedCredential } from '../../domain/vertical-control/credential-provider.port.js';
import { VerticalControlErrorCode } from '../../domain/vertical-control/vertical-control.types.js';
import type { VaultKvClient } from './vault-kv.client.js';

/** Vault layout (under the KV v2 mount). */
export const P7_SECRET_PREFIX = 'okapi-edge/p7/secrets';
export const P7_PCI_CREDENTIAL_PREFIX = 'okapi-edge/p7/vertical-control';

type StoredEntry = {
  kind: string;
  status: 'ACTIVE' | 'REVOKED';
  createdAt: string;
  expiresAt: string | null;
  material: Omit<SecretMaterial, 'expiresAt'>;
  metadata?: Record<string, unknown>;
};

const REF_RE = /^sec_[0-9a-f]{32}$/;

function unavailable(credentialRef: string, message: string): DomainError {
  return new DomainError(ErrorCode.UNAUTHORIZED, message, [
    { code: InfrastructureErrorCode.SECRET_UNAVAILABLE, credentialRef },
  ]);
}

/**
 * P7.6 infrastructure secrets backed by HashiCorp Vault KV v2.
 *
 * PostgreSQL only ever stores the opaque `sec_…` handle; the material lives in
 * Vault with native versioning (rotate = new Vault version). Revocation keeps
 * the entry (status REVOKED) so audit can still `describe` it; values are
 * wiped from the latest version.
 */
export class VaultP7SecretsProvider implements SecretsProviderPort {
  constructor(private readonly vault: VaultKvClient) {}

  private path(ref: string): string {
    if (!REF_RE.test(ref)) throw unavailable(ref, 'Malformed secret reference');
    return `${P7_SECRET_PREFIX}/${ref}`;
  }

  async put(input: {
    kind: string;
    material: SecretMaterial;
    expiresAt?: Date | null;
    metadata?: Record<string, unknown>;
  }): Promise<StoredSecretRef> {
    const credentialRef = `sec_${randomUUID().replace(/-/g, '')}`;
    const createdAt = new Date();
    const { expiresAt: _ignored, ...material } = input.material;
    const entry: StoredEntry = {
      kind: input.kind,
      status: 'ACTIVE',
      createdAt: createdAt.toISOString(),
      expiresAt: input.expiresAt?.toISOString() ?? null,
      material,
      metadata: input.metadata,
    };
    // cas=0: the reference must not exist yet (no silent overwrite).
    const version = await this.vault.write(this.path(credentialRef), entry, 0);
    return { credentialRef, kind: input.kind, version, createdAt, expiresAt: input.expiresAt ?? null };
  }

  private async load(ref: string): Promise<{ entry: StoredEntry; version: number }> {
    const hit = await this.vault.read(this.path(ref));
    if (!hit) throw unavailable(ref, 'Secret ref unknown');
    return { entry: hit.data as unknown as StoredEntry, version: hit.version };
  }

  async get(credentialRef: string): Promise<SecretMaterial> {
    const { entry } = await this.load(credentialRef);
    if (entry.status === 'REVOKED') throw unavailable(credentialRef, 'Secret revoked');
    const expiresAt = entry.expiresAt ? new Date(entry.expiresAt) : null;
    if (expiresAt && expiresAt.getTime() <= Date.now()) throw unavailable(credentialRef, 'Secret expired');
    return { ...entry.material, expiresAt };
  }

  async rotate(credentialRef: string, material: SecretMaterial): Promise<StoredSecretRef> {
    const { entry, version } = await this.load(credentialRef);
    if (entry.status === 'REVOKED') throw unavailable(credentialRef, 'Secret revoked');
    const { expiresAt: _ignored, ...rest } = material;
    const next = await this.vault.write(this.path(credentialRef), { ...entry, material: rest }, version);
    return {
      credentialRef,
      kind: entry.kind,
      version: next,
      createdAt: new Date(entry.createdAt),
      expiresAt: entry.expiresAt ? new Date(entry.expiresAt) : null,
    };
  }

  async revoke(credentialRef: string): Promise<void> {
    const hit = await this.vault.read(this.path(credentialRef));
    if (!hit) return;
    const entry = hit.data as unknown as StoredEntry;
    if (entry.status === 'REVOKED') return;
    await this.vault.write(
      this.path(credentialRef),
      { ...entry, status: 'REVOKED', material: {}, revokedAt: new Date().toISOString() },
      hit.version,
    );
  }

  async describe(credentialRef: string) {
    const hit = await this.vault.read(this.path(credentialRef));
    if (!hit) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Secret ref not found', [
        { code: InfrastructureErrorCode.SECRET_UNAVAILABLE, credentialRef },
      ]);
    }
    const entry = hit.data as unknown as StoredEntry;
    const expiresAt = entry.expiresAt ? new Date(entry.expiresAt) : null;
    const status: 'ACTIVE' | 'REVOKED' | 'EXPIRED' =
      entry.status === 'REVOKED'
        ? 'REVOKED'
        : expiresAt && expiresAt.getTime() <= Date.now()
          ? 'EXPIRED'
          : 'ACTIVE';
    return { credentialRef, kind: entry.kind, version: hit.version, status, expiresAt };
  }
}

type PciEntry = {
  authProfile: string;
  status?: 'ACTIVE' | 'REVOKED';
  accessToken?: string;
  hmacSecret?: string;
  clientCertPem?: string;
  clientKeyPem?: string;
  expiresAt?: string | null;
};

const PCI_REF_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

/**
 * P7.5 Vertical Control credentials backed by Vault (closes AUD-P2-03).
 * `credential_ref` (stored in PostgreSQL) maps to
 * `okapi-edge/p7/vertical-control/<credential_ref>` — material never leaves Vault
 * except as ephemeral, in-process values for one outbound call.
 */
export class VaultCredentialProvider implements CredentialProviderPort {
  constructor(private readonly vault: VaultKvClient) {}

  private path(ref: string): string {
    if (!PCI_REF_RE.test(ref)) {
      throw new DomainError(ErrorCode.UNAUTHORIZED, 'Malformed credential reference', [
        { code: VerticalControlErrorCode.AUTHENTICATION_FAILED, credentialRef: ref },
      ]);
    }
    return `${P7_PCI_CREDENTIAL_PREFIX}/${ref}`;
  }

  async resolve(credentialRef: string, authProfile: string): Promise<ResolvedCredential> {
    const hit = await this.vault.read(this.path(credentialRef));
    const entry = hit?.data as PciEntry | undefined;
    const deny = (message: string, code = VerticalControlErrorCode.AUTHENTICATION_FAILED) =>
      new DomainError(ErrorCode.UNAUTHORIZED, message, [{ code, credentialRef }]);
    if (!entry || entry.status === 'REVOKED') throw deny('Credential ref unknown or revoked');
    // HMAC_SIGNED is used by SignatureService for any bound ref verification.
    if (authProfile !== 'HMAC_SIGNED' && entry.authProfile !== authProfile) {
      throw deny('Credential auth profile mismatch');
    }
    const expiresAt = entry.expiresAt ? new Date(entry.expiresAt) : undefined;
    if (expiresAt && expiresAt.getTime() <= Date.now()) {
      throw deny('Credential expired', VerticalControlErrorCode.REQUEST_EXPIRED);
    }
    return {
      credentialRef,
      authProfile: entry.authProfile,
      material: {
        accessToken: entry.accessToken,
        hmacSecret: entry.hmacSecret,
        clientCertPem: entry.clientCertPem,
        clientKeyPem: entry.clientKeyPem,
        expiresAt,
      },
    };
  }

  async revoke(credentialRef: string, actorId: string): Promise<void> {
    const hit = await this.vault.read(this.path(credentialRef));
    if (!hit) return;
    const entry = hit.data as PciEntry;
    await this.vault.write(
      this.path(credentialRef),
      { authProfile: entry.authProfile, status: 'REVOKED', revokedBy: actorId, revokedAt: new Date().toISOString() },
      hit.version,
    );
  }
}
