import { describe, expect, it } from 'vitest';
import { WorkspaceSessionStatus } from '../../domain/session/workspace-session.entity.js';
import { toSecuritySessionDto } from './security.controller.js';

describe('toSecuritySessionDto', () => {
  it('omits the session token hash from API responses', () => {
    const dto = toSecuritySessionDto({
      id: 'session-id',
      administratorId: 'administrator-id',
      membershipId: 'membership-id',
      verticalId: 'vertical-id',
      tokenHash: 'sensitive-hash',
      status: WorkspaceSessionStatus.ACTIVE,
      expiresAt: new Date('2030-01-01T00:00:00.000Z'),
      lastRenewedAt: null,
      revokedAt: null,
      revocationReason: null,
      createdAt: new Date('2029-01-01T00:00:00.000Z'),
    });

    expect(dto).not.toHaveProperty('tokenHash');
    expect(dto).toMatchObject({
      id: 'session-id',
      administratorId: 'administrator-id',
      membershipId: 'membership-id',
      verticalId: 'vertical-id',
      status: WorkspaceSessionStatus.ACTIVE,
    });
  });
});
