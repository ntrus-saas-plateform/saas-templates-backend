import { Injectable, Inject } from '@nestjs/common';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  TenantDatabaseMigratorPort,
  TenantDatabaseProvisionerPort,
  TenantProvisioningRequest,
  TenantProvisioningResult,
  TenantDatabaseHealthCheckerPort,
  TenantDeprovisionOptions,
} from '../../core/domain/ports/tenant-provisioning.port.js';
import { TENANT_REGISTRY_PORT } from '../../modules/identity/domain/ports/tenant-registry.port.js';
import type { TenantRegistryPort } from '../../modules/identity/domain/ports/tenant-registry.port.js';
import { TENANT_DATABASE_MIGRATOR_PORT } from '../../core/domain/ports/tenant-provisioning.port.js';
import { TenantDatabaseManager } from '../database/tenant-database.manager.js';
import { getDatabaseLocation, getDatabaseUrl, SINGLE_TENANT_DATA_SCHEMA } from './database-url.js';
import { APP_CONFIG } from '../configuration/configuration.module.js';
import type { EnvironmentConfig } from '../configuration/environment.schema.js';
import { DomainError, ErrorCode } from '../../core/domain/errors/domain-error.js';
import { TenantProvisioningStep, TenantStatus } from '../../modules/identity/domain/tenant/tenant.entity.js';
import { TENANT_DATABASE_URL_CREDENTIALS_REF } from './database.constants.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

@Injectable()
export class PgTenantDatabaseProvisioner implements TenantDatabaseProvisionerPort {
  constructor(
    private readonly dbManager: TenantDatabaseManager,
    @Inject(TENANT_DATABASE_MIGRATOR_PORT) private readonly migrator: TenantDatabaseMigratorPort,
    @Inject(APP_CONFIG) private readonly config: EnvironmentConfig,
  ) {}

  async registerTenant(
    request: TenantProvisioningRequest,
  ): Promise<{ tenantId: string; created: boolean }> {
    const pool = this.dbManager.getControlPlanePool();
    const client = await pool.connect();
    const location = getDatabaseLocation(getDatabaseUrl(this.config));
    try {
      await client.query('BEGIN');
      await client.query(`SELECT pg_advisory_xact_lock(hashtext('single-tenant-provisioning'))`);

      if (request.provisionIdempotencyKey) {
        const existing = await client.query<{ id: string }>(
          `SELECT id FROM tenants WHERE provision_idempotency_key = $1`,
          [request.provisionIdempotencyKey],
        );
        if (existing.rows[0]) {
          await client.query('COMMIT');
          return { tenantId: existing.rows[0].id, created: false };
        }
      }

      const activeTenant = await client.query<{ id: string; slug: string }>(
        `SELECT id, slug FROM tenants WHERE status <> 'DELETED' LIMIT 1`,
      );
      if (activeTenant.rows[0]) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          `This deployment supports one tenant; '${activeTenant.rows[0].slug}' already exists`,
        );
      }

