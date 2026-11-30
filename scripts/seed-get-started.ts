/**
 * Smoke / verify get-started catalog seed (migrations 156–158).
 * Re-applies idempotent SQL when rows are missing, then prints a console ops checklist.
 *
 * Usage: pnpm seed:get-started
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from './load-env.js';
import { controlPlanePool } from './control-plane-pg.js';

loadEnvFile();

const __dirname = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS = join(__dirname, '..', 'migrations', 'control-plane');

const EXPECTED_FORM_SLUGS = [
  'pharmacy-retail',
  'restaurant-hospitality',
  'retail-commerce',
  'enterprise-deployment',
  'get-started-business',
];

const EXPECTED_APP_CODES = [
  'syntix-pos',
  'syntix-ops',
  'okapi-restaurant-pos',
  'okapi-restaurant-ops',
  'okapi-restaurant-kitchen',
];

async function applySqlFile(pool: ReturnType<typeof controlPlanePool>, fileName: string) {
  const sql = readFileSync(join(MIGRATIONS, fileName), 'utf8');
  await pool.query(sql);
  console.log(`  applied ${fileName}`);
}

async function main() {
  const pool = controlPlanePool();
  try {
    console.log('get-started seed smoke');

    const profileMeta = await pool.query<{ c: number }>(
      `SELECT COUNT(*)::int AS c FROM edge_business_profiles
       WHERE (metadata ? 'getStartedActivity')
          OR (metadata ? 'slug')
          OR (attributes_schema ? 'getStartedActivity')`,
    );
    const formPubs = await pool.query<{ public_slug: string | null }>(
      `SELECT public_slug FROM edge_p10_form_publications
       WHERE public_slug = ANY($1::text[])`,
      [EXPECTED_FORM_SLUGS],
    );
    const apps = await pool.query<{ code: string; application_status: string }>(
      `SELECT code, application_status FROM edge_p7_experience_applications
       WHERE code = ANY($1::text[])`,
      [EXPECTED_APP_CODES],
    );
    const packagesWithProfiles = await pool.query<{ c: number }>(
      `SELECT COUNT(*)::int AS c FROM edge_solution_packages
       WHERE metadata ? 'profileSlugs'`,
    );

    const foundSlugs = new Set(formPubs.rows.map((r) => r.public_slug).filter(Boolean));
    const missingForms = EXPECTED_FORM_SLUGS.filter((s) => !foundSlugs.has(s));
    const foundApps = new Set(apps.rows.map((r) => r.code));
    const missingApps = EXPECTED_APP_CODES.filter((c) => !foundApps.has(c));

    console.log(`  profiles with get-started meta: ${profileMeta.rows[0]?.c ?? 0}`);
    console.log(`  form publications: ${foundSlugs.size}/${EXPECTED_FORM_SLUGS.length}`);
    console.log(`  experience apps: ${foundApps.size}/${EXPECTED_APP_CODES.length}`);
    console.log(`  packages with profileSlugs: ${packagesWithProfiles.rows[0]?.c ?? 0}`);

    if (missingForms.length || missingApps.length || (packagesWithProfiles.rows[0]?.c ?? 0) === 0) {
      console.log('  gaps detected — re-applying migrations 156–158 (idempotent)…');
      await applySqlFile(pool, '156_edge_get_started_catalog_seed.sql');
      await applySqlFile(pool, '157_edge_p10_get_started_form_publications.sql');
      await applySqlFile(pool, '158_edge_get_started_experience_apps_seed.sql');
    } else {
      console.log('  catalog seed present');
    }

    const verify = await pool.query<{
      forms: number;
      apps: number;
      published_apps: number;
    }>(
      `SELECT
         (SELECT COUNT(*)::int FROM edge_p10_form_publications
            WHERE public_slug = ANY($1::text[]) AND status = 'ACTIVE') AS forms,
         (SELECT COUNT(*)::int FROM edge_p7_experience_applications
            WHERE code = ANY($2::text[])) AS apps,
         (SELECT COUNT(*)::int FROM edge_p7_experience_applications
            WHERE code = ANY($2::text[]) AND application_status = 'PUBLISHED') AS published_apps`,
      [EXPECTED_FORM_SLUGS, EXPECTED_APP_CODES],
    );
    const v = verify.rows[0]!;
    console.log(
      `  verified: forms=${v.forms} apps=${v.apps} publishedApps=${v.published_apps}`,
    );

    console.log(`
Console management (auth required):
  PATCH /api/v1/edge/business-profiles/:id
  PATCH /api/v1/edge/commercial/packages/:id
  PATCH /api/v1/edge/commercial/addons/:id
  GET   /api/v1/edge/acquisition/form-publications
  PATCH /api/v1/edge/acquisition/form-publications/:id
  PATCH /api/v1/edge/experience/applications/:id
Public:
  GET /api/v1/edge/acquisition/public/get-started-catalog
  GET /api/v1/edge/acquisition/public/ecosystem
`);

    if (v.forms < EXPECTED_FORM_SLUGS.length || v.published_apps < EXPECTED_APP_CODES.length) {
      console.error(
        '  incomplete after re-seed — check product codes SYNTIX_PHARMA / OKAPI_RESTAURANT exist',
      );
      process.exitCode = 1;
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
