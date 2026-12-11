import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type { RoleRepositoryPort } from '../../domain/ports/role-repository.port.js';
import type { MembershipRepositoryPort } from '../../domain/ports/membership-repository.port.js';
import {
  EdgeRoleScope,
  type EdgeRole,
  type EdgeRoleAssignment,
} from '../../domain/role/edge-role.entity.js';
import { isMembershipActive } from '../../domain/membership/vertical-membership.entity.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type {
  AdministratorGroupRepositoryPort,
  EdgeAdministratorGroup,
} from '../../domain/ports/administrator-group-repository.port.js';
import type { EdgeTransactionRunnerPort } from '../../domain/ports/transaction-runner.port.js';

export class ListEdgeRolesUseCase {
  constructor(private readonly roles: RoleRepositoryPort) {}

  async execute(scope?: EdgeRoleScope) {
    return this.roles.listRoles(scope);
  }
}

export class CreateCustomEdgeRoleUseCase {
  constructor(
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    actorPermissions: readonly string[];
    code: string;
    name: string;
    description?: string | null;
    scope: EdgeRoleScope;
    permissionCodes: readonly string[];
  }): Promise<EdgeRole> {
    const code = input.code.trim().toUpperCase();
    const name = input.name.trim();
    if (
      !/^[A-Z][A-Z0-9_]{2,63}$/.test(code) ||
      /^(EDGE_|VERTICAL_)/.test(code)
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Custom role codes must be uppercase identifiers and cannot use reserved prefixes',
      );
    }
    if (!name) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Role name is required',
      );
    }
    if (![EdgeRoleScope.GLOBAL, EdgeRoleScope.VERTICAL].includes(input.scope)) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Unsupported role scope',
      );
    }
    const permissionCodes = [
      ...new Set(input.permissionCodes.map((permission) => permission.trim())),
    ];
    if (
      !permissionCodes.length ||
      permissionCodes.some((permission) => !permission)
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'At least one valid permission is required',
      );
    }
    const unheldPermissions = permissionCodes.filter(
      (permission) => !input.actorPermissions.includes(permission),
    );
    if (unheldPermissions.length) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'Administrators cannot grant permissions they do not hold',
        unheldPermissions.map((code) => ({ code })),
      );
    }
    const existing = await this.roles.findRoleByCode(code);
    if (existing)
      throw new DomainError(ErrorCode.CONFLICT, 'Role code already exists');
    const role = await this.roles.createRole({
      code,
      name,
      description: input.description?.trim() || null,
      scope: input.scope,
      permissionCodes,
    });
    await this.audit.create({
      eventType: 'edge.authorization.role.created',
      actorId: input.actorId,
      subjectType: 'role',
      subjectId: role.id,
      details: { code: role.code, scope: role.scope, permissionCodes },
    });
    return role;
  }
}

export class UpdateCustomEdgeRoleUseCase {
  constructor(
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    actorPermissions: readonly string[];
    id: string;
    expectedVersion: number;
    name?: string;
    description?: string | null;
    isActive?: boolean;
    permissionCodes?: readonly string[];
  }): Promise<EdgeRole> {
    if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 1) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'A valid expected role version is required',
      );
    }
    if (input.name !== undefined && !input.name.trim()) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Role name is required',
      );
    }
    const permissionCodes =
      input.permissionCodes === undefined
        ? undefined
        : [
            ...new Set(
              input.permissionCodes.map((permission) => permission.trim()),
            ),
          ];
    if (permissionCodes?.some((permission) => !permission)) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Permission codes must not be empty',
      );
    }
    if (permissionCodes) {
      const current = await this.roles.findRoleById(input.id);
      if (!current)
        throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Role not found');
      const unheldPermissions = permissionCodes.filter(
        (permission) =>
          !current.permissionCodes.includes(permission) &&
          !input.actorPermissions.includes(permission),
      );
      if (unheldPermissions.length) {
        throw new DomainError(
          ErrorCode.FORBIDDEN,
          'Administrators cannot grant permissions they do not hold',
          unheldPermissions.map((code) => ({ code })),
        );
      }
    }
    const role = await this.roles.updateRole(input.id, {
      expectedVersion: input.expectedVersion,
      name: input.name?.trim(),
      description:
        input.description === undefined
          ? undefined
          : input.description?.trim() || null,
      isActive: input.isActive,
      permissionCodes,
    });
    await this.audit.create({
      eventType: 'edge.authorization.role.updated',
      actorId: input.actorId,
      subjectType: 'role',
      subjectId: role.id,
      details: {
        version: role.version,
        isActive: role.isActive,
        permissionCodes: permissionCodes ?? role.permissionCodes,
      },
    });
    return role;
  }
}