      const tenantSchema = await client.query<{ exists: boolean }>(
        `SELECT EXISTS (
           SELECT 1 FROM pg_namespace WHERE nspname = $1
         ) AS exists`,
        [SINGLE_TENANT_DATA_SCHEMA],
      );
      if (tenantSchema.rows[0]?.exists) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Retained tenant_data exists; hard-deprovision the previous tenant before replacing it',
        );
      }

      const values = [
        request.slug,
        location.host,
        location.port,
        location.database,
        location.user,
        TENANT_DATABASE_URL_CREDENTIALS_REF,
        request.region,
        request.environment,
        TenantProvisioningStep.REQUESTED,
        request.provisionIdempotencyKey ?? null,
      ];
      const insert = request.tenantId
        ? await client.query<{ id: string }>(
            `INSERT INTO tenants (id, slug, status, database_host, database_port, database_name,
                database_username, database_credentials_ref, region, environment,
                provisioning_step, provision_idempotency_key)
             VALUES ($11, $1, 'PROVISIONING', $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING id`,
            [...values, request.tenantId],
          )
        : await client.query<{ id: string }>(
            `INSERT INTO tenants (slug, status, database_host, database_port, database_name,
                database_username, database_credentials_ref, region, environment,
                provisioning_step, provision_idempotency_key)
             VALUES ($1, 'PROVISIONING', $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING id`,
            values,
          );
      await client.query('COMMIT');
      return { tenantId: insert.rows[0].id, created: true };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async createDatabaseInfrastructure(
    tenantId: string,
  ): Promise<{ databaseName: string; databaseUsername: string }> {
    const pool = this.dbManager.getControlPlanePool();
    const location = getDatabaseLocation(getDatabaseUrl(this.config));
    const tenant = await pool.query<{ id: string }>(
      'SELECT id FROM tenants WHERE id = $1',
      [tenantId],
    );
    if (!tenant.rows[0]) {
      throw new DomainError(ErrorCode.TENANT_NOT_FOUND, `Tenant not found: ${tenantId}`);
    }

    await pool.query(`CREATE SCHEMA IF NOT EXISTS ${SINGLE_TENANT_DATA_SCHEMA}`);

    await pool.query(
      `UPDATE tenants
       SET database_host = $2,
           database_port = $3,
           database_name = $4,
           database_username = $5,
           database_credentials_ref = $7,
           provisioning_step = $6,
           updated_at = NOW()
       WHERE id = $1`,
      [
        tenantId,
        location.host,
        location.port,
        location.database,
        location.user,
        TenantProvisioningStep.DB_CREATED,
        TENANT_DATABASE_URL_CREDENTIALS_REF,
      ],
    );

    return { databaseName: location.database, databaseUsername: location.user };
  }

  async migrateAndGrant(tenantId: string): Promise<void> {
    const pool = this.dbManager.getControlPlanePool();
    const tenant = await pool.query('SELECT id FROM tenants WHERE id = $1', [tenantId]);
    if (!tenant.rows[0]) {
      throw new DomainError(ErrorCode.TENANT_NOT_FOUND, `Tenant not found: ${tenantId}`);
    }
    await this.migrator.migrate(tenantId);
    await this.dbManager.evictPool(tenantId);

    await pool.query(
      `UPDATE tenants SET provisioning_step = $2, updated_at = NOW() WHERE id = $1`,
      [tenantId, TenantProvisioningStep.MIGRATED],
    );
  }

  async provision(request: TenantProvisioningRequest): Promise<TenantProvisioningResult> {
    const { tenantId } = await this.registerTenant(request);
    const { databaseName, databaseUsername } = await this.createDatabaseInfrastructure(tenantId);
    await this.migrateAndGrant(tenantId);

    const pool = this.dbManager.getControlPlanePool();
    await pool.query(
      `UPDATE tenants SET status = $2, provisioning_step = $3, updated_at = NOW() WHERE id = $1`,
      [tenantId, TenantStatus.ACTIVE, TenantProvisioningStep.READY],
    );

    return {
      tenantId,
      databaseName,
      databaseUsername,
      status: 'ACTIVE',
    };
  }

  async deprovision(tenantId: string, options?: TenantDeprovisionOptions): Promise<void> {
    const pool = this.dbManager.getControlPlanePool();
    const hard = options?.hard === true;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`SELECT pg_advisory_xact_lock(hashtext('single-tenant-provisioning'))`);

      const tenant = await client.query('SELECT id FROM tenants WHERE id = $1', [tenantId]);
      if (!tenant.rows[0]) {
        throw new DomainError(ErrorCode.TENANT_NOT_FOUND, `Tenant not found: ${tenantId}`);
      }

      if (hard) {
        const otherTenant = await client.query(
          `SELECT id FROM tenants WHERE id <> $1 AND status <> 'DELETED' LIMIT 1`,
          [tenantId],
        );
        if (otherTenant.rows[0]) {
          throw new DomainError(
            ErrorCode.CONFLICT,
            'Cannot hard-deprovision shared tenant_data while another tenant is active',
          );
        }
      }

      await client.query(
        `UPDATE tenants SET status = 'DEACTIVATING', updated_at = NOW() WHERE id = $1`,
        [tenantId],
      );
      await this.dbManager.evictPool(tenantId);

      if (hard) {
        await client.query(`DROP SCHEMA IF EXISTS ${SINGLE_TENANT_DATA_SCHEMA} CASCADE`);
      }

      await client.query(
        `UPDATE tenants
         SET status = 'DELETED',
             database_credentials_ref = $2,
             updated_at = NOW()
         WHERE id = $1`,
        [tenantId, TENANT_DATABASE_URL_CREDENTIALS_REF],
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

@Injectable()
export class PgTenantDatabaseMigrator implements TenantDatabaseMigratorPort {
  constructor(
    private readonly dbManager: TenantDatabaseManager,
    @Inject(TENANT_REGISTRY_PORT) private readonly tenantRegistry: TenantRegistryPort,
  ) {}

  async migrate(tenantId: string): Promise<void> {
    const tenant = await this.tenantRegistry.findById(tenantId);
    if (!tenant) throw new Error(`Tenant not found: ${tenantId}`);

    // During PROVISIONING, registry may exclude or still find the row — use manager which loads by id.
    // Tenant registry filters DELETED only; PROVISIONING is findable.
    const pool = await this.dbManager.getPool(tenantId);
    const migrationsDir = join(__dirname, '..', '..', '..', 'migrations', 'tenant');
    const files = readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`CREATE SCHEMA IF NOT EXISTS ${SINGLE_TENANT_DATA_SCHEMA}`);
      await client.query(`SET LOCAL search_path TO ${SINGLE_TENANT_DATA_SCHEMA}, public`);
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version VARCHAR(255) PRIMARY KEY,
          applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      for (const file of files) {
        const version = file.replace('.sql', '');
        const applied = await client.query(
          'SELECT 1 FROM schema_migrations WHERE version = $1',
          [version],
        );
        if (applied.rowCount) continue;

        const sql = readFileSync(join(migrationsDir, file), 'utf-8');
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING',
          [version],
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async migrateAll(): Promise<void> {
    const pool = this.dbManager.getControlPlanePool();
    const lockOwner = process.env.HOSTNAME ?? 'platform-core';
    const lock = await pool.query(
      `UPDATE migration_lock
       SET locked_at = NOW(), locked_by = $1
       WHERE id = 1
         AND (locked_at IS NULL OR locked_at < NOW() - INTERVAL '10 minutes')
       RETURNING id`,
      [lockOwner],
    );
    if (!lock.rows[0]) return;

    try {
      const result = await pool.query<{ id: string }>(
        `SELECT id FROM tenants WHERE status IN ('ACTIVE', 'READ_ONLY')`,
      );
      for (const row of result.rows) {
        await this.migrate(row.id);
      }
    } finally {
      await pool.query(
        `UPDATE migration_lock SET locked_at = NULL, locked_by = NULL WHERE id = 1 AND locked_by = $1`,
        [lockOwner],
      );
    }
  }
}

@Injectable()
export class PgTenantDatabaseHealthChecker implements TenantDatabaseHealthCheckerPort {
  constructor(private readonly dbManager: TenantDatabaseManager) {}

  async check(tenantId: string): Promise<{ healthy: boolean; latencyMs: number }> {
    const start = Date.now();
    try {
      const pool = await this.dbManager.getPool(tenantId);
      await pool.query('SELECT 1');
      return { healthy: true, latencyMs: Date.now() - start };
    } catch {
      return { healthy: false, latencyMs: Date.now() - start };
    }
  }
}
