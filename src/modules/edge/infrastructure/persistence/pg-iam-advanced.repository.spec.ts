import { describe, expect, it, vi } from 'vitest';
import { PgIamAdvancedRepository } from './pg-iam-advanced.repository.js';

describe('PgIamAdvancedRepository privileged access requests', () => {
  it('resolves service tokens only for active identities with a live credential', async () => {
    const pool = {
      query: vi.fn().mockResolvedValue({
        rows: [
          {
            id: 'service-1',
            permission_codes: ['platform:workflow:worker'],
            resource_scopes: ['noop:checkpoint'],
          },
        ],
      }),
    };
    const repository = new PgIamAdvancedRepository({
      getPool: () => pool,
    } as never);

    await expect(
      repository.serviceIdentityFindActiveByClientId('BATCH_WORKER'),
    ).resolves.toEqual({
      id: 'service-1',
      permissionCodes: ['platform:workflow:worker'],
      resourceScopes: ['noop:checkpoint'],
    });
    expect(String(pool.query.mock.calls[0][0]).replace(/\s+/g, ' ')).toContain(
      "c.status='ACTIVE' AND (c.expires_at IS NULL OR c.expires_at>NOW())",
    );
  });

  it('rejects unknown permission codes before creating a request', async () => {
    const client = {
      query: vi.fn().mockResolvedValueOnce({ rows: [] }),
    };
    const database = { getPool: () => ({}) };
    const repository = new PgIamAdvancedRepository(database as never);

    await expect(
      repository.privilegedRequestCreate(
        {
          requesterId: 'requester-1',
          permissionCode: 'platform:tenant:read',
          justification: 'Temporary operational access',
        },
        client,
      ),
    ).rejects.toThrow('Permission code is not registered');
    expect(client.query).toHaveBeenCalledTimes(1);
    expect(client.query.mock.calls[0][0]).toContain(
      'FROM edge_permissions WHERE code=$1',
    );
  });

  it('rejects IAM control permissions from temporary elevation', async () => {
    const client = { query: vi.fn() };
    const database = { getPool: () => ({}) };
    const repository = new PgIamAdvancedRepository(database as never);

    await expect(
      repository.privilegedRequestCreate(
        {
          requesterId: 'requester-1',
          permissionCode: 'iam:policies:manage',
          justification: 'Temporary operational access',
        },
        client,
      ),
    ).rejects.toThrow('Permission cannot be requested for temporary elevation');
    expect(client.query).not.toHaveBeenCalled();
  });

  it('validates and creates a request on the same transaction client', async () => {
    const client = {
      query: vi
        .fn()
        .mockResolvedValueOnce({ rows: [{ code: 'platform:tenant:read' }] })
        .mockResolvedValueOnce({
          rows: [{ id: 'request-1', permission_code: 'platform:tenant:read' }],
        }),
    };
    const database = { getPool: () => ({}) };
    const repository = new PgIamAdvancedRepository(database as never);

    await expect(
      repository.privilegedRequestCreate(
        {
          requesterId: 'requester-1',
          permissionCode: ' platform:tenant:read ',
          justification: '  Temporary operational access  ',
        },
        client,
      ),
    ).resolves.toMatchObject({ id: 'request-1' });
    expect(client.query).toHaveBeenCalledTimes(2);
    expect(client.query.mock.calls[0][1]).toEqual(['platform:tenant:read']);
    expect(client.query.mock.calls[1][1][2]).toBe('platform:tenant:read');
    expect(client.query.mock.calls[1][1][3]).toBe(
      'Temporary operational access',
    );
  });

  it('creates a scoped access review and snapshots assigned roles and assignments', async () => {
    const client = {
      query: vi
        .fn()
        .mockResolvedValueOnce({
          rows: [{ id: 'campaign-1', name: 'Quarterly access review' }],
        })
        .mockResolvedValueOnce({ rows: [], rowCount: 2 }),
    };
    const database = { getPool: () => ({}) };
    const repository = new PgIamAdvancedRepository(database as never);

    await expect(
      repository.accessReviewCreate(
        {
          name: ' Quarterly access review ',
          scope: {
            administratorIds: ['00000000-0000-4000-8000-000000000001'],
          },
          createdBy: 'creator-1',
        },
        client,
      ),
    ).resolves.toMatchObject({ id: 'campaign-1', item_count: 2 });
    expect(client.query).toHaveBeenCalledTimes(2);
    expect(client.query.mock.calls[1][0]).toContain('assignment_ids');
    expect(client.query.mock.calls[1][0]).toContain(
      'edge_administrator_group_members',
    );
    expect(client.query.mock.calls[1][1][1]).toContain('administratorIds');
  });

  it('removes only the reviewed role assignments when a reviewer decides REMOVE', async () => {
    const assignmentId = '00000000-0000-4000-8000-000000000001';
    const client = {
      query: vi
        .fn()
        .mockResolvedValueOnce({
          rows: [
            {
              administrator_id: 'administrator-1',
              assignment_ids: [assignmentId],
              created_by: 'creator-1',
            },
          ],
        })
        .mockResolvedValueOnce({ rows: [], rowCount: 1 })
        .mockResolvedValueOnce({
          rows: [{ id: 'item-1', decision: 'REMOVE' }],
        }),
    };
    const database = { getPool: () => ({}) };
    const repository = new PgIamAdvancedRepository(database as never);

    await expect(
      repository.accessReviewDecide(
        'item-1',
        'reviewer-1',
        'REMOVE',
        'Access no longer required',
        [],
        client,
      ),
    ).resolves.toMatchObject({ decision: 'REMOVE' });
    expect(client.query).toHaveBeenCalledTimes(3);
    expect(client.query.mock.calls[1][0]).toContain(
      'UPDATE edge_role_assignments',
    );
    expect(client.query.mock.calls[1][1]).toEqual([
      [assignmentId],
      'administrator-1',
    ]);
  });

  it('rejects self-review before revoking any assignments', async () => {
    const client = {
      query: vi.fn().mockResolvedValueOnce({
        rows: [
          {
            administrator_id: 'administrator-1',
            assignment_ids: ['00000000-0000-4000-8000-000000000001'],
            created_by: 'reviewer-1',
          },
        ],
      }),
    };
    const database = { getPool: () => ({}) };
    const repository = new PgIamAdvancedRepository(database as never);

    await expect(
      repository.accessReviewDecide(
        'item-1',
        'reviewer-1',
        'REMOVE',
        'Access no longer required',
        [],
        client,
      ),
    ).rejects.toThrow(
      'Campaign creators cannot approve their own access review',
    );
    expect(client.query).toHaveBeenCalledTimes(1);
  });
});
