import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type {
  TenantDomain,
  TenantDomainPatch,
  TenantDomainRepositoryPort,
} from '../../domain/tenant-domain/tenant-domain.js';

type Row = Record<string, unknown>;
type NewDomain = Parameters<TenantDomainRepositoryPort['createCustom']>[0];
const date = (v: unknown) => (v ? new Date(v as string) : null);

function toDomain(r: Row): TenantDomain {
  return {
    id: String(r.id),
    verticalTenantId: String(r.vertical_tenant_id),
    verticalId: String(r.vertical_id),
    hostname: String(r.hostname),
    kind: r.kind as TenantDomain['kind'],
    status: r.status as TenantDomain['status'],
    isPrimary: r.is_primary === true,
    providerHostnameId: (r.provider_hostname_id as string) ?? null,
    providerHostnameStatus: (r.provider_hostname_status as string) ?? null,
    providerTlsStatus: (r.provider_tls_status as string) ?? null,
    dnsStatus: r.dns_status as TenantDomain['dnsStatus'],
    dnsRecords: (r.dns_records as TenantDomain['dnsRecords']) ?? [],
    lastError: (r.last_error as string) ?? null,
    lastCheckedAt: date(r.last_checked_at),
    activatedAt: date(r.activated_at),
    createdBy: String(r.created_by),
    createdAt: date(r.created_at)!,
    updatedAt: date(r.updated_at)!,
    version: Number(r.version),
  };
}

const COLUMNS: Record<keyof TenantDomainPatch, string> = {
  status: 'status',
  isPrimary: 'is_primary',
  providerHostnameId: 'provider_hostname_id',
  providerHostnameStatus: 'provider_hostname_status',
  providerTlsStatus: 'provider_tls_status',
  dnsStatus: 'dns_status',
  dnsRecords: 'dns_records',
  lastError: 'last_error',
  activatedAt: 'activated_at',
};

export class PgTenantDomainRepository implements TenantDomainRepositoryPort {
  constructor(private readonly pool: () => Pool) {}

  async reserveSubdomain(input: NewDomain) {
    // One statement: a replayed run gets the subdomain it already has.
    const r = await this.pool().query(
      `WITH mine AS (
         SELECT * FROM edge_p7_tenant_domains WHERE vertical_tenant_id = $2 AND kind = 'SUBDOMAIN'
       ), created AS (
         INSERT INTO edge_p7_tenant_domains (id, vertical_tenant_id, vertical_id, hostname, kind, status, is_primary, created_by)
         SELECT $1::uuid, $2::uuid, $3::uuid, $4, 'SUBDOMAIN', 'RESERVED', TRUE, $5
          WHERE NOT EXISTS (SELECT 1 FROM mine)
         ON CONFLICT DO NOTHING RETURNING *
       )
       SELECT * FROM mine UNION ALL SELECT * FROM created`,
      [randomUUID(), input.verticalTenantId, input.verticalId, input.hostname, input.actorId],
    );
    return r.rows[0] ? toDomain(r.rows[0]) : null;
  }

  async createCustom(input: NewDomain) {
    const r = await this.pool().query(
      `INSERT INTO edge_p7_tenant_domains (id, vertical_tenant_id, vertical_id, hostname, kind, status, created_by, last_checked_at)
       VALUES ($1, $2, $3, $4, 'CUSTOM', 'PENDING', $5, NOW()) ON CONFLICT DO NOTHING RETURNING *`,
      [randomUUID(), input.verticalTenantId, input.verticalId, input.hostname, input.actorId],
    );
    return r.rows[0] ? toDomain(r.rows[0]) : null;
  }

  async get(id: string) {
    const r = await this.pool().query(`SELECT * FROM edge_p7_tenant_domains WHERE id = $1`, [id]);
    return r.rows[0] ? toDomain(r.rows[0]) : null;
  }

  async listByTenant(verticalTenantId: string) {
    const r = await this.pool().query(
      `SELECT * FROM edge_p7_tenant_domains WHERE vertical_tenant_id = $1 AND status <> 'REMOVED'
        ORDER BY kind DESC, created_at`,
      [verticalTenantId],
    );
    return r.rows.map(toDomain);
  }