export class DeleteCustomEdgeRoleUseCase {
  constructor(
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: { actorId: string; id: string }): Promise<void> {
    const role = await this.roles.findRoleById(input.id);
    if (!role) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Role not found');
    }
    if (role.isSystem) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'System roles cannot be deleted',
      );
    }

    await this.roles.deleteRole(role.id);
    await this.audit.create({
      eventType: 'edge.authorization.role.deleted',
      actorId: input.actorId,
      subjectType: 'role',
      subjectId: role.id,
      details: {
        code: role.code,
        name: role.name,
        scope: role.scope,
        permissionCodes: role.permissionCodes,
      },
    });
  }
}

export class ListEdgePermissionsUseCase {
  constructor(private readonly roles: RoleRepositoryPort) {}

  async execute() {
    return this.roles.listPermissions();
  }
}

export class ListEdgeRoleAssignmentsUseCase {
  constructor(private readonly roles: RoleRepositoryPort) {}

  async execute(
    administratorId: string,
  ): Promise<readonly EdgeRoleAssignment[]> {
    return this.roles.listAssignmentsForAdministrator(administratorId);
  }
}

export class AssignEdgeRoleUseCase {
  constructor(
    private readonly roles: RoleRepositoryPort,
    private readonly memberships: MembershipRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    administratorId: string;
    roleId: string;
    membershipId?: string | null;
    scopeVerticalId?: string | null;
    expiresAt?: Date | null;
    /** Actor effective permissions in the calling context (backend-resolved). */
    actorPermissions: readonly string[];
  }): Promise<EdgeRoleAssignment> {
    const role = await this.roles.findRoleById(input.roleId);
    if (!role || !role.isActive) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Role not found or inactive',
      );
    }
    const unheldPermissions = (role.permissionCodes ?? []).filter(
      (permission) => !input.actorPermissions.includes(permission),
    );
    if (unheldPermissions.length) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'Administrators cannot assign roles with permissions they do not hold',
        unheldPermissions.map((code) => ({ code })),
      );
    }
    if (role.scope === EdgeRoleScope.GLOBAL) {
      if (input.membershipId || input.scopeVerticalId) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Global roles must not be assigned through a vertical membership',
        );
      }
      // Global assignment requires the actor to hold at least one active GLOBAL role.
      const actorGlobalAssignments =
        await this.roles.listActiveAssignmentsForAdministrator(
          input.actorId,
          null,
        );
      if (!actorGlobalAssignments.length) {
        throw new DomainError(
          ErrorCode.FORBIDDEN,
          'Vertical administrators cannot assign global platform roles',
        );
      }
    }
    if (role.scope === EdgeRoleScope.VERTICAL) {
      if (!input.membershipId || !input.scopeVerticalId) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Vertical role assignment requires membershipId and scopeVerticalId',
        );
      }
      const membership = await this.memberships.findById(input.membershipId);
      if (!membership || !isMembershipActive(membership.status)) {
        throw new DomainError(ErrorCode.CONFLICT, 'Membership is not active');
      }
      if (membership.verticalId !== input.scopeVerticalId) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Membership/vertical mismatch',
        );
      }
      if (membership.administratorId !== input.administratorId) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Membership does not belong to the target administrator',
        );
      }
    }
    if (input.expiresAt && input.expiresAt <= new Date()) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Temporary role assignment expiry must be in the future',
      );
    }
    const existing = await this.roles.listAssignmentsForAdministrator(
      input.administratorId,
    );
    if (
      existing.some(
        (assignment) =>
          assignment.roleId === input.roleId &&
          assignment.revokedAt === null &&
          (assignment.expiresAt === null ||
            assignment.expiresAt.getTime() > Date.now()) &&
          assignment.membershipId === (input.membershipId ?? null) &&
          assignment.scopeVerticalId === (input.scopeVerticalId ?? null),
      )
    ) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'The same role is already assigned in this scope',
      );
    }
    const assignment = await this.roles.createAssignment({
      administratorId: input.administratorId,
      roleId: input.roleId,
      membershipId: input.membershipId ?? null,
      scopeVerticalId: input.scopeVerticalId ?? null,
      expiresAt: input.expiresAt ?? null,
      assignedBy: input.actorId,
    });
    await this.audit.create({
      eventType: 'edge.authorization.role.assigned',
      actorId: input.actorId,
      subjectType: 'role_assignment',
      subjectId: assignment.id,
      verticalId: assignment.scopeVerticalId,
      details: {
        administratorId: assignment.administratorId,
        roleId: assignment.roleId,
        membershipId: assignment.membershipId,
        expiresAt: assignment.expiresAt?.toISOString() ?? null,
      },
    });
    return assignment;
  }
}

