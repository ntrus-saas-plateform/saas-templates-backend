import pg from 'pg';

/** SSL when CONTROL_PLANE_DB_SSL=true or DATABASE_URL points at Neon. */
export function controlPlaneSsl(): pg.PoolConfig['ssl'] {
  const url = process.env.DATABASE_URL ?? process.env.DATABASE_URL_UNPOOLED ?? '';
  const neonish = /neon\.tech/i.test(url) || process.env.CONTROL_PLANE_DB_SSL === 'true';
  if (!neonish) return undefined;
  return {
    rejectUnauthorized: process.env.CONTROL_PLANE_DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  };
}

export function controlPlanePool(database?: string, opts?: { direct?: boolean }): pg.Pool {
  const ssl = controlPlaneSsl();
  const preferDirect = opts?.direct === true;
  const url = (
    preferDirect
      ? process.env.DATABASE_URL_UNPOOLED?.trim() || process.env.DATABASE_URL?.trim()
      : process.env.DATABASE_URL?.trim()
  );
  if (url && !database) {
    return new pg.Pool({ connectionString: url, ssl: ssl ?? true });
  }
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
  const unpooled = process.env.DATABASE_URL_UNPOOLED?.trim();
  if (unpooled) {
    const u = new URL(unpooled.replace(/^postgresql:/, 'http:'));
    u.pathname = `/${database}`;
    return {
      connectionString: u.toString().replace(/^http:/, 'postgresql:'),
      ssl: ssl ?? true,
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
