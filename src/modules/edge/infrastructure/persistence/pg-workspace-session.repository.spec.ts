import { describe, expect, it, vi } from 'vitest';
import { PgWorkspaceSessionRepository } from './pg-workspace-session.repository.js';

describe('PgWorkspaceSessionRepository activity evidence', () => {
  it('stores bounded connection metadata when creating a workspace session', async () => {
    const pool = {
      query: vi.fn().mockResolvedValue({
        rows: [
          {
            id: 'session-1',
            administrator_id: 'admin-1',
            membership_id: 'membership-1',
            vertical_id: 'vertical-1',
            token_hash: 'hash',
            status: 'ACTIVE',
            expires_at: new Date('2030-01-01T00:00:00Z'),
            last_renewed_at: null,
            revoked_at: null,
            revocation_reason: null,
            ip_address: '127.0.0.1',
            user_agent: 'Browser/1',
            device_name: null,
            last_seen_at: new Date('2029-01-01T00:00:00Z'),
            created_at: new Date('2029-01-01T00:00:00Z'),
          },
        ],
      }),
    };
    const repository = new PgWorkspaceSessionRepository({
      getPool: () => pool,
    } as never);

    await expect(
      repository.create({
        administratorId: 'admin-1',
        membershipId: 'membership-1',
        verticalId: 'vertical-1',
        tokenHash: 'hash',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        ipAddress: '127.0.0.1',
        userAgent: 'Browser/1',
      }),
    ).resolves.toMatchObject({
      ipAddress: '127.0.0.1',
      userAgent: 'Browser/1',
    });
    expect(pool.query.mock.calls[0][0]).toContain(
      'ip_address, user_agent, device_name, last_seen_at',
    );
    expect(pool.query.mock.calls[0][1].slice(6)).toEqual([
      '127.0.0.1',
      'Browser/1',
      null,
    ]);
  });

  it('records last activity with a server-side five-minute write throttle', async () => {
    const pool = { query: vi.fn().mockResolvedValue({ rows: [], rowCount: 1 }) };
    const repository = new PgWorkspaceSessionRepository({
      getPool: () => pool,
    } as never);

    await repository.recordActivity('session-1', {
      ipAddress: '203.0.113.8',
      userAgent: 'Browser/1',
    });

    expect(pool.query.mock.calls[0][0]).toContain(
      "last_seen_at<=NOW()-INTERVAL '5 minutes'",
    );
    expect(pool.query.mock.calls[0][0]).toContain("status='ACTIVE'");
    expect(pool.query.mock.calls[0][1]).toEqual([
      'session-1',
      '203.0.113.8',
      'Browser/1',
      null,
    ]);
  });
});
