import type { Pool } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { RevalidatedQuery } from './revalidated-query.js';

/** Answers like the wrapped query: the body travels only when the digest sent is not current. */
function database(initial: unknown[]) {
  const state = { rows: initial };
  const query = vi.fn(async (_sql: string, params: unknown[]) => {
    const body = JSON.stringify(state.rows);
    const digest = `digest:${body}`;
    return { rows: [{ digest, body: params.at(-1) === digest ? null : body }] };
  });
  return { state, query, pool: { query } as unknown as Pool };
}

describe('RevalidatedQuery', () => {
  it('asks the database every time and reuses the rows it already holds', async () => {
    const db = database([{ code: 'a' }]);
    const reads = new RevalidatedQuery();

    expect(await reads.rows(db.pool, 'SELECT 1', ['x'])).toEqual([{ code: 'a' }]);
    expect(await reads.rows(db.pool, 'SELECT 1', ['x'])).toEqual([{ code: 'a' }]);

    expect(db.query).toHaveBeenCalledTimes(2);
    expect((await db.query.mock.results[1].value).rows[0].body).toBeNull();
  });

  it('shows a change on the very next read', async () => {
    const db = database([{ code: 'a' }, { code: 'b' }]);
    const reads = new RevalidatedQuery();
    await reads.rows(db.pool, 'SELECT 1', []);

    db.state.rows = [];

    expect(await reads.rows(db.pool, 'SELECT 1', [])).toEqual([]);
  });

  it('never mixes the results of different parameters', async () => {
    const reads = new RevalidatedQuery();
    const first = database([{ owner: 1 }]);
    const second = database([{ owner: 2 }]);

    await reads.rows(first.pool, 'SELECT 1', ['admin-1']);
    expect(await reads.rows(second.pool, 'SELECT 1', ['admin-2'])).toEqual([{ owner: 2 }]);
    expect(second.query.mock.calls[0][1]).toEqual(['admin-2', '']);
  });

  it('gives each caller its own copy', async () => {
    const db = database([{ code: 'a' }]);
    const reads = new RevalidatedQuery();
    const [row] = await reads.rows<{ code: string }>(db.pool, 'SELECT 1', []);
    row.code = 'changed';

    expect(await reads.rows(db.pool, 'SELECT 1', [])).toEqual([{ code: 'a' }]);
  });
});
