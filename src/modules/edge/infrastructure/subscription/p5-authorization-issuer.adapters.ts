import { createPrivateKey, sign as cryptoSign, randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type {
  P5AuthorizationStatusPort,
  P5AuthorizationStatusQuery,
  P5AuthorizationStatusResult,
} from '../../domain/provisioning/p5-authorization-status.port.js';
import type { CanonicalProvisioningAuthorization } from '../../domain/provisioning/provisioning.types.js';
import type {
  IssuedAuthorizationRecord,
  IssuedAuthorizationRepositoryPort,
  ProvisioningAuthorizationSignerPort,
} from '../../domain/subscription/provisioning-authorization-issuer.js';
import type { VaultKvClient } from '../vault/vault-kv.client.js';

/** Vault path holding the P5 Ed25519 private key (PEM) per key id. */
export const P5_SIGNING_KEY_PREFIX = 'okapi-edge/p5/authorization-signing';

/**
 * Ed25519 signer whose private key is read from Vault for each signature and
 * never cached on disk. Unavailable (fail-closed) when Vault or the key is missing.
 */
export class VaultEd25519AuthorizationSigner implements ProvisioningAuthorizationSignerPort {
  readonly algorithm = 'EdDSA' as const;

  constructor(
    private readonly vault: VaultKvClient | null,
    readonly keyId: string,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.vault && this.keyId);
  }

  async sign(canonicalJson: string): Promise<string> {
    if (!this.vault) {
      throw new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, 'P5 signer requires Vault');
    }
    const hit = await this.vault.read(`${P5_SIGNING_KEY_PREFIX}/${this.keyId}`);
    const pem = hit?.data?.privateKeyPem;
    if (typeof pem !== 'string' || !pem.includes('PRIVATE KEY')) {
      throw new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, `P5 signing key ${this.keyId} not found in Vault`);
    }
    const key = createPrivateKey(pem);
    return cryptoSign(null, Buffer.from(canonicalJson, 'utf8'), key).toString('base64');
  }
}

type Row = {
  id: string;
  authorization_id: string;
  authorization_version: number;
  subscription_id: string;
  status: IssuedAuthorizationRecord['status'];
  decision: 'ALLOW' | 'DENY';
  expires_at: Date;
  revocation_version: number;
  revocation_reason_code: string | null;
  canonical_payload: CanonicalProvisioningAuthorization;
};

function toRecord(r: Row): IssuedAuthorizationRecord {
  return {
    id: r.id,
    authorizationId: r.authorization_id,
    authorizationVersion: r.authorization_version,
    subscriptionId: r.subscription_id,
    status: r.status,
    decision: r.decision,
    expiresAt: new Date(r.expires_at),
    revocationVersion: r.revocation_version,
    revocationReasonCode: r.revocation_reason_code,
    canonicalPayload: r.canonical_payload,
  };
}

export class PgIssuedAuthorizationRepository implements IssuedAuthorizationRepositoryPort {
  constructor(private readonly pool: () => Pool) {}

  async findByIdempotencyKey(key: string) {
    const r = await this.pool().query<Row>(
      'SELECT * FROM edge_p5_issued_provisioning_authorizations WHERE idempotency_key = $1',
      [key],
    );
    return r.rows[0] ? toRecord(r.rows[0]) : null;
  }

  async find(authorizationId: string, version: number) {
    const r = await this.pool().query<Row>(
      `SELECT * FROM edge_p5_issued_provisioning_authorizations
        WHERE authorization_id = $1 AND authorization_version = $2`,
      [authorizationId, version],
    );
    return r.rows[0] ? toRecord(r.rows[0]) : null;
  }

  async insert(input: { auth: CanonicalProvisioningAuthorization; issuedBy: string }) {
    const a = input.auth;
    const r = await this.pool().query<Row>(
      `INSERT INTO edge_p5_issued_provisioning_authorizations
        (id, authorization_id, authorization_version, operation, account_id, subscription_id, vertical_id,
         environment_slot, decision, status, issuer, key_id, signature_algorithm, payload_digest,
         canonical_payload, idempotency_key, correlation_id, issued_by, issued_at, expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'ACTIVE',$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
       ON CONFLICT (idempotency_key) DO UPDATE SET updated_at = edge_p5_issued_provisioning_authorizations.updated_at
       RETURNING *`,
      [
        randomUUID(), a.authorization_id, a.authorization_version, a.operation, a.account_id,
        a.subscription_id, a.vertical_id, a.environment_slot ?? 'PROD', a.decision, a.issuer, a.key_id,
        a.signature_algorithm, a.payload_digest, JSON.stringify(a), a.idempotency_key, a.correlation_id,
        input.issuedBy, a.issued_at, a.expires_at,
      ],
    );
    return toRecord(r.rows[0]);
  }

  async revoke(input: { authorizationId: string; reasonCode: string }) {
    const r = await this.pool().query<Row>(
      `UPDATE edge_p5_issued_provisioning_authorizations
          SET status = 'REVOKED', revocation_version = revocation_version + 1,
              revoked_at = NOW(), revocation_reason_code = $2, updated_at = NOW()
        WHERE authorization_id = $1 AND status <> 'REVOKED'
        RETURNING *`,
      [input.authorizationId, input.reasonCode],
    );
    return r.rows[0] ? toRecord(r.rows[0]) : null;
  }
}

/**
 * OQ-04 status check when P5 is co-located with P7 (same control plane).
 * Same fail-closed contract as the HTTP adapter: global deadline, any error or
 * missing record → UNAVAILABLE / UNKNOWN, never ACTIVE by default.
 */
export class InProcessP5AuthorizationStatusAdapter implements P5AuthorizationStatusPort {
  constructor(
    private readonly issued: IssuedAuthorizationRepositoryPort,
    private readonly timeoutMs = 2000,
  ) {}

  async verifyCurrentStatus(query: P5AuthorizationStatusQuery): Promise<P5AuthorizationStatusResult> {
    let timer: NodeJS.Timeout | undefined;
    const deadline = new Promise<P5AuthorizationStatusResult>((resolve) => {
      timer = setTimeout(
        () => resolve({ outcome: 'UNAVAILABLE', reasonCode: 'P5_STATUS_TIMEOUT', failureMessage: `P5 status deadline ${this.timeoutMs}ms exceeded` }),
        this.timeoutMs,
      );
    });
    const lookup = (async (): Promise<P5AuthorizationStatusResult> => {
      try {
        const rec = await this.issued.find(query.authorizationId, query.authorizationVersion);
        if (!rec) return { outcome: 'UNKNOWN', reasonCode: 'P5_AUTHORIZATION_NOT_FOUND' };
        if (rec.decision !== 'ALLOW') return { outcome: 'DENY', reasonCode: 'P5_DECISION_DENY' };
        if (rec.status === 'REVOKED' || rec.status === 'SUPERSEDED') {
          return { outcome: 'REVOKED', revocationVersion: rec.revocationVersion, reasonCode: rec.revocationReasonCode };
        }
        if (rec.status === 'EXPIRED' || rec.expiresAt.getTime() <= Date.now()) {
          return { outcome: 'EXPIRED', reasonCode: 'P5_AUTHORIZATION_EXPIRED' };
        }
        return { outcome: 'ACTIVE', revocationVersion: rec.revocationVersion };
      } catch (err) {
        return {
          outcome: 'UNAVAILABLE',
          reasonCode: 'P5_STATUS_STORE_UNAVAILABLE',
          failureMessage: err instanceof Error ? err.message : 'P5 status store unavailable',
        };
      }
    })();
    try {
      return await Promise.race([lookup, deadline]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}