  async list(filter: { q?: string; limit: number; offset: number }) {
    const r = await this.pool().query(
      `SELECT *, count(*) OVER () AS total FROM edge_p7_tenant_domains
        WHERE status <> 'REMOVED'
          AND ($1::text IS NULL OR position($1 IN hostname) > 0 OR vertical_tenant_id::text = $1)
        ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
      [filter.q?.trim().toLowerCase() || null, filter.limit, filter.offset],
    );
    return { items: r.rows.map(toDomain), total: Number(r.rows[0]?.total ?? 0) };
  }

  async update(domain: TenantDomain, patch: TenantDomainPatch) {
    const keys = (Object.keys(patch) as Array<keyof TenantDomainPatch>).filter(
      (k) => patch[k] !== undefined,
    );
    const sets = keys.map((k, i) => `${COLUMNS[k]} = $${i + 3}`);
    if (patch.status === 'REMOVED') sets.push('removed_at = NOW()');
    const r = await this.pool().query(
      `UPDATE edge_p7_tenant_domains
          SET ${[...sets, 'last_checked_at = NOW()', 'updated_at = NOW()', 'version = version + 1'].join(', ')}
        WHERE id = $1 AND version = $2 RETURNING *`,
      [
        domain.id,
        domain.version,
        ...keys.map((k) => (k === 'dnsRecords' ? JSON.stringify(patch[k]) : patch[k])),
      ],
    );
    if (!r.rows[0]) {
      throw new DomainError(ErrorCode.CONFLICT, 'Domain was modified concurrently', [
        { code: 'DOMAIN_CONFLICT' },
      ]);
    }
    return toDomain(r.rows[0]);
  }

  async setPrimary(domain: TenantDomain) {
    const client = await this.pool().connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE edge_p7_tenant_domains SET is_primary = FALSE, updated_at = NOW(), version = version + 1
          WHERE vertical_tenant_id = $1 AND is_primary AND id <> $2`,
        [domain.verticalTenantId, domain.id],
      );
      const r = await client.query(
        `UPDATE edge_p7_tenant_domains SET is_primary = TRUE, updated_at = NOW(), version = version + 1
          WHERE id = $1 AND status IN ('ACTIVE','RESERVED') RETURNING *`,
        [domain.id],
      );
      if (!r.rows[0]) {
        throw new DomainError(ErrorCode.CONFLICT, 'Only an active domain can be primary', [
          { code: 'DOMAIN_NOT_ACTIVE' },
        ]);
      }
      await client.query('COMMIT');
      return toDomain(r.rows[0]);
    } catch (e) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw e;
    } finally {
      client.release();
    }
  }

  async claimDue(limit: number) {
    const r = await this.pool().query(
      `UPDATE edge_p7_tenant_domains SET last_checked_at = NOW(), version = version + 1
        WHERE id IN (
          SELECT id FROM edge_p7_tenant_domains
           WHERE (kind = 'CUSTOM' AND status IN ('PENDING','REMOVING')
                  AND (last_checked_at IS NULL OR last_checked_at < NOW() - INTERVAL '50 seconds'))
              OR (status = 'ACTIVE' AND (last_checked_at IS NULL OR last_checked_at < NOW() - INTERVAL '1 hour'))
           ORDER BY last_checked_at NULLS FIRST LIMIT $1 FOR UPDATE SKIP LOCKED)
        RETURNING *`,
      [limit],
    );
    return r.rows.map(toDomain);
  }

  async markDeprovisionedForRemoval() {
    const r = await this.pool().query(
      `UPDATE edge_p7_tenant_domains d
          SET status = 'REMOVING', last_checked_at = NULL, updated_at = NOW(), version = version + 1
        WHERE d.kind = 'CUSTOM' AND d.status IN ('PENDING','ACTIVE')
          AND (SELECT bool_and(l.lifecycle_status IN ('DEPROVISIONED','DATA_PURGED'))
                 FROM edge_p7_tenant_lifecycle_records l
                WHERE l.tenant_id = d.vertical_tenant_id AND l.vertical_id = d.vertical_id)`,
    );
    return r.rowCount ?? 0;
  }

  async tenantContext(verticalTenantId: string) {
    const pool = this.pool();
    const [run, orgs] = await Promise.all([
      pool.query(
        `SELECT run.vertical_id, run.status, sub.metadata, acc.trade_name, acc.legal_name,
                EXISTS (SELECT 1 FROM edge_p7_tenant_lifecycle_records l
                         WHERE l.tenant_id = run.vertical_tenant_id AND l.lifecycle_status = 'ACTIVE') AS active,
                -- The plan ceiling frozen when the subscription requested provisioning (P5 projection).
                (SELECT p.payload->'entitlements'->'quotas'->>'max_custom_domains'
                   FROM edge_subscription_provisioning_requests p
                  WHERE p.subscription_id = run.subscription_id AND p.payload ? 'authorization'
                  ORDER BY p.created_at DESC LIMIT 1) AS max
           FROM edge_p7_tenant_provisioning_runs run
           LEFT JOIN edge_subscriptions sub ON sub.id = run.subscription_id
           LEFT JOIN edge_sales_commercial_accounts acc ON acc.id = run.account_id
          WHERE run.vertical_tenant_id = $1 ORDER BY run.created_at DESC LIMIT 1`,
        [verticalTenantId],
      ),
      pool.query(
        `SELECT id, org_name, org_alias, is_primary, status FROM edge_p7_keycloak_organizations
          WHERE tenant_id = $1 ORDER BY is_primary DESC, org_name`,
        [verticalTenantId],
      ),
    ]);
    const row = run.rows[0];
    if (!row) return null;
    const meta = (row.metadata ?? {}) as Row;
    const max = row.max == null ? null : Number(row.max);
    return {
      verticalId: String(row.vertical_id),
      provisioned: row.status === 'SUCCEEDED' && row.active === true,
      displayName: String(row.trade_name ?? row.legal_name ?? meta.organizationName ?? ''),
      requestedSubdomain: typeof meta.subdomain === 'string' ? meta.subdomain : null,
      // An unreadable quota grants nothing.
      maxCustomDomains: max === null ? null : Number.isInteger(max) && max >= 0 ? max : 0,
      organizations: orgs.rows.map((o) => ({
        id: String(o.id),
        name: String(o.org_name),
        alias: String(o.org_alias),
        isPrimary: o.is_primary === true,
        status: String(o.status),
      })),
    };
  }
}
