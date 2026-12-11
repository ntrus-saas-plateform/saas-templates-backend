import { describe, expect, it } from 'vitest';
import { parseEnvironment } from '../configuration/environment.schema.js';
import { getDatabaseLocation, getDatabaseUrl } from './database-url.js';

describe('database URL configuration', () => {
  it('accepts a direct PostgreSQL URL and extracts its location', () => {
    const databaseUrl =
      'postgresql://db_user:secret@ep-example.eu-central-1.aws.neon.tech/app_db?sslmode=require';

    expect(getDatabaseUrl({ DATABASE_URL: databaseUrl })).toBe(databaseUrl);
    expect(getDatabaseLocation(databaseUrl)).toEqual({
      host: 'ep-example.eu-central-1.aws.neon.tech',
      port: 5432,
      database: 'app_db',
      user: 'db_user',
    });
  });

  it('rejects pooled Neon URLs because search_path is session state', () => {
    const pooledUrl =
      'postgresql://db_user:secret@ep-example-pooler.eu-central-1.aws.neon.tech/app_db';
    expect(() =>
      getDatabaseUrl({
        DATABASE_URL: pooledUrl,
      }),
    ).toThrow('direct Neon endpoint');
    expect(() => parseEnvironment({ DATABASE_URL: pooledUrl })).toThrow(
      'direct (non-pooler) endpoint',
    );
  });
});
