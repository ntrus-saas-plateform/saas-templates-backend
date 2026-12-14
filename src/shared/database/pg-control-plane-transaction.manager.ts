import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { TenantDatabaseManager } from './tenant-database.manager.js';
import { trackWrites, untrackWrites } from './deferred-writes.js';
import type { ControlPlaneTransactionManagerPort } from '../../core/domain/ports/control-plane-transaction-manager.port.js';

@Injectable()
export class PgControlPlaneTransactionManager implements ControlPlaneTransactionManagerPort {
  constructor(private readonly dbManager: TenantDatabaseManager) {}

  async runInTransaction<T>(fn: (client: unknown) => Promise<T>): Promise<T> {
    const client = await this.dbManager.getControlPlanePool().connect();
    const writes = trackWrites(client);
    try {
      // Not awaited on purpose: the connection keeps the order, so BEGIN travels with the first statement.
      const begun = client.query('BEGIN');
      begun.catch(() => undefined);
      const result = await fn(client);
      // COMMIT of a transaction with a failed statement is a rollback: the failed write rejects here.
      await Promise.all([begun, ...writes, client.query('COMMIT')]);
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      const failed = (await Promise.allSettled(writes)).find((w) => w.status === 'rejected');
      throw failed?.reason ?? error;
    } finally {
      untrackWrites(client);
      client.release();
    }
  }
}

export { type PoolClient };