export class RevokeEdgeRoleAssignmentUseCase {
  constructor(
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: { assignmentId: string; actorId: string }) {
    const assignment = await this.roles.revokeAssignment(input.assignmentId);
    await this.audit.create({
      eventType: 'edge.authorization.role.revoked',
      actorId: input.actorId,
      subjectType: 'role_assignment',
      subjectId: assignment.id,
      verticalId: assignment.scopeVerticalId,
      details: {
        administratorId: assignment.administratorId,
        roleId: assignment.roleId,
      },
    });
    return assignment;
  }
}

export class ListAdministratorGroupsUseCase {
  constructor(private readonly groups: AdministratorGroupRepositoryPort) {}
  execute(): Promise<readonly EdgeAdministratorGroup[]> {
    return this.groups.list();
  }
}

export class CreateAdministratorGroupUseCase {
  constructor(
    private readonly groups: AdministratorGroupRepositoryPort,
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}
  async execute(input: {
    actorId: string;
    actorPermissions: readonly string[];
    code: string;
    name: string;
    description?: string | null;
    roleIds: readonly string[];
  }): Promise<EdgeAdministratorGroup> {
    const code = input.code.trim().toUpperCase();
    const name = input.name.trim();
    if (!/^[A-Z][A-Z0-9_]{2,63}$/.test(code)) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid administrator group code',
      );
    }
    if (!name) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Administrator group name is required',
      );
    }
    const roleIds = [...new Set(input.roleIds)];
    await assertGroupRolesAssignable(
      this.roles,
      roleIds,
      input.actorPermissions,
    );
    return this.transactions.inTransaction(async (transaction) => {
      const group = await this.groups.create(
        {
          code,
          name,
          description: input.description,
          roleIds,
          createdBy: input.actorId,
        },
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.authorization.group.created',
          actorId: input.actorId,
          subjectType: 'administrator-group',
          subjectId: group.id,
          details: { code: group.code, roleIds: group.roleIds },
        },
        transaction,
      );
      return group;
    });
  }
}

export class UpdateAdministratorGroupUseCase {
  constructor(
    private readonly groups: AdministratorGroupRepositoryPort,
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}

