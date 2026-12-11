import { randomUUID } from 'node:crypto';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import {
  assertAdministratorTransition,
  PlatformAdministratorStatus,
  PlatformAdministratorIdentityType,
  type PlatformAdministrator,
} from '../../domain/administrator/platform-administrator.entity.js';
import type { AdministratorRepositoryPort } from '../../domain/ports/administrator-repository.port.js';
import type { InvitationRepositoryPort } from '../../domain/ports/invitation-repository.port.js';
import type { MembershipRepositoryPort } from '../../domain/ports/membership-repository.port.js';
import type { RoleRepositoryPort } from '../../domain/ports/role-repository.port.js';
import type { WorkspaceSessionRepositoryPort } from '../../domain/ports/workspace-session-repository.port.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type { EdgeTransactionRunnerPort } from '../../domain/ports/transaction-runner.port.js';
import type { EdgeIdentityAdminPort } from '../../domain/ports/edge-identity-admin.port.js';
import type { VerticalRepositoryPort } from '../../domain/ports/vertical-repository.port.js';
import {
  EdgeInvitationStatus,
  generateInvitationToken,
  hashInvitationToken,
  isInvitationUsable,
  markInvitationAccepted,
} from '../../domain/invitation/edge-invitation.entity.js';
import { MembershipStatus } from '../../domain/membership/vertical-membership.entity.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';
import { VerticalStatus } from '../../domain/vertical/vertical.entity.js';

