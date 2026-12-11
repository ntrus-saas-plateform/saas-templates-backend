import { describe, expect, it, vi } from 'vitest';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';
import { PgAdministratorRepository } from './pg-administrator.repository.js';

describe('PgAdministratorRepository.list', () => {
  it('filters vertical administrators by membership and requested vertical', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ count: '0' }] })
      .mockResolvedValueOnce({ rows: [] });
    const repository = new PgAdministratorRepository({
      getPool: () => ({ query }),
    } as never);

    await repository.list({
      page: 1,
      limit: 20,
      scope: EdgeRoleScope.VERTICAL,
      verticalId: 'vertical-1',
    });

    const [sql, values] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain("m.status <> 'REVOKED'");
    expect(sql).toContain('m.vertical_id = $1');
    expect(values[0]).toBe('vertical-1');
  });

  it('filters global administrators by an active global role assignment', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ count: '0' }] })
      .mockResolvedValueOnce({ rows: [] });
    const repository = new PgAdministratorRepository({
      getPool: () => ({ query }),
    } as never);

    await repository.list({
      page: 1,
      limit: 20,
      scope: EdgeRoleScope.GLOBAL,
    });

    const [sql] = query.mock.calls[0] as [string];
    expect(sql).toContain("r.scope = 'GLOBAL'");
    expect(sql).toContain('ra.membership_id IS NULL');
    expect(sql).toContain('ra.revoked_at IS NULL');
    expect(sql).toContain('(ra.expires_at IS NULL OR ra.expires_at > NOW())');
  });

  it('filters by active role and inclusive creation dates, with an allowlisted sort', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ count: '1' }] })
      .mockResolvedValueOnce({ rows: [] });
    const repository = new PgAdministratorRepository({
      getPool: () => ({ query }),
    } as never);

    await repository.list({
      page: 2,
      limit: 10,
      roleCode: 'VERTICAL_VIEWER',
      createdFrom: '2026-01-01',
      createdTo: '2026-01-31',
      sortBy: 'email',
      sortDirection: 'ASC',
    });

    const [countSql, countValues] = query.mock.calls[0] as [string, unknown[]];
    expect(countSql).toContain('r.code = $1');
    expect(countSql).toContain("active_membership.status = 'ACTIVE'");
    expect(countSql).toContain('created_at >= $2::date');
    expect(countSql).toContain("created_at < ($3::date + INTERVAL '1 day')");
    expect(countValues.slice(0, 3)).toEqual([
      'VERTICAL_VIEWER',
      '2026-01-01',
      '2026-01-31',
    ]);

    const [listSql] = query.mock.calls[1] as [string];
    expect(listSql).toContain(
      'ORDER BY email ASC NULLS LAST, created_at DESC, id ASC',
    );
  });

  it('filters last access and last audit activity by inclusive calendar days', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ count: '1' }] })
      .mockResolvedValueOnce({ rows: [] });
    const repository = new PgAdministratorRepository({
      getPool: () => ({ query }),
    } as never);

    await repository.list({
      page: 1,
      limit: 20,
      lastAccessFrom: '2026-03-01',
      lastAccessTo: '2026-03-31',
      activityFrom: '2026-02-01',
      activityTo: '2026-02-28',
      sortBy: 'lastActivityAt',
      sortDirection: 'DESC',
    });

    const [countSql, countValues] = query.mock.calls[0] as [string, unknown[]];
    expect(countSql).toContain('last_successful_access_at >= $1::date');
    expect(countSql).toContain(
      "last_successful_access_at < ($2::date + INTERVAL '1 day')",
    );
    expect(countSql).toContain('SELECT MAX(activity.created_at)');
    expect(countSql).toContain("activity.subject_type = 'administrator'");
    expect(countValues.slice(0, 4)).toEqual([
      '2026-03-01',
      '2026-03-31',
      '2026-02-01',
      '2026-02-28',
    ]);

    const [listSql] = query.mock.calls[1] as [string];
    expect(listSql).toContain('AS last_activity_at');
    expect(listSql).toContain('ORDER BY last_activity_at DESC NULLS LAST');
  });
});

describe('PgAdministratorRepository.recordSuccessfulAccess', () => {
  it('throttles access timestamp writes and only touches active accounts', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [] });
    const repository = new PgAdministratorRepository({
      getPool: () => ({ query }),
    } as never);
    const accessedAt = new Date('2026-12-09T12:00:00.000Z');

    await repository.recordSuccessfulAccess('administrator-1', accessedAt);

    const [sql, values] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain("status = 'ACTIVE'");
    expect(sql).toContain('last_successful_access_at < $3');
    expect(values).toEqual([
      'administrator-1',
      accessedAt,
      new Date('2026-12-09T11:55:00.000Z'),
    ]);
  });
});
