import { Injectable, Inject, Logger, OnModuleDestroy, Optional } from '@nestjs/common';
import { Pool, type PoolClient } from 'pg';
import { APP_CONFIG } from '../configuration/configuration.module.js';
import type { EnvironmentConfig } from '../configuration/environment.schema.js';
import { TENANT_REGISTRY_PORT } from '../../modules/identity/domain/ports/tenant-registry.port.js';
import type { TenantRegistryPort } from '../../modules/identity/domain/ports/tenant-registry.port.js';
import { CircuitBreaker } from '../security/resilience.js';
import { MetricsService } from '../observability/metrics.service.js';
import { TracingService } from '../observability/tracing.service.js';
import { DomainError, ErrorCode } from '../../core/domain/errors/domain-error.js';
import { ControlPlaneDatabaseService } from './control-plane-database.service.js';
import { getDatabaseUrl, SINGLE_TENANT_DATA_SCHEMA } from './database-url.js';

@Injectable()
export class TenantDatabaseManager implements OnModuleDestroy {
  private readonly pool: Pool;
  private readonly breaker: CircuitBreaker;
  private readonly validatedTenantIds = new Set<string>();

  constructor(
    @Inject(APP_CONFIG) private readonly config: EnvironmentConfig,
    @Inject(TENANT_REGISTRY_PORT) private readonly tenantRegistry: TenantRegistryPort,
    private readonly controlPlaneDatabase: ControlPlaneDatabaseService,
    @Optional() private readonly metrics?: MetricsService,
    @Optional() private readonly tracing?: TracingService,
  ) {
    this.breaker = new CircuitBreaker(
      this.config.CIRCUIT_BREAKER_THRESHOLD,
      this.config.CIRCUIT_BREAKER_RESET_MS,
    );
    this.pool = new Pool({
      connectionString: getDatabaseUrl(this.config),
      options: `-c search_path=${SINGLE_TENANT_DATA_SCHEMA},public`,
      max: this.config.DB_POOL_MAX,
      idleTimeoutMillis: this.config.DB_POOL_IDLE_TIMEOUT_MS,
      connectionTimeoutMillis: this.config.DB_POOL_CONNECTION_TIMEOUT_MS,
      statement_timeout: this.config.DB_STATEMENT_TIMEOUT_MS,
    });
    // pg drops idle connections (network, server restart): without a listener it kills the process.
    this.pool.on('error', (error) =>
      new Logger(TenantDatabaseManager.name).warn(`idle connection lost: ${error.message}`),
    );
    // The pool only listens while a connection is idle. A connection lost while lent out
    // (Neon closing it mid-transaction) must fail its query, not the process.
    this.pool.on('connect', (client) =>
      client.on('error', (error) =>
        new Logger(TenantDatabaseManager.name).warn(`connection lost while in use: ${error.message}`),
      ),
    );
  }

  getControlPlanePool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  async getPool(tenantId: string): Promise<Pool> {
    const resolve = async () => {
      if (!this.validatedTenantIds.has(tenantId)) {
        const tenant = await this.tenantRegistry.findById(tenantId);
        if (!tenant) {
          throw new DomainError(ErrorCode.TENANT_NOT_FOUND, `Tenant not found: ${tenantId}`);
        }
        this.validatedTenantIds.add(tenantId);
      }

      return this.breaker.execute(async () => {
        await this.pool.query('SELECT 1');
        this.metrics?.databasePoolUsage.inc({ tenant_id: tenantId });
        return this.pool;
      });
    };
    if (this.tracing) {
      return this.tracing.runInSpan('db.getPool', () => resolve());
    }
    return resolve();
  }

  async getClient(tenantId: string): Promise<PoolClient> {
    const pool = await this.getPool(tenantId);
    return pool.connect();
  }

  async evictPool(tenantId: string): Promise<void> {
    this.validatedTenantIds.delete(tenantId);
  }

  async healthCheck(): Promise<{ controlPlane: boolean; tenantPools: number }> {
    const controlPlane = await this.controlPlaneDatabase.healthCheck();
    try {
      await this.pool.query('SELECT 1');
      return { controlPlane, tenantPools: 1 };
    } catch {
      return { controlPlane, tenantPools: 0 };
    }
  }

  getCircuitBreakerState(tenantId: string): string {
    return this.validatedTenantIds.has(tenantId) ? this.breaker.getState() : 'unknown';
  }

  async onModuleDestroy(): Promise<void> {
    this.validatedTenantIds.clear();
    await this.pool.end();
  }
}