export class InviteAdministratorUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly invitations: InvitationRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly roles: RoleRepositoryPort,
    private readonly memberships: MembershipRepositoryPort,
    private readonly verticals: VerticalRepositoryPort,
    private readonly identityAdmin: EdgeIdentityAdminPort,
    private readonly invitationTtlHours: number,
    private readonly publicEdgeAppUrl: string,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}

  async execute(input: {
    actorId: string;
    email: string;
    displayName: string;
    verticalIds?: readonly string[];
    roleCodes?: readonly string[];
    expiresAt?: string;
  }): Promise<{ administrator: PlatformAdministrator; invitationId: string }> {
    const email = input.email.trim().toLowerCase();
    const displayName = input.displayName.trim();
    const verticalIds = [...new Set(input.verticalIds ?? [])];
    const roleCodes = [
      ...new Set(input.roleCodes ?? ['EDGE_PLATFORM_OPERATOR']),
    ];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'A valid email address is required',
      );
    }
    if (!displayName) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Administrator name is required',
      );
    }
    if (!roleCodes.length) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'At least one role is required',
      );
    }
    const selectedRoles = await Promise.all(
      roleCodes.map((code) => this.roles.findRoleByCode(code)),
    );
    if (selectedRoles.some((role) => !role || !role.isActive)) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'One or more selected roles do not exist or are inactive',
      );
    }
    const globalAssignments =
      await this.roles.listActiveAssignmentsForAdministrator(
        input.actorId,
        null,
      );
    if (
      selectedRoles.some((role) => role?.scope === EdgeRoleScope.GLOBAL) &&
      !globalAssignments.length
    ) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'Vertical administrators cannot invite global administrators',
      );
    }
    const actorHasGlobalRole = globalAssignments.length > 0;
    const globalPermissions = actorHasGlobalRole
      ? await this.roles.findPermissionCodesByRoleIds([
          ...new Set(globalAssignments.map((assignment) => assignment.roleId)),
        ])
      : [];
    const globalPermissionSet = new Set(globalPermissions);
    for (const role of selectedRoles) {
      if (!role) continue;
      if (role.scope === EdgeRoleScope.GLOBAL) {
        const unheld = role.permissionCodes.filter(
          (permission) => !globalPermissionSet.has(permission),
        );
        if (unheld.length) {
          throw new DomainError(
            ErrorCode.FORBIDDEN,
            'Administrators cannot invite identities with global permissions they do not hold',
            unheld.map((code) => ({ code })),
          );
        }
      } else {
        for (const verticalId of verticalIds) {
          const targetAssignments =
            await this.roles.listActiveAssignmentsForAdministrator(
              input.actorId,
              verticalId,
            );
          const targetPermissions = new Set(
            await this.roles.findPermissionCodesByRoleIds([
              ...new Set(
                targetAssignments.map((assignment) => assignment.roleId),
              ),
            ]),
          );
          const unheld = role.permissionCodes.filter(
            (permission) => !targetPermissions.has(permission),
          );
          if (unheld.length) {
            throw new DomainError(
              ErrorCode.FORBIDDEN,
              'Administrators cannot invite identities with vertical permissions they do not hold',
              unheld.map((code) => ({ code, verticalId })),
            );
          }
        }
      }
    }
    for (const verticalId of verticalIds) {
      const vertical = await this.verticals.findById(verticalId);
      if (
        !vertical ||
        ![VerticalStatus.ACTIVE, VerticalStatus.READY_FOR_ACTIVATION].includes(
          vertical.status,
        )
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          `Vertical is not available for administrator access: ${verticalId}`,
        );
      }
      if (!actorHasGlobalRole) {
        const membership = await this.memberships.findByAdminAndVertical(
          input.actorId,
          verticalId,
        );
        if (!membership || membership.status !== MembershipStatus.ACTIVE) {
          throw new DomainError(
            ErrorCode.FORBIDDEN,
            'Vertical administrators may invite users only to their active vertical memberships',
            [{ verticalId }],
          );
        }
      }
    }
    if (
      selectedRoles.some((role) => role?.scope === EdgeRoleScope.VERTICAL) &&
      !verticalIds.length
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Vertical roles require at least one vertical',
      );
    }
    const { token, tokenHash } = generateInvitationToken();
    const expiresAt = input.expiresAt
      ? new Date(input.expiresAt)
      : new Date(Date.now() + this.invitationTtlHours * 60 * 60 * 1000);
    if (Number.isNaN(expiresAt.getTime()) || expiresAt <= new Date()) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Invitation expiration must be a future valid ISO date',
      );
    }
    let administrator: PlatformAdministrator;
    let invitation: Awaited<ReturnType<InvitationRepositoryPort['create']>>;
    try {
      ({ administrator, invitation } = await this.transactions.inTransaction(
        async (transaction) => {
          const now = new Date();
          const existingInvitations = await this.invitations.listPendingByEmail(
            email,
            transaction,
          );
          if (
            existingInvitations.some((item) => isInvitationUsable(item, now))
          ) {
            throw new DomainError(
              ErrorCode.CONFLICT,
              'A pending invitation already exists; resend that invitation instead',
            );
          }
          for (const expired of existingInvitations) {
            await this.invitations.updateStatus(
              expired.id,
              EdgeInvitationStatus.EXPIRED,
              { workflowState: 'EXPIRED' },
              transaction,
            );
            await this.audit.create(
              {
                eventType: 'edge.invitation.expired',
                actorId: input.actorId,
                subjectType: 'invitation',
                subjectId: expired.id,
                details: { reason: 'expired-before-reinvite' },
              },
              transaction,
            );
          }

          let currentAdministrator = await this.administrators.findByEmail(
            email,
            transaction,
          );
          if (!currentAdministrator) {
            currentAdministrator = await this.administrators.create(
              {
                externalIdentityId: `pending:${randomUUID()}`,
                email,
                displayName,
                status: PlatformAdministratorStatus.INVITATION_PENDING,
                createdBy: input.actorId,
              },
              transaction,
            );
          } else if (
            currentAdministrator.status !==
              PlatformAdministratorStatus.INVITED &&
            currentAdministrator.status !==
              PlatformAdministratorStatus.INVITATION_PENDING
          ) {
            throw new DomainError(
              ErrorCode.CONFLICT,
              'Administrator already exists for email',
            );
          } else if (
            currentAdministrator.status === PlatformAdministratorStatus.INVITED
          ) {
            assertAdministratorTransition(
              currentAdministrator.status,
              PlatformAdministratorStatus.INVITATION_PENDING,
            );
            currentAdministrator = await this.administrators.updateStatus(
              currentAdministrator.id,
              PlatformAdministratorStatus.INVITATION_PENDING,
              { updatedBy: input.actorId },
              transaction,
            );
          }

          const createdInvitation = await this.invitations.create(
            {
              email,
              invitedBy: input.actorId,
              tokenHash,
              expiresAt,
              verticalIds,
              roleCodes,
              workflowState: 'PROVISIONING',
              deliveryStatus: 'PENDING',
            },
            transaction,
          );
          return {
            administrator: currentAdministrator,
            invitation: createdInvitation,
          };
        },
      ));
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'A pending invitation already exists; resend that invitation instead',
        );
      }
      throw error;
    }

    const invitationUrl = new URL(this.publicEdgeAppUrl);
    invitationUrl.pathname = `${invitationUrl.pathname.replace(/\/+$/, '')}/accept-invitation`;
    invitationUrl.searchParams.set('token', token);

    let externalIdentityId: string;
    try {
      externalIdentityId = await this.identityAdmin.provisionInvitedIdentity({
        email,
        displayName,
        invitationUrl: invitationUrl.toString(),
        lifespanSeconds: this.invitationTtlHours * 60 * 60,
      });
    } catch (error) {
      try {
        await this.transactions.inTransaction(async (transaction) => {
          const failed = await this.invitations.markDelivery(
            invitation.id,
            tokenHash,
            'FAILED',
            'DELIVERY_FAILED',
            transaction,
          );
          if (failed) {
            await this.audit.create(
              {
                eventType: 'edge.administrator.invitation_delivery_failed',
                actorId: input.actorId,
                subjectType: 'administrator',
                subjectId: administrator.id,
                details: { invitationId: invitation.id },
              },
              transaction,
            );
          }
        });
      } catch (recordingError) {
        throw new AggregateError(
          [error, recordingError],
          'Invitation delivery failed and the failure could not be recorded',
        );
      }
      throw error;
    }

    administrator = await this.transactions.inTransaction(
      async (transaction) => {
        const delivered = await this.invitations.markDelivery(
          invitation.id,
          tokenHash,
          'SENT',
          'DELIVERED',
          transaction,
        );
        if (!delivered) {
          throw new DomainError(
            ErrorCode.CONFLICT,
            'Invitation was revoked or replaced while identity delivery was in progress',
          );
        }
        const updatedAdministrator = await this.administrators.updateStatus(
          administrator.id,
          PlatformAdministratorStatus.INVITATION_PENDING,
          {
            externalIdentityId,
            updatedBy: input.actorId,
          },
          transaction,
        );
        await this.audit.create(
          {
            eventType: 'edge.administrator.invited',
            actorId: input.actorId,
            subjectType: 'administrator',
            subjectId: administrator.id,
            details: { invitationId: invitation.id },
          },
          transaction,
        );
        return updatedAdministrator;
      },
    );

    return { administrator, invitationId: invitation.id };
  }
}

