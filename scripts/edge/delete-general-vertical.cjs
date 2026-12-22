/**
 * Delete the archived GENERAL vertical (code GENERAL_LEGACY after the activity
 * rebuild) and its archived product workspace, including published versions.
 *
 *   node scripts/edge/delete-general-vertical.cjs            # dry run (ROLLBACK)
 *   node scripts/edge/delete-general-vertical.cjs --commit   # apply
 *
 * Published workspace versions are protected by the immutability trigger; it is
 * disabled inside this transaction only and re-enabled before COMMIT, so the
 * protection is never off for anything else. Audit events are never touched.
 */
const fs = require('fs');
const path = require('path');
for (const l of fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8').split(/\r?\n/)) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
}
const pg = require(require.resolve('pg', { paths: [process.cwd()] }));

const COMMIT = process.argv.includes('--commit');
const TRIGGER = 'trg_edge_product_workspace_version_immutable';
const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
const q = async (sql, params) => (await c.query(sql, params)).rows;
const deleted = {};
let FK = [];

async function purge(table, col, vals, depth = 0) {
  vals = [...new Set(vals.filter((v) => v != null).map(String))];
  if (!vals.length) return;
  if (depth > 15) throw new Error(`purge too deep at ${table}`);
  for (const fk of FK.filter((f) => f.parent === table && f.delete_rule !== 'SET NULL')) {
    if (fk.child === table) continue;
    const keys = (await q(`SELECT DISTINCT ${fk.pcol}::text AS k FROM ${table} WHERE ${col}::text = ANY($1::text[])`, [vals])).map((r) => r.k);
    await purge(fk.child, fk.col, keys, depth + 1);
  }
  const res = await c.query(`DELETE FROM ${table} WHERE ${col}::text = ANY($1::text[])`, [vals]);
  if (res.rowCount) deleted[table] = (deleted[table] ?? 0) + res.rowCount;
}

async function main() {
  await c.connect();
  await c.query('BEGIN');
  FK = await q(`
    SELECT tc.table_name child, kcu.column_name col, ccu.table_name parent, ccu.column_name pcol, rc.delete_rule
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON kcu.constraint_name = tc.constraint_name AND kcu.table_schema = tc.table_schema
    JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
    JOIN information_schema.referential_constraints rc ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public'`);

  const rows = await q(`SELECT id, code, status FROM edge_verticals WHERE code IN ('GENERAL_LEGACY', 'GENERAL')`);
  if (rows.length !== 1 || rows[0].status !== 'ARCHIVED') throw new Error(`expected one archived GENERAL vertical, got ${JSON.stringify(rows)}`);
  const vid = rows[0].id;

  await c.query(`ALTER TABLE edge_product_workspace_versions DISABLE TRIGGER ${TRIGGER}`);
  const declared = new Set(FK.filter((f) => f.col === 'vertical_id').map((f) => f.child));
  const loose = (await q(
    `SELECT c.table_name FROM information_schema.columns c JOIN information_schema.tables t
       ON t.table_name = c.table_name AND t.table_schema = c.table_schema
     WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE' AND c.column_name = 'vertical_id'`,
  )).map((r) => r.table_name);
  for (const table of loose) {
    if (declared.has(table) || table === 'edge_audit_events') continue;
    await purge(table, 'vertical_id', [vid]);
  }
  await purge('edge_verticals', 'id', [vid]);
  await c.query(`ALTER TABLE edge_product_workspace_versions ENABLE TRIGGER ${TRIGGER}`);

  const [trg] = await q(`SELECT tgenabled FROM pg_trigger WHERE tgname = $1`, [TRIGGER]);
  const after = {
    verticals: (await q(`SELECT status, count(*)::int n FROM edge_verticals GROUP BY 1`)),
    workspaces: (await q(`SELECT count(*)::int n FROM edge_product_workspaces`))[0].n,
    triggerEnabled: trg?.tgenabled === 'O',
    auditEvents: (await q(`SELECT count(*)::int n FROM edge_audit_events`))[0].n,
  };
  if (!after.triggerEnabled) throw new Error('immutability trigger not re-enabled');
  await c.query(COMMIT ? 'COMMIT' : 'ROLLBACK');
  console.log(JSON.stringify({ mode: COMMIT ? 'COMMITTED' : 'DRY RUN (rolled back)', deleted, after }, null, 1));
}

main()
  .catch(async (err) => {
    try { await c.query('ROLLBACK'); } catch { /* connection lost */ }
    console.error('ROLLED BACK:', err.message);
    process.exitCode = 1;
  })
  .finally(() => c.end());
