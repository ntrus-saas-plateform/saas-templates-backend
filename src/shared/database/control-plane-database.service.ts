import { Injectable, Inject, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
import { APP_CONFIG } from '../configuration/configuration.module.js';
import type { EnvironmentConfig } from '../configuration/environment.schema.js';
import { CircuitBreaker } from '../security/resilience.js';
import { getDatabaseUrl } from './database-url.js';

/**
 * Control-plane PostgreSQL pool — isolated from TenantDatabaseManager to avoid
 * a circular dependency with PgTenantRegistry (registry reads control plane only).
 */
@Injectable()
export class ControlPlaneDatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;
  private readonly breaker: CircuitBreaker;

  constructor(@Inject(APP_CONFIG) private readonly config: EnvironmentConfig) {
    this.breaker = new CircuitBreaker(
      this.config.CIRCUIT_BREAKER_THRESHOLD,
      this.config.CIRCUIT_BREAKER_RESET_MS,
    );
    this.pool = new Pool(this.buildConfig());
  }

  getPool(): Pool {
    return this.pool;
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.breaker.execute(async () => {
        await this.pool.query('SELECT 1');
      });
      return true;
    } catch {
      return false;
    }
  }

  private buildConfig(): ConstructorParameters<typeof Pool>[0] {
    const connectionString = getDatabaseUrl(this.config);
    return {
      connectionString,
      max: this.config.DB_POOL_MAX,
      idleTimeoutMillis: this.config.DB_POOL_IDLE_TIMEOUT_MS,
      connectionTimeoutMillis: this.config.DB_POOL_CONNECTION_TIMEOUT_MS,
      statement_timeout: this.config.DB_STATEMENT_TIMEOUT_MS,
    };
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
