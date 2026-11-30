import fs from 'fs';
import pg from 'pg';

const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=');
      let v = l.slice(i + 1).trim();
      if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
      ) {
        v = v.slice(1, -1);
      }
      return [l.slice(0, i), v];
    }),
);

const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  ssl: { rejectUnauthorized: true },
});

const groups = {
  'Ecosystem / Product & Market': [
    'edge_products',
    'edge_verticals',
    'edge_commercial_markets',
    'edge_business_backends',
    'edge_product_market_targets',
    'edge_product_market_readiness_assessments',
    'edge_commercial_plans',
    'edge_marketing_landing_pages',
  ],
  'Commercial Ecosystem': [
    'edge_sales_commercial_accounts',
    'edge_sales_opportunities',
    'edge_sales_pipelines',
    'edge_subscriptions',
    'edge_billing_accounts',
    'edge_invoices',
    'edge_marketing_campaigns',
    'edge_marketing_leads',
  ],
  'Tenant Ecosystem': [
    'tenants',
    'organizations',
    'edge_p8_tenants',
    'edge_p8_tenant_notes',
    'edge_p8_health_snapshots',
    'edge_administrators',
  ],
  'Platform Operations': [
    'edge_p9_services',
    'edge_p9_incidents',
    'edge_p9_alerts',
    'edge_p9_changes',
    'edge_p9_service_health_snapshots',
  ],
};

for (const [group, tables] of Object.entries(groups)) {
  console.log(`\n## ${group}`);
  for (const t of tables) {
    try {
      const r = await pool.query(`select count(*)::int as n from ${t}`);
      console.log(`  ${t}=${r.rows[0].n}`);
    } catch (e) {
      console.log(`  ${t}=ERR(${String(e.message).split('\n')[0]})`);
    }
  }
}

await pool.end();