export class ListAdministratorInvitationsUseCase {
  constructor(private readonly invitations: InvitationRepositoryPort) {}

  async execute(input: {
    page: number;
    limit: number;
    status?: EdgeInvitationStatus;
  }) {
    return this.invitations.list(input);
  }
}

export class ResendAdministratorInvitationUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly invitations: InvitationRepositoryPort,
    private readonly identityAdmin: EdgeIdentityAdminPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
    private readonly invitationTtlHours: number,
    private readonly publicEdgeAppUrl: string,
  ) {}

  async execute(input: { id: string; actorId: string }) {
    const invitation = await this.invitations.findById(input.id);
    if (!invitation) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Invitation not found',
      );
    }
    if (invitation.status !== EdgeInvitationStatus.PENDING) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Only pending invitations can be resent',
      );
    }
    const administrator = await this.administrators.findByEmail(
      invitation.email,
    );
    if (
      !administrator ||
      administrator.status !== PlatformAdministratorStatus.INVITATION_PENDING
    ) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'The administrator is no longer in the invitation onboarding state',
      );
    }

    const { token, tokenHash } = generateInvitationToken();
    const expiresAt = new Date(
      Date.now() + this.invitationTtlHours * 60 * 60 * 1000,
    );
    const rotated = await this.invitations.rotateForResend(
      invitation.id,
      tokenHash,
      expiresAt,
    );
    if (!rotated) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Invitation delivery is already in progress or its state has changed',
      );
    }

    const invitationUrl = new URL(this.publicEdgeAppUrl);
    invitationUrl.pathname = `${invitationUrl.pathname.replace(/\/+$/, '')}/accept-invitation`;
    invitationUrl.searchParams.set('token', token);

    let externalIdentityId: string;
    try {
      externalIdentityId = await this.identityAdmin.provisionInvitedIdentity({
        email: invitation.email,
        displayName: administrator.displayName,
        invitationUrl: invitationUrl.toString(),
        lifespanSeconds: this.invitationTtlHours * 60 * 60,
      });
    } catch (error) {
      try {
        await this.transactions.inTransaction(async (transaction) => {
          const failed = await this.invitations.markDelivery(
            invitation.id,
            tokenHash,
            'FAILED',
            'RESEND_FAILED',
            transaction,
          );
          if (failed) {
            await this.audit.create(
              {
                eventType: 'edge.administrator.invitation_delivery_failed',
                actorId: input.actorId,
                subjectType: 'invitation',
                subjectId: invitation.id,
                details: { operation: 'resend' },
              },
              transaction,
            );
          }
        });
      } catch (recordingError) {
        throw new AggregateError(
          [error, recordingError],
          'Invitation resend failed and its failure could not be recorded',
        );
      }
      throw error;
    }

    return this.transactions.inTransaction(async (transaction) => {
      const delivered = await this.invitations.markDelivery(
        invitation.id,
        tokenHash,
        'SENT',
        'DELIVERED',
        transaction,
      );
      if (!delivered) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Invitation was revoked or replaced while resend was in progress',
        );
      }
      await this.administrators.updateStatus(
        administrator.id,
        PlatformAdministratorStatus.INVITATION_PENDING,
        { externalIdentityId, updatedBy: input.actorId },
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.administrator.invitation_resent',
          actorId: input.actorId,
          subjectType: 'invitation',
          subjectId: invitation.id,
          details: { expiresAt: expiresAt.toISOString() },
        },
        transaction,
      );
      return delivered;
    });
  }
}

export class RevokeAdministratorInvitationUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly invitations: InvitationRepositoryPort,
    private readonly identityAdmin: EdgeIdentityAdminPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}

  async execute(input: { id: string; actorId: string }) {
    const result = await this.transactions.inTransaction(
      async (transaction) => {
        const invitation = await this.invitations.revokePending(
          input.id,
          transaction,
        );
        if (!invitation) {
          throw new DomainError(
            ErrorCode.CONFLICT,
            'Invitation is no longer pending and cannot be revoked',
          );
        }
        const administrator = await this.administrators.findByEmail(
          invitation.email,
          transaction,
        );
        if (
          !administrator ||
          administrator.status !==
            PlatformAdministratorStatus.INVITATION_PENDING
        ) {
          throw new DomainError(
            ErrorCode.CONFLICT,
            'The administrator is no longer in the invitation onboarding state',
          );
        }
        assertAdministratorTransition(
          administrator.status,
          PlatformAdministratorStatus.INVITED,
        );
        await this.administrators.updateStatus(
          administrator.id,
          PlatformAdministratorStatus.INVITED,
          { updatedBy: input.actorId },
          transaction,
        );
        await this.audit.create(
          {
            eventType: 'edge.administrator.invitation_revoked',
            actorId: input.actorId,
            subjectType: 'invitation',
            subjectId: invitation.id,
            details: { administratorId: administrator.id },
          },
          transaction,
        );
        return { invitation, administrator };
      },
    );

    if (!result.administrator.externalIdentityId.startsWith('pending:')) {
      try {
        await this.identityAdmin.setIdentityEnabled(
          result.administrator.externalIdentityId,
          false,
        );
      } catch (error) {
        await this.audit.create({
          eventType: 'edge.administrator.invitation_identity_disable_failed',
          actorId: input.actorId,
          subjectType: 'invitation',
          subjectId: result.invitation.id,
          details: { administratorId: result.administrator.id },
        });
        throw error;
      }
    }
    return result.invitation;
  }
}

