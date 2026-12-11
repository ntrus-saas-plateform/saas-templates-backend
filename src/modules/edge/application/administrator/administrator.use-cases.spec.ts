import { describe, expect, it, vi } from 'vitest';
import { ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  AcceptInvitationUseCase,
  DeactivateAdministratorUseCase,
  ExportAdministratorDirectoryUseCase,
  InviteAdministratorUseCase,
  RevokeAdministratorInvitationUseCase,
  ResendAdministratorInvitationUseCase,
  UpdateAdministratorProfileUseCase,
} from './administrator.use-cases.js';
import { EdgeInvitationStatus } from '../../domain/invitation/edge-invitation.entity.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';
import { PlatformAdministratorStatus } from '../../domain/administrator/platform-administrator.entity.js';

describe('InviteAdministratorUseCase', () => {
  it('rejects invitations that would grant permissions the actor does not hold', async () => {
    const roles = {
      findRoleByCode: vi.fn().mockResolvedValue({
        id: 'role-global',
        code: 'SUPPORT_ANALYST',
        scope: EdgeRoleScope.GLOBAL,
        isActive: true,
        permissionCodes: ['platform:administrators:deactivate'],
      }),
      listActiveAssignmentsForAdministrator: vi
        .fn()
        .mockResolvedValue([{ id: 'assignment' }]),
      findPermissionCodesByRoleIds: vi.fn().mockResolvedValue([]),
    };
    const administrators = { findByEmail: vi.fn(), create: vi.fn() };
    const invitations = { create: vi.fn() };
    const useCase = new InviteAdministratorUseCase(
      administrators as never,
      invitations as never,
      {} as never,
      roles as never,
      {} as never,
      {} as never,
      {} as never,
      72,
      'https://edge.example.com/edge',
      {} as never,
    );

    await expect(
      useCase.execute({
        actorId: 'actor-1',
        email: 'new@example.com',
        displayName: 'New Administrator',
        roleCodes: ['SUPPORT_ANALYST'],
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
    expect(administrators.create).not.toHaveBeenCalled();
    expect(invitations.create).not.toHaveBeenCalled();
  });
});

describe('AcceptInvitationUseCase', () => {
  it('requires a verified email matching the invitation before linking an identity', async () => {
    const invitations = {
      findByTokenHash: vi.fn().mockResolvedValue({
        id: 'invitation-1',
        email: 'invited@example.com',
        invitedBy: 'actor-1',
        tokenHash: 'hashed',
        status: EdgeInvitationStatus.PENDING,
        expiresAt: new Date(Date.now() + 60_000),
        acceptedAt: null,
        verticalIds: [],
        roleCodes: [],
      }),
      updateStatus: vi.fn(),
    };
    const administrators = { findByEmail: vi.fn(), create: vi.fn() };
    const useCase = new AcceptInvitationUseCase(
      administrators as never,
      invitations as never,
      {} as never,
      {} as never,
      {} as never,
      {
        inTransaction: (
          operation: (transaction: unknown) => Promise<unknown>,
        ) => operation({}),
      } as never,
    );

    await expect(
      useCase.execute({
        token: 'invitation-token',
        externalIdentityId: 'keycloak-user',
        email: 'attacker@example.com',
        emailVerified: true,
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
    expect(administrators.create).not.toHaveBeenCalled();
    expect(invitations.updateStatus).not.toHaveBeenCalled();
  });

  it('does not trust an unverified Keycloak email', async () => {
    const invitations = {
      findByTokenHash: vi.fn().mockResolvedValue({
        id: 'invitation-1',
        email: 'invited@example.com',
        status: EdgeInvitationStatus.PENDING,
        expiresAt: new Date(Date.now() + 60_000),
        verticalIds: [],
        roleCodes: [],
      }),
    };
    const useCase = new AcceptInvitationUseCase(
      { findByEmail: vi.fn() } as never,
      invitations as never,
      {} as never,
      {} as never,
      {} as never,
      {
        inTransaction: (
          operation: (transaction: unknown) => Promise<unknown>,
        ) => operation({}),
      } as never,
    );

    await expect(
      useCase.execute({
        token: 'invitation-token',
        externalIdentityId: 'keycloak-user',
        email: 'invited@example.com',
        emailVerified: false,
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
  });

  it('rejects expired invitations before changing administrator access', async () => {
    const invitations = {
      findByTokenHash: vi.fn().mockResolvedValue({
        id: 'invitation-1',
        email: 'invited@example.com',
        invitedBy: 'actor-1',
        status: EdgeInvitationStatus.PENDING,
        expiresAt: new Date(Date.now() - 60_000),
        verticalIds: [],
        roleCodes: [],
      }),
    };
    const administrators = { findByEmail: vi.fn() };
    const useCase = new AcceptInvitationUseCase(
      administrators as never,
      invitations as never,
      {} as never,
      {} as never,
      {} as never,
      {
        inTransaction: (
          operation: (transaction: unknown) => Promise<unknown>,
        ) => operation({}),
      } as never,
    );

    await expect(
      useCase.execute({
        token: 'invitation-token',
        externalIdentityId: 'keycloak-user',
        email: 'invited@example.com',
        emailVerified: true,
      }),
    ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });
    expect(administrators.findByEmail).not.toHaveBeenCalled();
  });

  it('commits administrator activation and invitation acceptance in one transaction', async () => {
    const transaction = {};
    const invitation = {
      id: 'invitation-1',
      email: 'invited@example.com',
      invitedBy: 'actor-1',
      status: EdgeInvitationStatus.PENDING,
      expiresAt: new Date(Date.now() + 60_000),
      verticalIds: [],
      roleCodes: [],
    };
    const activeAdministrator = {
      id: 'administrator-1',
      email: invitation.email,
      status: PlatformAdministratorStatus.ACTIVE,
    };
    const invitations = {
      findByTokenHash: vi.fn().mockResolvedValue(invitation),
      updateStatus: vi.fn().mockResolvedValue(undefined),
    };
    const administrators = {
      findByEmail: vi.fn().mockResolvedValue({
        ...activeAdministrator,
        status: PlatformAdministratorStatus.INVITATION_PENDING,
      }),
      updateStatus: vi.fn().mockResolvedValue(activeAdministrator),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const transactions = {
      inTransaction: vi.fn((operation) => operation(transaction)),
    };
    const useCase = new AcceptInvitationUseCase(
      administrators as never,
      invitations as never,
      {} as never,
      {} as never,
      audit as never,
      transactions as never,
    );

    await expect(
      useCase.execute({
        token: 'invitation-token',
        externalIdentityId: 'keycloak-user',
        email: invitation.email,
        emailVerified: true,
      }),
    ).resolves.toMatchObject({ id: activeAdministrator.id });

    expect(invitations.findByTokenHash).toHaveBeenCalledWith(
      expect.any(String),
      transaction,
    );
    expect(administrators.updateStatus).toHaveBeenCalledWith(
      activeAdministrator.id,
      PlatformAdministratorStatus.ACTIVE,
      expect.objectContaining({ externalIdentityId: 'keycloak-user' }),
      transaction,
    );
    expect(invitations.updateStatus).toHaveBeenCalledWith(
      invitation.id,
      EdgeInvitationStatus.ACCEPTED,
      expect.objectContaining({ workflowState: 'ACCEPTED' }),
      transaction,
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'edge.invitation.accepted' }),
      transaction,
    );
  });
});

describe('ResendAdministratorInvitationUseCase', () => {
  it('does not rotate or send when another delivery lease is active', async () => {
    const invitations = {
      findById: vi.fn().mockResolvedValue({
        id: 'invitation-1',
        email: 'invited@example.com',
        status: EdgeInvitationStatus.PENDING,
      }),
      rotateForResend: vi.fn().mockResolvedValue(null),
    };
    const identityAdmin = { provisionInvitedIdentity: vi.fn() };
    const useCase = new ResendAdministratorInvitationUseCase(
      {
        findByEmail: vi.fn().mockResolvedValue({
          id: 'administrator-1',
          status: PlatformAdministratorStatus.INVITATION_PENDING,
        }),
      } as never,
      invitations as never,
      identityAdmin as never,
      {} as never,
      {} as never,
      72,
      'https://edge.example.com/edge',
    );

    await expect(
      useCase.execute({ id: 'invitation-1', actorId: 'actor-1' }),
    ).rejects.toMatchObject({ code: ErrorCode.CONFLICT });
    expect(invitations.rotateForResend).toHaveBeenCalledOnce();
    expect(identityAdmin.provisionInvitedIdentity).not.toHaveBeenCalled();
  });
});

describe('RevokeAdministratorInvitationUseCase', () => {
  it('revokes the invitation, blocks the Edge account, and disables Keycloak', async () => {
    const transaction = {};
    const invitation = {
      id: 'invitation-1',
      email: 'invited@example.com',
      status: EdgeInvitationStatus.REVOKED,
    };
    const administrator = {
      id: 'administrator-1',
      email: invitation.email,
      externalIdentityId: 'keycloak-user',
      status: PlatformAdministratorStatus.INVITATION_PENDING,
    };
    const invitations = {
      revokePending: vi.fn().mockResolvedValue(invitation),
    };
    const administrators = {
      findByEmail: vi.fn().mockResolvedValue(administrator),
      updateStatus: vi.fn().mockResolvedValue({
        ...administrator,
        status: PlatformAdministratorStatus.INVITED,
      }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const transactions = {
      inTransaction: vi.fn((operation) => operation(transaction)),
    };
    const identityAdmin = {
      setIdentityEnabled: vi.fn().mockResolvedValue(undefined),
    };
    const useCase = new RevokeAdministratorInvitationUseCase(
      administrators as never,
      invitations as never,
      identityAdmin as never,
      audit as never,
      transactions as never,
    );

    await expect(
      useCase.execute({ id: invitation.id, actorId: 'actor-1' }),
    ).resolves.toMatchObject({ id: invitation.id });

    expect(invitations.revokePending).toHaveBeenCalledWith(
      invitation.id,
      transaction,
    );
    expect(administrators.updateStatus).toHaveBeenCalledWith(
      administrator.id,
      PlatformAdministratorStatus.INVITED,
      expect.objectContaining({ updatedBy: 'actor-1' }),
      transaction,
    );
    expect(identityAdmin.setIdentityEnabled).toHaveBeenCalledWith(
      'keycloak-user',
      false,
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.administrator.invitation_revoked',
      }),
      transaction,
    );
  });
});

describe('UpdateAdministratorProfileUseCase', () => {
  it('updates the profile and records a redacted audit diff in one transaction', async () => {
    const transaction = {};
    const current = {
      id: 'admin-1',
      displayName: 'Old name',
      preferredLanguage: 'en',
      timezone: 'UTC',
      profilePictureRef: 'old-picture-ref',
    };
    const administrators = {
      findById: vi.fn().mockResolvedValue(current),
      updateProfile: vi.fn().mockResolvedValue({
        ...current,
        displayName: 'New name',
        profilePictureRef: 'new-picture-ref',
      }),
    };
    const audit = { create: vi.fn() };
    const transactions = {
      inTransaction: vi.fn((operation) => operation(transaction)),
    };
    const useCase = new UpdateAdministratorProfileUseCase(
      administrators as never,
      audit as never,
      transactions as never,
    );

    await useCase.execute({
      id: 'admin-1',
      actorId: 'actor-1',
      displayName: ' New name ',
      profilePictureRef: 'new-picture-ref',
    });

    expect(administrators.findById).toHaveBeenCalledWith(
      'admin-1',
      transaction,
    );
    expect(administrators.updateProfile).toHaveBeenCalledWith(
      'admin-1',
      expect.objectContaining({ displayName: 'New name' }),
      transaction,
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.administrator.profile_updated',
        subjectId: 'admin-1',
        details: {
          changes: {
            displayName: { from: 'Old name', to: 'New name' },
            profilePictureRef: { changed: true },
          },
        },
      }),
      transaction,
    );
  });

  it('rejects empty updates before opening a transaction', async () => {
    const transactions = { inTransaction: vi.fn() };
    const useCase = new UpdateAdministratorProfileUseCase(
      {} as never,
      {} as never,
      transactions as never,
    );

    await expect(
      useCase.execute({ id: 'admin-1', actorId: 'actor-1' }),
    ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });
    expect(transactions.inTransaction).not.toHaveBeenCalled();
  });
});

describe('ExportAdministratorDirectoryUseCase', () => {
  it('caps exports, audits the action transactionally, and omits search terms from the audit', async () => {
    const transaction = {};
    const administrator = { id: 'administrator-1' };
    const administrators = {
      list: vi.fn().mockResolvedValue({
        items: [administrator],
        total: 6_000,
      }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const transactions = {
      inTransaction: vi.fn((operation) => operation(transaction)),
    };
    const useCase = new ExportAdministratorDirectoryUseCase(
      administrators as never,
      audit as never,
      transactions as never,
    );

    const result = await useCase.execute({
      actorId: 'actor-1',
      filters: {
        search: 'private-email@example.com',
        status: PlatformAdministratorStatus.ACTIVE,
      },
    });

    expect(result.truncated).toBe(true);
    expect(administrators.list).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        limit: 5_000,
        search: 'private-email@example.com',
      }),
      transaction,
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.administrator.directory_exported',
        actorId: 'actor-1',
        details: expect.objectContaining({
          exportedCount: 1,
          matchingCount: 6_000,
          truncated: true,
        }),
      }),
      transaction,
    );
    const auditInput = audit.create.mock.calls[0][0];
    expect(JSON.stringify(auditInput)).not.toContain(
      'private-email@example.com',
    );
  });
});

describe('DeactivateAdministratorUseCase', () => {
  const pendingAdministrator = {
    id: 'administrator-1',
    externalIdentityId: 'keycloak-user-1',
    status: PlatformAdministratorStatus.DEACTIVATION_PENDING,
    suspensionReason: 'offboarding',
  };

  it('keeps the account pending and fails closed when Keycloak cannot be disabled', async () => {
    const administrators = {
      findById: vi.fn().mockResolvedValue({
        ...pendingAdministrator,
        status: PlatformAdministratorStatus.ACTIVE,
      }),
      updateStatus: vi.fn().mockResolvedValue(pendingAdministrator),
    };
    const identityError = new Error('Keycloak unavailable');
    const identityAdmin = {
      setIdentityEnabled: vi.fn().mockRejectedValue(identityError),
    };
    const audit = { create: vi.fn() };
    const useCase = new DeactivateAdministratorUseCase(
      administrators as never,
      {
        revokeAllForAdministrator: vi.fn().mockResolvedValue(undefined),
      } as never,
      audit as never,
      identityAdmin as never,
    );

    await expect(
      useCase.execute({ id: 'administrator-1', actorId: 'actor-1' }),
    ).rejects.toBe(identityError);
    expect(administrators.updateStatus).toHaveBeenCalledTimes(1);
    expect(administrators.updateStatus).toHaveBeenCalledWith(
      'administrator-1',
      PlatformAdministratorStatus.DEACTIVATION_PENDING,
      expect.objectContaining({ updatedBy: 'actor-1' }),
    );
    expect(audit.create).not.toHaveBeenCalled();
  });

  it('retries a pending deactivation and marks the account deactivated after Keycloak succeeds', async () => {
    const deactivatedAdministrator = {
      ...pendingAdministrator,
      status: PlatformAdministratorStatus.DEACTIVATED,
    };
    const administrators = {
      findById: vi.fn().mockResolvedValue(pendingAdministrator),
      updateStatus: vi.fn().mockResolvedValue(deactivatedAdministrator),
    };
    const sessions = { revokeAllForAdministrator: vi.fn() };
    const identityAdmin = {
      setIdentityEnabled: vi.fn().mockResolvedValue(undefined),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const useCase = new DeactivateAdministratorUseCase(
      administrators as never,
      sessions as never,
      audit as never,
      identityAdmin as never,
    );

    await expect(
      useCase.execute({ id: 'administrator-1', actorId: 'actor-1' }),
    ).resolves.toEqual(deactivatedAdministrator);

    expect(identityAdmin.setIdentityEnabled).toHaveBeenCalledWith(
      'keycloak-user-1',
      false,
    );
    expect(administrators.updateStatus).toHaveBeenCalledWith(
      'administrator-1',
      PlatformAdministratorStatus.DEACTIVATED,
      expect.objectContaining({ updatedBy: 'actor-1' }),
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.administrator.deactivated',
        subjectId: 'administrator-1',
      }),
    );
  });
});
