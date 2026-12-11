import type { EnvironmentConfig } from '../configuration/environment.schema.js';

export const SINGLE_TENANT_DATA_SCHEMA = 'tenant_data';

export function getDatabaseUrl(config: Pick<EnvironmentConfig, 'DATABASE_URL'>): string {
  const databaseUrl = config.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required for PostgreSQL connections');
  }

  const url = new URL(databaseUrl);
  if (url.hostname.includes('-pooler.')) {
    throw new Error(
      'DATABASE_URL must use a direct Neon endpoint because tenant schema routing requires session state',
    );
  }

  return databaseUrl;
}

export function getDatabaseLocation(databaseUrl: string): {
  host: string;
  port: number;
  database: string;
  user: string;
} {
  const url = new URL(databaseUrl);
  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 5432,
    database: decodeURIComponent(url.pathname.slice(1)),
    user: decodeURIComponent(url.username),
  };
}
