import pg from 'pg';

/** SSL when DATABASE_URL points at Neon. */
export function controlPlaneSsl(): pg.PoolConfig['ssl'] {
  const url = process.env.DATABASE_URL ?? '';
  const neonish = /neon\.tech/i.test(url);
  if (!neonish) return undefined;
  return {
    rejectUnauthorized: true,
  };
}

export function controlPlanePool(database?: string, opts?: { direct?: boolean }): pg.Pool {
  const ssl = controlPlaneSsl();
  const configuredUrl = process.env.DATABASE_URL?.trim();
  if (configuredUrl) {
    const url = new URL(configuredUrl);
    if (opts?.direct && url.hostname.includes('-pooler.')) {
      throw new Error('DATABASE_URL must be direct (non-pooler) for this operation');
    }
    if (database) url.pathname = `/${encodeURIComponent(database)}`;
    return new pg.Pool({
      connectionString: url.toString(),
      ...(ssl ? { ssl } : {}),
    });
  }

  const preferDirect = opts?.direct === true;
  const host = preferDirect
    ? (process.env.CONTROL_PLANE_DB_HOST ?? '127.0.0.1').replace('-pooler.', '.')
    : (process.env.CONTROL_PLANE_DB_HOST ?? '127.0.0.1');
  return new pg.Pool({
    host,
    port: Number(process.env.CONTROL_PLANE_DB_PORT ?? 5432),
    database: database ?? process.env.CONTROL_PLANE_DB_NAME ?? 'platform_control',
    user: process.env.CONTROL_PLANE_DB_USER ?? 'postgres',
    password: process.env.CONTROL_PLANE_DB_PASSWORD ?? 'postgres',
    ssl,
  });
}

export function controlPlaneClientConfig(database: string): pg.ClientConfig {
  const ssl = controlPlaneSsl();
  const configuredUrl = process.env.DATABASE_URL?.trim();
  if (configuredUrl) {
    const u = new URL(configuredUrl);
    u.pathname = `/${encodeURIComponent(database)}`;
    return {
      connectionString: u.toString(),
      ...(ssl ? { ssl } : {}),
    };
  }
  return {
    host: process.env.CONTROL_PLANE_DB_HOST ?? '127.0.0.1',
    port: Number(process.env.CONTROL_PLANE_DB_PORT ?? 5432),
    database,
    user: process.env.CONTROL_PLANE_DB_USER ?? 'postgres',
    password: process.env.CONTROL_PLANE_DB_PASSWORD ?? 'postgres',
    ssl,
  };
}
