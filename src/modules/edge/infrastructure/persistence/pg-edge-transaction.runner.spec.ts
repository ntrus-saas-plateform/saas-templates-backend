import { describe, expect, it, vi } from 'vitest';
import { PgEdgeTransactionRunner } from './pg-edge-transaction.runner.js';

describe('PgEdgeTransactionRunner', () => {
  it('commits successful work and releases the client', async () => {
    const client = {
      query: vi.fn().mockResolvedValue({}),
      release: vi.fn(),
    };
    const runner = new PgEdgeTransactionRunner({
      getPool: () => ({ connect: vi.fn().mockResolvedValue(client) }),
    } as never);

    await expect(
      runner.inTransaction(async (transaction) => {
        expect(transaction).toBe(client);
        return 'done';
      }),
    ).resolves.toBe('done');

    expect(client.query).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(client.query).toHaveBeenNthCalledWith(2, 'COMMIT');
    expect(client.query).toHaveBeenCalledTimes(2);
    expect(client.release).toHaveBeenCalledOnce();
  });

  it('rolls back failed work and preserves the original error', async () => {
    const client = {
      query: vi.fn().mockResolvedValue({}),
      release: vi.fn(),
    };
    const runner = new PgEdgeTransactionRunner({
      getPool: () => ({ connect: vi.fn().mockResolvedValue(client) }),
    } as never);

    await expect(
      runner.inTransaction(async () => {
        throw new Error('write failed');
      }),
    ).rejects.toThrow('write failed');

    expect(client.query).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(client.query).toHaveBeenNthCalledWith(2, 'ROLLBACK');
    expect(client.release).toHaveBeenCalledOnce();
  });
});
