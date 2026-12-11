import { describe, expect, it, vi } from 'vitest';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';
import { MembershipStatus } from '../../domain/membership/vertical-membership.entity.js';
import {
  AssignEdgeRoleUseCase,
  CreateCustomEdgeRoleUseCase,
  DeleteCustomEdgeRoleUseCase,
  ListEdgeRoleAssignmentsUseCase,
  ResolveEffectivePermissionsUseCase,
} from './authorization.use-cases.js';

describe('DeleteCustomEdgeRoleUseCase', () => {
  it('deletes a custom role and records the audit event', async () => {
    const role = {
      id: 'role-1',
      code: 'SUPPORT_ANALYST',
      name: 'Support analyst',
      scope: EdgeRoleScope.GLOBAL,
      isSystem: false,
      permissionCodes: ['platform:overview:read'],
    };
    const roles = {
      findRoleById: vi.fn().mockResolvedValue(role),
      deleteRole: vi.fn().mockResolvedValue(undefined),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const useCase = new DeleteCustomEdgeRoleUseCase(roles as never, audit as never);

    await expect(useCase.execute({ actorId: 'actor-1', id: role.id })).resolves.toBeUndefined();
    expect(roles.deleteRole).toHaveBeenCalledWith(role.id);
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.authorization.role.deleted',
        actorId: 'actor-1',
        subjectId: role.id,
      }),
    );
  });

  it('refuses to delete system roles', async () => {
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({ id: 'system-role', isSystem: true }),
      deleteRole: vi.fn(),
    };
    const audit = { create: vi.fn() };
    const useCase = new DeleteCustomEdgeRoleUseCase(roles as never, audit as never);

    await expect(
      useCase.execute({ actorId: 'actor-1', id: 'system-role' }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
    expect(roles.deleteRole).not.toHaveBeenCalled();
    expect(audit.create).not.toHaveBeenCalled();
  });
});