export class AcceptInvitationUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly invitations: InvitationRepositoryPort,
    private readonly memberships: MembershipRepositoryPort,
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}

  async execute(input: {
    token: string;
    externalIdentityId: string;
    email: string;
    emailVerified: boolean;
    displayName?: string;
  }): Promise<PlatformAdministrator> {
    return this.transactions.inTransaction(async (transaction) => {
      const invitation = await this.invitations.findByTokenHash(
        hashInvitationToken(input.token),
        transaction,
      );
      if (!invitation) {
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Invitation not found',
        );
      }
      if (
        !input.emailVerified ||
        input.email.trim().toLowerCase() !==
          invitation.email.trim().toLowerCase()
      ) {
        throw new DomainError(
          ErrorCode.FORBIDDEN,
          'A verified Keycloak email matching the invitation is required',
        );
      }
      if (
        !input.externalIdentityId ||
        input.externalIdentityId.startsWith('pending:')
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'A valid Keycloak identity is required',
        );
      }
      const invitedRoles = await Promise.all(
        invitation.roleCodes.map((code) => this.roles.findRoleByCode(code)),
      );
      if (invitedRoles.some((role) => !role || !role.isActive)) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'An invited role no longer exists or is inactive',
        );
      }
      const accepted = markInvitationAccepted(invitation);

      let administrator = await this.administrators.findByEmail(
        invitation.email,
        transaction,
      );
      if (!administrator) {
        administrator = await this.administrators.create(
          {
            externalIdentityId: input.externalIdentityId,
            email: invitation.email,
            displayName: input.displayName ?? invitation.email,
            status: PlatformAdministratorStatus.ACTIVE,
            emailVerified: true,
          },
          transaction,
        );
      } else {
        assertAdministratorTransition(
          administrator.status,
          PlatformAdministratorStatus.ACTIVE,
        );
        administrator = await this.administrators.updateStatus(
          administrator.id,
          PlatformAdministratorStatus.ACTIVE,
          {
            externalIdentityId: input.externalIdentityId,
            emailVerified: true,
            lastSuccessfulAccessAt: new Date(),
          },
          transaction,
        );
        if (input.displayName?.trim()) {
          administrator = await this.administrators.updateProfile(
            administrator.id,
            {
              displayName: input.displayName.trim(),
              updatedBy: administrator.id,
            },
            transaction,
          );
        }
      }

      for (const role of invitedRoles) {
        if (!role) continue;
        if (role.scope === EdgeRoleScope.GLOBAL) {
          await this.roles.createAssignment(
            {
              administratorId: administrator.id,
              roleId: role.id,
              assignedBy: invitation.invitedBy,
            },
            transaction,
          );
        }
      }

      for (const verticalId of invitation.verticalIds) {
        const existing = await this.memberships.findByAdminAndVertical(
          administrator.id,
          verticalId,
          transaction,
        );
        let membership = existing;
        if (!membership) {
          membership = await this.memberships.create(
            {
              administratorId: administrator.id,
              verticalId,
              status: MembershipStatus.ACTIVE,
              invitationId: invitation.id,
              invitedBy: invitation.invitedBy,
              reason: 'invitation-accept',
            },
            transaction,
          );
          membership = await this.memberships.updateStatus(
            membership.id,
            MembershipStatus.ACTIVE,
            { activatedAt: new Date() },
            transaction,
          );
        }
        for (const role of invitedRoles) {
          if (!role || role.scope !== EdgeRoleScope.VERTICAL) continue;
          await this.roles.createAssignment(
            {
              administratorId: administrator.id,
              membershipId: membership.id,
              roleId: role.id,
              scopeVerticalId: verticalId,
              assignedBy: invitation.invitedBy,
            },
            transaction,
          );
        }
      }

      await this.invitations.updateStatus(
        invitation.id,
        accepted.status,
        {
          acceptedAt: accepted.acceptedAt,
          workflowState: 'ACCEPTED',
        },
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.invitation.accepted',
          actorId: administrator.id,
          subjectType: 'invitation',
          subjectId: invitation.id,
        },
        transaction,
      );

      return administrator;
    });
  }
}

export class GetAdministratorMeUseCase {
  constructor(private readonly administrators: AdministratorRepositoryPort) {}

  async execute(administratorId: string): Promise<PlatformAdministrator> {
    const admin = await this.administrators.findById(administratorId);
    if (!admin)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator not found',
      );
    return admin;
  }
}

