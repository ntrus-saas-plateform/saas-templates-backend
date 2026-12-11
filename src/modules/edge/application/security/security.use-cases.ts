import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type { WorkspaceSessionRepositoryPort } from '../../domain/ports/workspace-session-repository.port.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type { AdministratorRepositoryPort } from '../../domain/ports/administrator-repository.port.js';
import type { EdgeIdentityAdminPort } from '../../domain/ports/edge-identity-admin.port.js';
import type { EmergencyAccessRepositoryPort } from '../../domain/ports/emergency-access-repository.port.js';
import type { DelegationRepositoryPort } from '../../domain/ports/delegation-repository.port.js';
import {
  assertEmergencyAccessTransition,
  EmergencyAccessStatus,
} from '../../domain/emergency/edge-emergency-access.entity.js';
import { WorkspaceSessionStatus } from '../../domain/session/workspace-session.entity.js';

export class ListSecuritySessionsUseCase {
  constructor(private readonly sessions: WorkspaceSessionRepositoryPort) {}

  async execute(administratorId: string) {
    return this.sessions.listByAdministrator(administratorId);
  }
}

export class RevokeSecuritySessionUseCase {
  constructor(
    private readonly sessions: WorkspaceSessionRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    sessionId: string;
    actorId: string;
    reason?: string;
  }) {
    const session = await this.sessions.findById(input.sessionId);
    if (!session)
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Session not found');
    const updated = await this.sessions.updateStatus(
      session.id,
      WorkspaceSessionStatus.REVOKED,
      {
        revokedAt: new Date(),
        revocationReason: input.reason ?? `revoked-by:${input.actorId}`,
      },
    );
    await this.audit.create({
      eventType: 'edge.security.session.revoked',
      actorId: input.actorId,
      subjectType: 'workspace-session',
      subjectId: session.id,
      details: {
        administratorId: session.administratorId,
        reason: input.reason ?? null,
      },
    });
    return updated;
  }
}

export class RevokeAllSecuritySessionsUseCase {
  constructor(
    private readonly sessions: WorkspaceSessionRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    administratorId: string;
    actorId: string;
    reason?: string;
  }) {
    const reason = input.reason ?? 'security-revoke-all';
    const administratorId = input.administratorId;
    const revoked = await this.sessions.revokeAllForAdministrator(
      administratorId,
      reason,
    );
    await this.audit.create({
      eventType: 'edge.security.sessions.revoked_all',
      actorId: input.actorId,
      subjectType: 'administrator',
      subjectId: administratorId,
      details: { revokedCount: revoked, reason },
    });
    return revoked;
  }
}

export class ListSecurityAuditEventsUseCase {
  constructor(private readonly audit: AuditEventRepositoryPort) {}

  async execute(input: {
    page: number;
    limit: number;
    eventType?: string;
    actorId?: string;
    subjectId?: string;
    verticalId?: string;
    from?: string;
    to?: string;
  }) {
    return this.audit.list(input);
  }
}

export class GetMfaStateUseCase {
  constructor(
    private readonly administrators: AdministratorRepositoryPort,
    private readonly identityAdmin: EdgeIdentityAdminPort,
  ) {}

  async execute(administratorId: string) {
    const admin = await this.administrators.findById(administratorId);
    if (!admin)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator not found',
      );
    if (admin.externalIdentityId.startsWith('pending:')) {
      return {
        administratorId: admin.id,
        mfaEnrolled: false,
        emailVerified: admin.emailVerified,
        identityEnabled: false,
        requiredActions: ['VERIFY_EMAIL', 'UPDATE_PASSWORD'],
        source: 'edge',
      };
    }
    const identity = await this.identityAdmin.getIdentitySecurityState(
      admin.externalIdentityId,
    );
    return {
      administratorId: admin.id,
      mfaEnrolled: identity.mfaEnrolled,
      emailVerified: identity.emailVerified,
      identityEnabled: identity.enabled,
      requiredActions: identity.requiredActions,
      source: 'keycloak-edge-admin',
    };
  }
}

export class RequestEmergencyAccessUseCase {
  constructor(
    private readonly emergency: EmergencyAccessRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    requesterId: string;
    justification: string;
    scope?: Readonly<Record<string, unknown>>;
  }) {
    if (input.justification.trim().length < 8) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Emergency access justification must contain at least 8 characters',
      );
    }
    const grant = await this.emergency.create({
      requesterId: input.requesterId,
      justification: input.justification,
      scope: input.scope ?? {},
    });
    await this.audit.create({
      eventType: 'edge.emergency.requested',
      actorId: input.requesterId,
      subjectType: 'emergency-access',
      subjectId: grant.id,
    });
    return grant;
  }
}