  async execute(input: {
    actorId: string;
    actorPermissions: readonly string[];
    groupId: string;
    roleIds?: readonly string[];
    isActive?: boolean;
  }): Promise<EdgeAdministratorGroup> {
    const current = await this.groups.findById(input.groupId);
    if (!current)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator group not found',
      );
    const roleIds =
      input.roleIds === undefined
        ? undefined
        : [...new Set(input.roleIds)];
    if (roleIds)
      await assertGroupRolesAssignable(
        this.roles,
        roleIds,
        input.actorPermissions,
      );
    return this.transactions.inTransaction(async (transaction) => {
      const group = await this.groups.update(
        input.groupId,
        { roleIds, isActive: input.isActive, updatedBy: input.actorId },
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.authorization.group.updated',
          actorId: input.actorId,
          subjectType: 'administrator-group',
          subjectId: group.id,
          details: {
            roleIds: group.roleIds,
            isActive: group.isActive,
          },
        },
        transaction,
      );
      return group;
    });
  }
}

export class UpdateAdministratorGroupMembershipUseCase {
  constructor(
    private readonly groups: AdministratorGroupRepositoryPort,
    private readonly roles: RoleRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}
  async execute(input: {
    actorId: string;
    actorPermissions: readonly string[];
    groupId: string;
    administratorId: string;
    expiresAt?: Date | null;
  }): Promise<void> {
    const group = await this.groups.findById(input.groupId);
    if (!group)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator group not found',
      );
    await assertGroupRolesAssignable(
      this.roles,
      group.roleIds,
      input.actorPermissions,
    );
    return this.transactions.inTransaction(async (transaction) => {
      await this.groups.addMember(
        input.groupId,
        input.administratorId,
        input.expiresAt,
        input.actorId,
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.authorization.group.member_added',
          actorId: input.actorId,
          subjectType: 'administrator-group',
          subjectId: group.id,
          details: {
            administratorId: input.administratorId,
            expiresAt: input.expiresAt ?? null,
          },
        },
        transaction,
      );
    });
  }
}

export class RevokeAdministratorGroupMembershipUseCase {
  constructor(
    private readonly groups: AdministratorGroupRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
  ) {}
  async execute(input: {
    actorId: string;
    groupId: string;
    administratorId: string;
  }): Promise<void> {
    const group = await this.groups.findById(input.groupId);
    if (!group)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator group not found',
      );
    await this.transactions.inTransaction(async (transaction) => {
      await this.groups.revokeMember(
        input.groupId,
        input.administratorId,
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.authorization.group.member_revoked',
          actorId: input.actorId,
          subjectType: 'administrator-group',
          subjectId: group.id,
          details: { administratorId: input.administratorId },
        },
        transaction,
      );
    });
  }
}

async function assertGroupRolesAssignable(
  roles: RoleRepositoryPort,
  roleIds: readonly string[],
  actorPermissions: readonly string[],
): Promise<void> {
  for (const roleId of roleIds) {
    const role = await roles.findRoleById(roleId);
    if (!role || !role.isActive || role.scope !== EdgeRoleScope.GLOBAL)
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Administrator groups may contain only active global roles',
      );
    const unheld = role.permissionCodes.filter(
      (permission) => !actorPermissions.includes(permission),
    );
    if (unheld.length)
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'Administrators cannot grant group roles containing permissions they do not hold',
        unheld.map((code) => ({ code })),
      );
  }
}

export class ResolveEffectivePermissionsUseCase {
  constructor(private readonly roles: RoleRepositoryPort) {}

  /**
   * When verticalId is set: GLOBAL + that vertical only.
   * When omitted/null: GLOBAL only (never merge all vertical memberships).
   */
  async execute(input: {
    administratorId: string;
    verticalId?: string | null;
  }) {
    const scopeVerticalId =
      input.verticalId === undefined ? null : input.verticalId;
    const assignments = await this.roles.listActiveAssignmentsForAdministrator(
      input.administratorId,
      scopeVerticalId,
    );
    const roleIds = [...new Set(assignments.map((a) => a.roleId))];
    const permissions = roleIds.length
      ? await this.roles.findPermissionCodesByRoleIds(roleIds)
      : [];
    return { roleIds, permissions, assignments };
  }
}
