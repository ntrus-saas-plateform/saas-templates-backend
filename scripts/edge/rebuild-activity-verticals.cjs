/**
 * Rebuild Edge verticals as one vertical per activity (vertical = product = profile).
 *
 *   node scripts/edge/rebuild-activity-verticals.cjs            # dry run (ROLLBACK)
 *   node scripts/edge/rebuild-activity-verticals.cjs --commit   # apply
 *
 * In one transaction:
 *  1. archives the 9 grouping verticals (codes renamed *_LEGACY);
 *  2. creates one ACTIVE vertical per business profile (code = profile code),
 *     plus EDUCATION for Okapi Edu (no profile);
 *  3. moves each profile, its own product and everything tied to that product
 *     (plans, price books, …) to the new vertical, with the profile's sectors;
 *  4. gives every administrator of the old verticals a membership and the same
 *     scoped roles in each new vertical;
 *  5. moves each product workspace and its media to the successor vertical;
 *  6. deletes the shared products (Okapi Retail, …) and everything depending
 *     on them (tenants, subscriptions, provisioning history, …);
 *  7. deletes the old verticals, except GENERAL whose archived workspace holds
 *     published versions the database keeps immutable.
 * Audit events are never touched.
 */
const fs = require('fs');
const path = require('path');
for (const l of fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8').split(/\r?\n/)) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
}
const pg = require(require.resolve('pg', { paths: [process.cwd()] }));

const COMMIT = process.argv.includes('--commit');
const OLD = ['RETAIL', 'RESTAURANT', 'HOSPITALITY', 'LOGISTICS', 'MANUFACTURING', 'PHARMACY', 'EQUIPMENT_RENTAL', 'GENERAL', 'EDUCATION'];
const KEEP_OLD = new Set(['GENERAL']);
/** Successor of each old vertical for its product workspace and site media. */
const SUCCESSOR = {
  PHARMACY: 'PHARMACY', RESTAURANT: 'RESTAURANT', MANUFACTURING: 'MANUFACTURING',
  EQUIPMENT_RENTAL: 'EQUIPMENT_RENTAL', EDUCATION: 'EDUCATION', RETAIL: 'RETAIL_STORE',
  LOGISTICS: 'DISTRIBUTION', HOSPITALITY: 'HOTEL_HOSPITALITY',
};
const COMPATIBLE = new Set(['COMPATIBLE', 'COMPATIBLE_WITH_RESTRICTIONS']);

