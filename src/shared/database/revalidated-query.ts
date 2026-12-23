import { createHash } from 'node:crypto';
import type { Pool } from 'pg';

const MAX_ENTRIES = 500;

/**
 * Reads whose result rarely changes but must never be stale (permissions, verticals).
 *
 * PostgreSQL runs the query every time and compares the digest of its result with the one
 * this process already holds: rows travel again only when they differ. This is not a
 * time-based cache — a revoked permission or a renamed vertical shows on the next read.
 *
 * Rows come back through JSON: dates are ISO strings, and every call gets its own copy.
 */
export class RevalidatedQuery {
  private readonly known = new Map<string, { digest: string; body: string }>();

  async rows<T>(pool: Pool, sql: string, params: readonly unknown[]): Promise<T[]> {
    const key = createHash('sha256').update(JSON.stringify([sql, params])).digest('base64');
    const held = this.known.get(key);
    const result = await pool.query<{ digest: string; body: string | null }>(
      `WITH source AS MATERIALIZED (${sql}),
            packed AS (SELECT COALESCE(json_agg(source), '[]'::json)::text AS body FROM source),
            signed AS (SELECT body, encode(sha256(convert_to(body, 'UTF8')), 'hex') AS digest FROM packed)
       SELECT digest,
              CASE WHEN digest = $${params.length + 1}::text THEN NULL ELSE body END AS body
       FROM signed`,
      [...params, held?.digest ?? ''],
    );
    const { digest, body: fresh } = result.rows[0];
    // `held` is the entry sent with the query, even if another call replaced it meanwhile.
    const body = fresh ?? held!.body;
    this.known.delete(key);
    this.known.set(key, { digest, body });
    if (this.known.size > MAX_ENTRIES) this.known.delete(this.known.keys().next().value!);
    return JSON.parse(body) as T[];
  }
}
