import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type { EdgeTransactionRunnerPort } from '../../domain/ports/transaction-runner.port.js';

@Injectable()
export class PgEdgeTransactionRunner implements EdgeTransactionRunnerPort {
  constructor(
    private readonly controlPlaneDatabase: ControlPlaneDatabaseService,
  ) {}

  async inTransaction<T>(
    operation: (transaction: unknown) => Promise<T>,
  ): Promise<T> {
    const client: PoolClient = await this.controlPlaneDatabase
      .getPool()
      .connect();
    let transactionStarted = false;

    try {
      await client.query('BEGIN');
      transactionStarted = true;
      const result = await operation(client);
      await client.query('COMMIT');
      transactionStarted = false;
      return result;
    } catch (error) {
      if (transactionStarted) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackError) {
          throw new AggregateError(
            [error, rollbackError],
            'Edge transaction failed and rollback could not be completed',
          );
        }
      }
      throw error;
    } finally {
      client.release();
    }
  }
}