const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
const report = { created: [], moved: {}, deleted: {}, memberships: 0, roles: 0, warnings: [] };
const q = async (sql, params) => (await c.query(sql, params)).rows;
const bump = (bucket, key, n) => { if (n) bucket[key] = (bucket[key] ?? 0) + n; };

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
  bump(report.deleted, table, res.rowCount);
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

  const oldV = await q(`SELECT * FROM edge_verticals WHERE code = ANY($1)`, [OLD]);
  if (oldV.length !== OLD.length) throw new Error(`expected ${OLD.length} old verticals, found ${oldV.length}`);
  const oldById = new Map(oldV.map((v) => [v.id, v]));
  const templates = await q(`SELECT * FROM edge_business_profile_templates ORDER BY code`);
  const products = await q(`SELECT id, code, slug, name, vertical_id FROM edge_products`);
  const productById = new Map(products.map((p) => [p.id, p]));
  const compat = await q(`SELECT product_id, target_id, status, created_at FROM edge_product_compatibilities WHERE target_type = 'PROFILE' ORDER BY created_at DESC`);

  // Latest decision per (product, profile) → the profile's own product.
  const latest = new Map();
  for (const r of compat) {
    const k = `${r.product_id}|${r.target_id}`;
    if (!latest.has(k)) latest.set(k, r);
  }
  const productOfTemplate = new Map();
  for (const t of templates) {
    const linked = [...latest.values()]
      .filter((r) => r.target_id === t.id && COMPATIBLE.has(r.status))
      .map((r) => productById.get(r.product_id))
      .filter(Boolean);
    const own = linked.find((p) => p.code === `OKAPI_${t.code}`) ?? (linked.length === 1 ? linked[0] : null);
    if (!own) throw new Error(`profile ${t.code}: no single own product (${linked.map((p) => p.code).join(',')})`);
    productOfTemplate.set(t.id, own);
  }
  const edu = products.find((p) => p.code === 'OKAPI_EDU');
  const kept = new Set([...productOfTemplate.values()].map((p) => p.id));
  if (edu) kept.add(edu.id);
  const toDelete = products.filter((p) => !kept.has(p.id));
  report.productsToDelete = toDelete.map((p) => p.code);

  // 1. archive and rename the old verticals.
  await c.query(
    `UPDATE edge_verticals SET code = code || '_LEGACY', slug = slug || '-legacy', status = 'ARCHIVED', updated_at = NOW() WHERE id = ANY($1::uuid[])`,
    [oldV.map((v) => v.id)],
  );

  // 2. one vertical per profile, plus EDUCATION.
  const newVertical = new Map(); // code → row
  const insertVertical = async (spec, parent) => {
    const [row] = await q(
      `INSERT INTO edge_verticals (id, code, slug, display_name, description, status, icon_ref, visual_identity_ref, image_ref,
         theme_colors, translations, configuration_version, activated_at, created_at, updated_at, created_by, updated_by)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, 'ACTIVE', $5, $6, $7, $8, $9, $10, NOW(), NOW(), NOW(), $11, $11)
       RETURNING *`,
      [spec.code, spec.slug, spec.displayName, spec.description, parent.icon_ref, parent.visual_identity_ref, parent.image_ref,
        parent.theme_colors, spec.translations, parent.configuration_version ?? 0, parent.created_by],
    );
    newVertical.set(row.code, { ...row, parentId: parent.id });
    report.created.push(row.code);
    return row;
  };
  for (const t of templates) {
    const meta = t.metadata ?? {};
    const labels = meta.labels ?? meta.name ?? {};
    const headline = meta.headline ?? {};
    const name = labels.en ?? t.name ?? t.code;
    const translations = Object.fromEntries(
      ['en', 'fr', 'sw'].map((l) => [l, { displayName: labels[l] ?? name, description: headline[l] ?? headline.en ?? t.description ?? null }]),
    );
    const parent = oldById.get(t.vertical_id);
    if (!parent) throw new Error(`profile ${t.code}: parent vertical not found`);
    const v = await insertVertical(
      {
        code: t.code,
        slug: meta.slug ?? t.code.toLowerCase().replace(/_/g, '-'),
        displayName: name,
        description: headline.en ?? t.description ?? null,
        translations,
      },
      parent,
    );
    t.newVerticalId = v.id;
  }
  const oldEdu = oldV.find((v) => v.code === 'EDUCATION');
  const eduV = await insertVertical(
    { code: 'EDUCATION', slug: 'education', displayName: oldEdu.display_name, description: oldEdu.description, translations: oldEdu.translations },
    oldEdu,
  );

  // 3. move profiles, products and what is tied to the product.
  const tablesWith = async (a, b) =>
    (await q(`SELECT table_name FROM information_schema.columns WHERE table_schema='public' AND column_name = $1
              INTERSECT SELECT table_name FROM information_schema.columns WHERE table_schema='public' AND column_name = $2`, [a, b])).map((r) => r.table_name);
  const productVerticalTables = (await tablesWith('product_id', 'vertical_id')).filter((t) => t !== 'edge_products');
  const moves = [...templates.map((t) => [productOfTemplate.get(t.id), t.newVerticalId])];
  if (edu) moves.push([edu, eduV.id]);
  for (const t of templates) {
    bump(report.moved, 'edge_business_profile_templates', (await c.query(`UPDATE edge_business_profile_templates SET vertical_id = $1 WHERE id = $2`, [t.newVerticalId, t.id])).rowCount);
    const a = await c.query(`UPDATE edge_vertical_business_profile_assignments SET vertical_id = $1, is_primary = true, updated_at = NOW() WHERE profile_template_id = $2`, [t.newVerticalId, t.id]);
    bump(report.moved, 'edge_vertical_business_profile_assignments', a.rowCount);
    if (!a.rowCount) report.warnings.push(`profile ${t.code}: no vertical/profile assignment row`);
    const catalogIds = (await q(`SELECT profile_id FROM edge_vertical_business_profile_assignments WHERE profile_template_id = $1`, [t.id])).map((r) => r.profile_id);
    const sectors = await q(`SELECT DISTINCT sector_id FROM edge_business_profile_sector_assignments WHERE profile_id = ANY($1::uuid[])`, [catalogIds]);
    for (const [i, s] of sectors.entries()) {
      await c.query(
        `INSERT INTO edge_vertical_industry_sector_assignments (vertical_id, sector_id, is_primary, source, needs_review, created_at, updated_at)
         VALUES ($1, $2, $3, 'manual', false, NOW(), NOW()) ON CONFLICT DO NOTHING`,
        [t.newVerticalId, s.sector_id, i === 0],
      );
    }
    bump(report.moved, 'sector assignments (new)', sectors.length);
  }
  await c.query(
    `INSERT INTO edge_vertical_industry_sector_assignments (vertical_id, sector_id, is_primary, source, needs_review, created_at, updated_at)
     SELECT $1, sector_id, is_primary, source, needs_review, NOW(), NOW() FROM edge_vertical_industry_sector_assignments WHERE vertical_id = $2
     ON CONFLICT DO NOTHING`,
    [eduV.id, oldEdu.id],
  );
  for (const [product, verticalId] of moves) {
    bump(report.moved, 'edge_products', (await c.query(`UPDATE edge_products SET vertical_id = $1, updated_at = NOW() WHERE id = $2`, [verticalId, product.id])).rowCount);
    for (const table of productVerticalTables) {
      bump(report.moved, table, (await c.query(`UPDATE ${table} SET vertical_id = $1 WHERE product_id = $2`, [verticalId, product.id])).rowCount);
    }
  }

  // 4. memberships and scoped roles in every new vertical.
  const children = new Map(); // old vertical id → new verticals
  for (const v of newVertical.values()) {
    if (!children.has(v.parentId)) children.set(v.parentId, []);
    children.get(v.parentId).push(v);
  }
  const members = await q(`SELECT * FROM edge_memberships WHERE vertical_id = ANY($1::uuid[]) AND status = 'ACTIVE'`, [oldV.map((v) => v.id)]);
  const admins = [...new Set(members.map((m) => m.administrator_id))];
  const membershipOf = new Map();
  for (const adminId of admins) {
    const sample = members.find((m) => m.administrator_id === adminId);
    for (const v of newVertical.values()) {
      const [m] = await q(
        `INSERT INTO edge_memberships (id, administrator_id, vertical_id, status, invited_by, activated_at, reason, created_at, updated_at)
         VALUES (gen_random_uuid(), $1, $2, 'ACTIVE', $3, NOW(), 'Verticale par activité', NOW(), NOW()) RETURNING id`,
        [adminId, v.id, sample.invited_by],
      );
      membershipOf.set(`${adminId}|${v.id}`, m.id);
      report.memberships++;
    }
  }
  const roles = await q(`SELECT * FROM edge_role_assignments WHERE scope_vertical_id = ANY($1::uuid[]) AND revoked_at IS NULL`, [oldV.map((v) => v.id)]);
  for (const r of roles) {
    for (const v of children.get(r.scope_vertical_id) ?? []) {
      await c.query(
        `INSERT INTO edge_role_assignments (id, membership_id, administrator_id, role_id, scope_vertical_id, expires_at, assigned_by, created_at)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW())`,
        [membershipOf.get(`${r.administrator_id}|${v.id}`) ?? null, r.administrator_id, r.role_id, v.id, r.expires_at, r.assigned_by],
      );
      report.roles++;
    }
  }

  // 5. product workspaces and site media follow the successor vertical.
  for (const [oldCode, newCode] of Object.entries(SUCCESSOR)) {
    const from = oldV.find((v) => v.code === oldCode);
    const to = newVertical.get(newCode);
    if (!to) throw new Error(`successor ${newCode} missing`);
    bump(report.moved, 'edge_product_workspaces', (await c.query(`UPDATE edge_product_workspaces SET vertical_id = $1, updated_at = NOW() WHERE vertical_id = $2`, [to.id, from.id])).rowCount);
    bump(report.moved, 'edge_site_media', (await c.query(`UPDATE edge_site_media SET vertical_id = $1 WHERE vertical_id = $2`, [to.id, from.id])).rowCount);
  }

  // 6. shared products and everything depending on them, including rows that
  //    point at them without a declared foreign key (tenants, provisioning, …).
  const deadProducts = toDelete.map((p) => p.id);
  const deadVerticals = oldV.filter((v) => !KEEP_OLD.has(v.code)).map((v) => v.id);
  const loose = async (column, ids) => {
    const declared = new Set(FK.filter((f) => f.col === column).map((f) => f.child));
    const tables = (await q(
      `SELECT c.table_name FROM information_schema.columns c JOIN information_schema.tables t
         ON t.table_name = c.table_name AND t.table_schema = c.table_schema
       WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE' AND c.column_name = $1`,
      [column],
    )).map((r) => r.table_name);
    for (const table of tables) {
      if (declared.has(table) || table === 'edge_audit_events') continue;
      await purge(table, column, ids);
    }
  };
  await loose('product_id', deadProducts);
  await purge('edge_products', 'id', deadProducts);

  // 7. old verticals (GENERAL stays archived).
  await loose('vertical_id', deadVerticals);
  await purge('edge_verticals', 'id', deadVerticals);

  report.after = {
    activeVerticals: (await q(`SELECT count(*)::int n FROM edge_verticals WHERE status = 'ACTIVE'`))[0].n,
    products: (await q(`SELECT count(*)::int n FROM edge_products`))[0].n,
    productsPerVertical: (await q(`SELECT max(n)::int mx, min(n)::int mn FROM (SELECT vertical_id, count(*) n FROM edge_products GROUP BY 1) x`))[0],
    publishedPlans: (await q(`SELECT count(*)::int n FROM edge_commercial_plans WHERE status = 'PUBLISHED'`))[0].n,
    profilesOnNewVerticals: (await q(`SELECT count(*)::int n FROM edge_business_profile_templates t JOIN edge_verticals v ON v.id = t.vertical_id WHERE v.status = 'ACTIVE'`))[0].n,
    auditEvents: (await q(`SELECT count(*)::int n FROM edge_audit_events`))[0].n,
    tenantsOnDeletedProducts: (await q(`SELECT count(*)::int n FROM edge_p8_tenants WHERE product_id = ANY($1::uuid[])`, [deadProducts]))[0].n,
    tenantsTotal: (await q(`SELECT count(*)::int n FROM edge_p8_tenants`))[0].n,
  };
  await c.query(COMMIT ? 'COMMIT' : 'ROLLBACK');
  report.mode = COMMIT ? 'COMMITTED' : 'DRY RUN (rolled back)';
  console.log(JSON.stringify(report, null, 1));
}

main()
  .catch(async (err) => {
    try { await c.query('ROLLBACK'); } catch { /* connection lost */ }
    console.error('ROLLED BACK:', err.message);
    process.exitCode = 1;
  })
  .finally(() => c.end());
