import {
  Injectable,
  Inject,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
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
export class ControlPlaneDatabaseService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly pool: Pool;
  private readonly breaker: CircuitBreaker;

  constructor(@Inject(APP_CONFIG) private readonly config: EnvironmentConfig) {
    this.breaker = new CircuitBreaker(
      this.config.CIRCUIT_BREAKER_THRESHOLD,
      this.config.CIRCUIT_BREAKER_RESET_MS,
    );
    this.pool = new Pool(this.buildConfig());
    // pg drops idle connections (network, server restart): without a listener it kills the process.
    this.pool.on('error', (error) =>
      new Logger(ControlPlaneDatabaseService.name).warn(`idle connection lost: ${error.message}`),
    );
    // The pool only listens while a connection is idle. A connection lost while lent out
    // (Neon closing it mid-transaction) must fail its query, not the process.
    this.pool.on('connect', (client) =>
      client.on('error', (error) =>
        new Logger(ControlPlaneDatabaseService.name).warn(`connection lost while in use: ${error.message}`),
      ),
    );
  }

  /** Opens the minimum connections now: the first burst of work does not wait for TLS handshakes. */
  onApplicationBootstrap(): void {
    if (this.config.NODE_ENV === 'test') return;
    const { min = 0 } = this.pool.options;
    void Promise.allSettled(Array.from({ length: min }, () => this.pool.connect())).then(
      (opened) => {
        for (const c of opened) if (c.status === 'fulfilled') c.value.release();
      },
    );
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
      // Statements issued together on one connection share a single network round trip.
      pipeline: true,
      max: this.config.DB_POOL_MAX,
      // Opening a connection costs several round trips (TCP, TLS, auth): keep some ready.
      min: Math.min(this.config.DB_POOL_MIN, this.config.DB_POOL_MAX),
      idleTimeoutMillis: this.config.DB_POOL_IDLE_TIMEOUT_MS,
      connectionTimeoutMillis: this.config.DB_POOL_CONNECTION_TIMEOUT_MS,
      statement_timeout: this.config.DB_STATEMENT_TIMEOUT_MS,
    };
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
