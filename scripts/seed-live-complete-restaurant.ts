/**
 * Lab seed: idempotent Restaurant vertical + RESTAURANT_LIVE product (Vague 2).
 *
 * Usage:
 *   pnpm seed:live-complete:restaurant
 *   pnpm exec tsx scripts/seed-live-complete-restaurant.ts
 */
import { loadEnvFile } from './load-env.js';
import { controlPlanePool } from './control-plane-pg.js';

loadEnvFile();

const VERTICAL_CODE = 'RESTAURANT';
const VERTICAL_SLUG = 'restaurant';
const PRODUCT_CODE = 'RESTAURANT_LIVE';
const PRODUCT_SLUG = 'restaurant-live';

async function main(): Promise<void> {
  const pool = controlPlanePool();
  try {
    const existing = await pool.query<{ id: string; code: string }>(
      `SELECT id, code FROM edge_products
       WHERE upper(code) IN ('RESTAURANT_LIVE', 'RESTAURANT')
          OR lower(slug) IN ('restaurant-live', 'restaurant')
       ORDER BY CASE WHEN upper(code) = 'RESTAURANT_LIVE' THEN 0 ELSE 1 END
       LIMIT 1`,
    );

    if (existing.rows[0]) {
      const row = existing.rows[0];
      console.log(`Restaurant product already present: code=${row.code} id=${row.id}`);
      console.log(row.id);
      return;
    }

    const vertical = await pool.query<{ id: string }>(
      `INSERT INTO edge_verticals (code, slug, display_name, status)
       VALUES ($1, $2, 'Restaurant', 'ACTIVE')
       ON CONFLICT (code) DO UPDATE SET
         status = 'ACTIVE',
         display_name = EXCLUDED.display_name,
         updated_at = NOW()
       RETURNING id`,
      [VERTICAL_CODE, VERTICAL_SLUG],
    );
    const verticalId = vertical.rows[0].id;
    console.log(`  vertical ${VERTICAL_CODE} id=${verticalId}`);

    const product = await pool.query<{ id: string }>(
      `INSERT INTO edge_products (
         code, slug, name, short_description, vertical_id,
         lifecycle_status, commercial_availability, product_type, metadata
       ) VALUES (
         $1, $2, 'Restaurant Live Complete',
         'Lab product for Edge Vague 2 Restaurant golden path',
         $3, 'PUBLISHED', 'AVAILABLE', 'SAAS',
         '{"liveComplete":true,"lab":"restaurant","vague":2}'::jsonb
       )
       ON CONFLICT (code) DO UPDATE SET
         lifecycle_status = 'PUBLISHED',
         commercial_availability = 'AVAILABLE',
         name = EXCLUDED.name,
         short_description = EXCLUDED.short_description,
         updated_at = NOW()
       RETURNING id`,
      [PRODUCT_CODE, PRODUCT_SLUG, verticalId],
    );
    const productId = product.rows[0].id;
    console.log(`  product ${PRODUCT_CODE} id=${productId}`);
    console.log(productId);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