export class GetAdministratorByIdUseCase {
  constructor(private readonly administrators: AdministratorRepositoryPort) {}

  async execute(id: string): Promise<PlatformAdministrator> {
    const admin = await this.administrators.findById(id);
    if (!admin)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator not found',
      );
    return admin;
  }
}

export class ListAdministratorsUseCase {
  constructor(private readonly administrators: AdministratorRepositoryPort) {}

  async execute(input: {
    page: number;
    limit: number;
    status?: PlatformAdministratorStatus;
    search?: string;
    scope?: EdgeRoleScope;
    verticalId?: string;
    roleCode?: string;
    createdFrom?: string;
    createdTo?: string;
    lastAccessFrom?: string;
    lastAccessTo?: string;
    activityFrom?: string;
    activityTo?: string;
    sortBy?:
      | 'createdAt'
      | 'displayName'
      | 'email'
      | 'status'
      | 'lastSuccessfulAccessAt'
      | 'lastActivityAt';
    sortDirection?: 'ASC' | 'DESC';
  }) {
    return this.administrators.list(input);
  }
}

export const MAX_ADMINISTRATOR_EXPORT_ROWS = 5_000;

export type AdministratorDirectoryFilters = Omit<
  Parameters<AdministratorRepositoryPort['list']>[0],
  'page' | 'limit'
>;

export class ExportAdministratorDirectoryUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}

  async execute(input: {
    actorId: string;
    filters: AdministratorDirectoryFilters;
  }) {
    return this.transactions.inTransaction(async (transaction) => {
      const result = await this.administrators.list(
        {
          ...input.filters,
          page: 1,
          limit: MAX_ADMINISTRATOR_EXPORT_ROWS,
        },
        transaction,
      );
      const truncated = result.total > result.items.length;
      await this.audit.create(
        {
          eventType: 'edge.administrator.directory_exported',
          actorId: input.actorId,
          subjectType: 'administrator_directory',
          subjectId: null,
          details: {
            format: 'csv',
            exportedCount: result.items.length,
            matchingCount: result.total,
            truncated,
            filterNames: Object.keys(input.filters).filter(
              (key) =>
                input.filters[key as keyof AdministratorDirectoryFilters] !==
                undefined,
            ),
          },
        },
        transaction,
      );
      return { ...result, truncated };
    });
  }
}

export class UpdateAdministratorProfileUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}

  async execute(input: {
    id: string;
    actorId: string;
    displayName?: string;
    preferredLanguage?: string;
    timezone?: string;
    profilePictureRef?: string | null;
    identityType?: PlatformAdministratorIdentityType;
    department?: string | null;
    jobTitle?: string | null;
    phone?: string | null;
    managerAdministratorId?: string | null;
    accountExpiresAt?: string | null;
    administrativeNotes?: string | null;
  }): Promise<PlatformAdministrator> {
    const displayName = input.displayName?.trim();
    const preferredLanguage = input.preferredLanguage?.trim();
    const timezone = input.timezone?.trim();
    const profilePictureRef =
      typeof input.profilePictureRef === 'string'
        ? input.profilePictureRef.trim() || null
        : input.profilePictureRef;
    const department =
      input.department === undefined
        ? undefined
        : input.department?.trim() || null;
    const jobTitle =
      input.jobTitle === undefined ? undefined : input.jobTitle?.trim() || null;
    const phone =
      input.phone === undefined ? undefined : input.phone?.trim() || null;
    const administrativeNotes =
      input.administrativeNotes === undefined
        ? undefined
        : input.administrativeNotes?.trim() || null;
    const accountExpiresAt =
      input.accountExpiresAt === undefined
        ? undefined
        : input.accountExpiresAt
          ? new Date(input.accountExpiresAt)
          : null;
    if (accountExpiresAt && Number.isNaN(accountExpiresAt.getTime())) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Account expiration must be a valid ISO date',
      );
    }

    if (
      input.displayName === undefined &&
      input.preferredLanguage === undefined &&
      input.timezone === undefined &&
      input.profilePictureRef === undefined &&
      input.identityType === undefined &&
      input.department === undefined &&
      input.jobTitle === undefined &&
      input.phone === undefined &&
      input.managerAdministratorId === undefined &&
      input.accountExpiresAt === undefined &&
      input.administrativeNotes === undefined
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'At least one profile field is required',
      );
    }
    if (input.displayName !== undefined && !displayName) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Display name cannot be empty',
      );
    }
    if (input.preferredLanguage !== undefined && !preferredLanguage) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Preferred language cannot be empty',
      );
    }
    if (input.timezone !== undefined && !timezone) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Timezone cannot be empty',
      );
    }

    return this.transactions.inTransaction(async (transaction) => {
      const admin = await this.administrators.findById(input.id, transaction);
      if (!admin) {
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Administrator not found',
        );
      }
      if (
        input.managerAdministratorId &&
        input.managerAdministratorId === input.id
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'An administrator cannot be their own manager',
        );
      }
      if (
        input.identityType &&
        !Object.values(PlatformAdministratorIdentityType).includes(
          input.identityType,
        )
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Identity type is not supported',
        );
      }

      const changes: Record<string, unknown> = {};
      if (displayName !== undefined && displayName !== admin.displayName) {
        changes.displayName = { from: admin.displayName, to: displayName };
      }
      if (
        preferredLanguage !== undefined &&
        preferredLanguage !== admin.preferredLanguage
      ) {
        changes.preferredLanguage = {
          from: admin.preferredLanguage,
          to: preferredLanguage,
        };
      }
      if (timezone !== undefined && timezone !== admin.timezone) {
        changes.timezone = { from: admin.timezone, to: timezone };
      }
      if (
        profilePictureRef !== undefined &&
        profilePictureRef !== admin.profilePictureRef
      ) {
        changes.profilePictureRef = { changed: true };
      }
      if (
        input.identityType !== undefined &&
        input.identityType !== admin.identityType
      ) {
        changes.identityType = {
          from: admin.identityType,
          to: input.identityType,
        };
      }
      if (department !== undefined && department !== admin.department) {
        changes.department = { from: admin.department, to: department };
      }
      if (jobTitle !== undefined && jobTitle !== admin.jobTitle) {
        changes.jobTitle = { from: admin.jobTitle, to: jobTitle };
      }
      if (phone !== undefined && phone !== admin.phone) {
        changes.phone = { from: admin.phone, to: phone };
      }
      if (
        input.managerAdministratorId !== undefined &&
        input.managerAdministratorId !== admin.managerAdministratorId
      ) {
        changes.managerAdministratorId = {
          from: admin.managerAdministratorId,
          to: input.managerAdministratorId,
        };
      }
      if (
        accountExpiresAt !== undefined &&
        accountExpiresAt?.getTime() !== admin.accountExpiresAt?.getTime()
      ) {
        changes.accountExpiresAt = {
          from: admin.accountExpiresAt,
          to: accountExpiresAt,
        };
      }
      if (
        administrativeNotes !== undefined &&
        administrativeNotes !== admin.administrativeNotes
      ) {
        changes.administrativeNotes = { changed: true };
      }
      if (!Object.keys(changes).length) return admin;

      const updated = await this.administrators.updateProfile(
        input.id,
        {
          displayName,
          preferredLanguage,
          timezone,
          profilePictureRef,
          identityType: input.identityType,
          department,
          jobTitle,
          phone,
          managerAdministratorId: input.managerAdministratorId,
          accountExpiresAt,
          administrativeNotes,
          updatedBy: input.actorId,
        },
        transaction,
      );
      let finalUpdated = updated;
      if (
        accountExpiresAt &&
        accountExpiresAt.getTime() <= Date.now() &&
        updated.status === PlatformAdministratorStatus.ACTIVE
      ) {
        assertAdministratorTransition(
          updated.status,
          PlatformAdministratorStatus.EXPIRED,
        );
        finalUpdated = await this.administrators.updateStatus(
          updated.id,
          PlatformAdministratorStatus.EXPIRED,
          { updatedBy: input.actorId },
          transaction,
        );
        changes.status = {
          from: updated.status,
          to: PlatformAdministratorStatus.EXPIRED,
        };
      }
      await this.audit.create(
        {
          eventType: 'edge.administrator.profile_updated',
          actorId: input.actorId,
          subjectType: 'administrator',
          subjectId: input.id,
          details: { changes },
        },
        transaction,
      );
      return finalUpdated;
    });
  }
}

