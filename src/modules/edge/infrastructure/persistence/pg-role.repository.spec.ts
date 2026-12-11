import { describe, expect, it, vi } from 'vitest';
import { ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';
import { PgRoleRepository } from './pg-role.repository.js';

function repositoryWithPermissionRows(
  rows: Array<{ code: string; scope: 'GLOBAL' | 'VERTICAL' | 'BOTH' }>,
) {
  const client = {
    query: vi.fn(async (sql: string) => {
      if (sql === 'BEGIN' || sql === 'ROLLBACK' || sql === 'COMMIT') return { rows: [] };
      if (sql.includes('SELECT code, scope FROM edge_permissions')) return { rows };
      return { rows: [] };
    }),
    release: vi.fn(),
  };
  const pool = {
    connect: vi.fn().mockResolvedValue(client),
    query: vi.fn(),
  };
  const database = { getPool: () => pool };
  return { repository: new PgRoleRepository(database as never), client };
}

describe('PgRoleRepository custom permission validation', () => {
  it('rejects permission codes absent from the Edge catalog', async () => {
    const { repository, client } = repositoryWithPermissionRows([]);

    await expect(
      repository.createRole({
        code: 'SUPPORT_ANALYST',
        name: 'Support analyst',
        scope: EdgeRoleScope.GLOBAL,
        permissionCodes: ['authorization:unknown:grant'],
      }),
    ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });

    expect(
      client.query.mock.calls.some(([sql]) => String(sql).includes('INSERT INTO edge_roles')),
    ).toBe(false);
    expect(client.query).toHaveBeenCalledWith('ROLLBACK');
  });

  it('rejects permissions whose classified scope does not match the role', async () => {
    const { repository, client } = repositoryWithPermissionRows([
      { code: 'platform:administrators:read', scope: 'GLOBAL' },
    ]);

    await expect(
      repository.createRole({
        code: 'VERTICAL_ANALYST',
        name: 'Vertical analyst',
        scope: EdgeRoleScope.VERTICAL,
        permissionCodes: ['platform:administrators:read'],
      }),
    ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });

    expect(
      client.query.mock.calls.some(([sql]) => String(sql).includes('INSERT INTO edge_roles')),
    ).toBe(false);
  });
});

describe('PgRoleRepository.deleteRole', () => {
  it('deletes only custom roles and reports a missing custom role', async () => {
    const pool = {
      query: vi.fn().mockResolvedValue({ rows: [{ id: 'role-1' }] }),
    };
    const database = { getPool: () => pool };
    const repository = new PgRoleRepository(database as never);

    await expect(repository.deleteRole('role-1')).resolves.toBeUndefined();
    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining('is_system = false'),
      ['role-1'],
    );

    pool.query.mockResolvedValueOnce({ rows: [] });
    await expect(repository.deleteRole('system-role')).rejects.toMatchObject({
      code: ErrorCode.RESOURCE_NOT_FOUND,
    });
  });

  describe('PgRoleRepository.listActiveGroupRoleIdsForAdministrator', () => {
    it('resolves only active global role grants through active memberships', async () => {
      const pool = {
        query: vi.fn().mockResolvedValue({ rows: [{ role_id: 'role-1' }] }),
      };
      const database = { getPool: () => pool };
      const repository = new PgRoleRepository(database as never);

      await expect(
        repository.listActiveGroupRoleIdsForAdministrator('admin-1'),
      ).resolves.toEqual(['role-1']);
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("r.scope='GLOBAL'"),
        ['admin-1'],
      );
      expect(pool.query.mock.calls[0][0]).toContain("g.is_active=true");
      expect(pool.query.mock.calls[0][0]).toContain('gm.expires_at>NOW()');
    });
  });
});