describe('CreateCustomEdgeRoleUseCase', () => {
  it('does not allow administrators to grant permissions they do not hold', async () => {
    const roles = {
      findRoleByCode: vi.fn().mockResolvedValue(null),
      createRole: vi.fn(),
    };
    const audit = { create: vi.fn() };
    const useCase = new CreateCustomEdgeRoleUseCase(roles as never, audit as never);

    await expect(
      useCase.execute({
        actorId: 'actor-1',
        actorPermissions: ['authorization:roles:create'],
        code: 'SUPPORT_ANALYST',
        name: 'Support analyst',
        scope: EdgeRoleScope.GLOBAL,
        permissionCodes: ['platform:administrators:deactivate'],
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
    expect(roles.createRole).not.toHaveBeenCalled();
  });
});

describe('ListEdgeRoleAssignmentsUseCase', () => {
  it('lists every assignment for the selected Edge administrator', async () => {
    const assignments = [{ id: 'assignment-1', administratorId: 'admin-1' }];
    const roles = {
      listAssignmentsForAdministrator: vi.fn().mockResolvedValue(assignments),
    };
    const useCase = new ListEdgeRoleAssignmentsUseCase(roles as never);

    await expect(useCase.execute('admin-1')).resolves.toEqual(assignments);
    expect(roles.listAssignmentsForAdministrator).toHaveBeenCalledWith('admin-1');
  });
});

describe('AssignEdgeRoleUseCase', () => {
  it('rejects global role assignment by actor without global roles', async () => {
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({
        id: 'role-global',
        code: 'EDGE_PLATFORM_SUPER_ADMIN',
        scope: EdgeRoleScope.GLOBAL,
        isActive: true,
        isSystem: true,
      }),
      listActiveAssignmentsForAdministrator: vi.fn().mockResolvedValue([]),
      createAssignment: vi.fn(),
    };
    const memberships = { findById: vi.fn() };
    const useCase = new AssignEdgeRoleUseCase(roles as never, memberships as never, {} as never);

    await expect(
      useCase.execute({
        actorId: 'vertical-admin-1',
        actorPermissions: [],
        administratorId: 'target-1',
        roleId: 'role-global',
      }),
    ).rejects.toMatchObject({
      code: ErrorCode.FORBIDDEN,
      message: expect.stringContaining('cannot assign global'),
    });
    expect(roles.createAssignment).not.toHaveBeenCalled();
  });

  it('rejects attaching a global role to a vertical membership', async () => {
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({
        id: 'role-global',
        scope: EdgeRoleScope.GLOBAL,
        isActive: true,
      }),
      listActiveAssignmentsForAdministrator: vi.fn(),
      createAssignment: vi.fn(),
    };
    const useCase = new AssignEdgeRoleUseCase(
      roles as never,
      { findById: vi.fn() } as never,
      {} as never,
    );

    await expect(
      useCase.execute({
        actorId: 'platform-admin-1',
        administratorId: 'target-1',
        roleId: 'role-global',
        membershipId: 'mem-1',
        scopeVerticalId: 'vert-1',
        actorPermissions: [],
      }),
    ).rejects.toBeInstanceOf(DomainError);
  });

  it('rejects vertical role when membership belongs to another vertical', async () => {
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({
        id: 'role-v',
        scope: EdgeRoleScope.VERTICAL,
        isActive: true,
      }),
      createAssignment: vi.fn(),
    };
    const memberships = {
      findById: vi.fn().mockResolvedValue({
        id: 'mem-1',
        administratorId: 'target-1',
        verticalId: 'pharmacy',
        status: MembershipStatus.ACTIVE,
      }),
    };
    const useCase = new AssignEdgeRoleUseCase(roles as never, memberships as never, {} as never);

    await expect(
      useCase.execute({
        actorId: 'actor-1',
        administratorId: 'target-1',
        roleId: 'role-v',
        membershipId: 'mem-1',
        scopeVerticalId: 'restaurant',
        actorPermissions: [],
      }),
    ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });
  });

  it('does not allow assigning roles with permissions the actor does not hold', async () => {
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({
        id: 'role-1',
        scope: EdgeRoleScope.VERTICAL,
        isActive: true,
        permissionCodes: ['platform:administrators:deactivate'],
      }),
      createAssignment: vi.fn(),
    };
    const useCase = new AssignEdgeRoleUseCase(
      roles as never,
      { findById: vi.fn() } as never,
      {} as never,
    );

    await expect(
      useCase.execute({
        actorId: 'actor-1',
        administratorId: 'target-1',
        roleId: 'role-1',
        membershipId: 'membership-1',
        scopeVerticalId: 'vertical-1',
        actorPermissions: ['authorization:roles:assign'],
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
    expect(roles.createAssignment).not.toHaveBeenCalled();
  });
});

describe('ResolveEffectivePermissionsUseCase', () => {
  it('resolves GLOBAL-only when verticalId omitted (no cross-vertical merge)', async () => {
    const roles = {
      listActiveAssignmentsForAdministrator: vi.fn().mockResolvedValue([
        { roleId: 'global-role', scopeVerticalId: null },
      ]),
      findPermissionCodesByRoleIds: vi.fn().mockResolvedValue(['platform:overview:read']),
    };
    const useCase = new ResolveEffectivePermissionsUseCase(roles as never);

    const result = await useCase.execute({ administratorId: 'admin-1' });

    expect(roles.listActiveAssignmentsForAdministrator).toHaveBeenCalledWith('admin-1', null);
    expect(result.permissions).toEqual(['platform:overview:read']);
  });

  it('passes verticalId for workspace-scoped resolution', async () => {
    const roles = {
      listActiveAssignmentsForAdministrator: vi.fn().mockResolvedValue([
        { roleId: 'global-role', scopeVerticalId: null },
        { roleId: 'vert-role', scopeVerticalId: 'vert-a' },
      ]),
      findPermissionCodesByRoleIds: vi
        .fn()
        .mockResolvedValue(['platform:overview:read', 'workspace:read']),
    };
    const useCase = new ResolveEffectivePermissionsUseCase(roles as never);

    await useCase.execute({ administratorId: 'admin-1', verticalId: 'vert-a' });

    expect(roles.listActiveAssignmentsForAdministrator).toHaveBeenCalledWith('admin-1', 'vert-a');
    expect(roles.listActiveAssignmentsForAdministrator).toHaveBeenCalledTimes(1);
  });
});