export class SuspendAdministratorUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly sessions: WorkspaceSessionRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly identityAdmin: EdgeIdentityAdminPort,
  ) {}

  async execute(input: {
    id: string;
    actorId: string;
    reason?: string;
  }): Promise<PlatformAdministrator> {
    const admin = await this.administrators.findById(input.id);
    if (!admin)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator not found',
      );
    assertAdministratorTransition(
      admin.status,
      PlatformAdministratorStatus.SUSPENDED,
    );
    const updated = await this.administrators.updateStatus(
      admin.id,
      PlatformAdministratorStatus.SUSPENDED,
      {
        suspensionReason: input.reason ?? null,
        suspendedAt: new Date(),
        updatedBy: input.actorId,
      },
    );
    await this.sessions.revokeAllForAdministrator(
      admin.id,
      input.reason ?? 'administrator-suspended',
    );
    if (!admin.externalIdentityId.startsWith('pending:')) {
      await this.identityAdmin.setIdentityEnabled(
        admin.externalIdentityId,
        false,
      );
    }
    await this.audit.create({
      eventType: 'edge.administrator.suspended',
      actorId: input.actorId,
      subjectType: 'administrator',
      subjectId: admin.id,
      details: { reason: input.reason ?? null },
    });
    return updated;
  }
}

export class ReinstateAdministratorUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly identityAdmin: EdgeIdentityAdminPort,
  ) {}

  async execute(input: {
    id: string;
    actorId: string;
  }): Promise<PlatformAdministrator> {
    const admin = await this.administrators.findById(input.id);
    if (!admin)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator not found',
      );
    assertAdministratorTransition(
      admin.status,
      PlatformAdministratorStatus.ACTIVE,
    );
    if (!admin.externalIdentityId.startsWith('pending:')) {
      await this.identityAdmin.setIdentityEnabled(
        admin.externalIdentityId,
        true,
      );
    }
    const updated = await this.administrators.updateStatus(
      admin.id,
      PlatformAdministratorStatus.ACTIVE,
      {
        suspensionReason: null,
        suspendedAt: null,
        updatedBy: input.actorId,
      },
    );
    await this.audit.create({
      eventType: 'edge.administrator.reinstated',
      actorId: input.actorId,
      subjectType: 'administrator',
      subjectId: admin.id,
    });
    return updated;
  }
}

export class DeactivateAdministratorUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly sessions: WorkspaceSessionRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly identityAdmin: EdgeIdentityAdminPort,
  ) {}

  async execute(input: {
    id: string;
    actorId: string;
    reason?: string;
  }): Promise<PlatformAdministrator> {
    const admin = await this.administrators.findById(input.id);
    if (!admin)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator not found',
      );
    let pending = admin;
    if (admin.status !== PlatformAdministratorStatus.DEACTIVATION_PENDING) {
      assertAdministratorTransition(
        admin.status,
        PlatformAdministratorStatus.DEACTIVATION_PENDING,
      );
      pending = await this.administrators.updateStatus(
        admin.id,
        PlatformAdministratorStatus.DEACTIVATION_PENDING,
        { updatedBy: input.actorId, suspensionReason: input.reason ?? null },
      );
    }
    assertAdministratorTransition(
      pending.status,
      PlatformAdministratorStatus.DEACTIVATED,
    );
    await this.sessions.revokeAllForAdministrator(
      pending.id,
      input.reason ?? 'administrator-deactivated',
    );
    if (!pending.externalIdentityId.startsWith('pending:')) {
      await this.identityAdmin.setIdentityEnabled(
        pending.externalIdentityId,
        false,
      );
    }
    const updated = await this.administrators.updateStatus(
      pending.id,
      PlatformAdministratorStatus.DEACTIVATED,
      {
        deactivatedAt: new Date(),
        updatedBy: input.actorId,
        suspensionReason: input.reason ?? pending.suspensionReason,
      },
    );
    await this.audit.create({
      eventType: 'edge.administrator.deactivated',
      actorId: input.actorId,
      subjectType: 'administrator',
      subjectId: pending.id,
    });
    return updated;
  }
}