export class ApproveEmergencyAccessUseCase {
  constructor(
    private readonly emergency: EmergencyAccessRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    id: string;
    approverId: string;
    ttlMinutes?: number;
  }) {
    const grant = await this.emergency.findById(input.id);
    if (!grant)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Emergency access not found',
      );
    if (grant.requesterId === input.approverId) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'An administrator cannot approve their own emergency access',
      );
    }
    const ttlMinutes = input.ttlMinutes ?? 60;
    if (!Number.isInteger(ttlMinutes) || ttlMinutes < 5 || ttlMinutes > 240) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Emergency access TTL must be between 5 and 240 minutes',
      );
    }
    assertEmergencyAccessTransition(
      grant.status,
      EmergencyAccessStatus.APPROVED,
    );
    const startsAt = new Date();
    const expiresAt = new Date(startsAt.getTime() + ttlMinutes * 60 * 1000);
    let updated = await this.emergency.updateStatus(
      grant.id,
      EmergencyAccessStatus.APPROVED,
      {
        approverId: input.approverId,
        startsAt,
        expiresAt,
      },
    );
    assertEmergencyAccessTransition(
      updated.status,
      EmergencyAccessStatus.ACTIVE,
    );
    updated = await this.emergency.updateStatus(
      updated.id,
      EmergencyAccessStatus.ACTIVE,
      {
        startsAt,
        expiresAt,
      },
    );
    await this.audit.create({
      eventType: 'edge.emergency.approved',
      actorId: input.approverId,
      subjectType: 'emergency-access',
      subjectId: updated.id,
    });
    return updated;
  }
}

export class RevokeEmergencyAccessUseCase {
  constructor(
    private readonly emergency: EmergencyAccessRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: { id: string; actorId: string }) {
    const grant = await this.emergency.findById(input.id);
    if (!grant)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Emergency access not found',
      );
    assertEmergencyAccessTransition(
      grant.status,
      EmergencyAccessStatus.REVOKED,
    );
    const updated = await this.emergency.updateStatus(
      grant.id,
      EmergencyAccessStatus.REVOKED,
      {
        revokedAt: new Date(),
      },
    );
    await this.audit.create({
      eventType: 'edge.emergency.revoked',
      actorId: input.actorId,
      subjectType: 'emergency-access',
      subjectId: updated.id,
    });
    return updated;
  }
}

export class ListDelegationsUseCase {
  constructor(private readonly delegations: DelegationRepositoryPort) {}

  async execute(administratorId: string) {
    return this.delegations.listForAdministrator(administratorId);
  }
}

export class CreateDelegationUseCase {
  constructor(
    private readonly delegations: DelegationRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    grantorId: string;
    granteeId: string;
    scope: Readonly<Record<string, unknown>>;
    permittedOperations: readonly string[];
    expiresAt: Date;
    justification?: string | null;
  }) {
    if (input.grantorId === input.granteeId) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'An administrator cannot delegate authority to themselves',
      );
    }
    if (!input.permittedOperations.length) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'A delegation must restrict at least one permitted operation',
      );
    }
    if (!input.justification?.trim()) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Delegation justification is required',
      );
    }
    const now = new Date();
    if (input.expiresAt <= now) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Delegation expiry must be in the future',
      );
    }
    if (input.expiresAt.getTime() - now.getTime() > 30 * 24 * 60 * 60 * 1000) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Delegation cannot exceed 30 days',
      );
    }
    const delegation = await this.delegations.create({
      grantorId: input.grantorId,
      granteeId: input.granteeId,
      scope: input.scope,
      permittedOperations: input.permittedOperations,
      startsAt: new Date(),
      expiresAt: input.expiresAt,
      justification: input.justification,
    });
    await this.audit.create({
      eventType: 'edge.delegation.created',
      actorId: input.grantorId,
      subjectType: 'delegation',
      subjectId: delegation.id,
    });
    return delegation;
  }
}

export class RevokeDelegationUseCase {
  constructor(
    private readonly delegations: DelegationRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: { id: string; actorId: string }) {
    const updated = await this.delegations.revoke(input.id);
    await this.audit.create({
      eventType: 'edge.delegation.revoked',
      actorId: input.actorId,
      subjectType: 'delegation',
      subjectId: updated.id,
    });
    return updated;
  }
}
