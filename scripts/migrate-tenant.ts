import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { loadEnvFile } from './load-env.js';

loadEnvFile();

const __dirname = dirname(fileURLToPath(import.meta.url));

async function migrateTenant(): Promise<void> {
  const tenantId = process.argv[2];
  if (!tenantId) {
    console.error('Usage: migrate:tenant <tenant-id>');
    process.exit(1);
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) throw new Error('DATABASE_URL is required for tenant migrations');
  if (new URL(databaseUrl).hostname.includes('-pooler.')) {
    throw new Error('DATABASE_URL must be a direct (non-pooler) URL when running migrations');
  }
  const controlPool = new pg.Pool({ connectionString: databaseUrl });

  const tenantResult = await controlPool.query<{ id: string }>(
    'SELECT id FROM tenants WHERE id = $1',
    [tenantId],
  );

  const tenant = tenantResult.rows[0];
  if (!tenant) {
    console.error(`Tenant not found: ${tenantId}`);
    process.exit(1);
  }

  const pool = new pg.Pool({
    connectionString: databaseUrl,
    options: '-c search_path=tenant_data,public',
  });

  const migrationsDir = join(__dirname, '..', 'migrations', 'tenant');
  const files = readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('CREATE SCHEMA IF NOT EXISTS tenant_data');
    await client.query('SET LOCAL search_path TO tenant_data, public');
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(255) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    for (const file of files) {
      const version = file.replace('.sql', '');
      const applied = await client.query(
        'SELECT 1 FROM schema_migrations WHERE version = $1',
        [version],
      );
      if (applied.rowCount && applied.rowCount > 0) {
        console.log(`Skipping ${version} for tenant ${tenantId} (already applied)`);
        continue;
      }

      const sql = readFileSync(join(migrationsDir, file), 'utf-8');
      await client.query(sql);
      console.log(`Applied ${version} to tenant ${tenantId}`);
    }
    await client.query('COMMIT');
    console.log(`Tenant ${tenantId} migrations complete`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
    await controlPool.end();
  }
}

migrateTenant().catch((err) => {
  console.error('Tenant migration failed:', err);
  process.exit(1);
});
