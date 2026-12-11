import { describe, expect, it, vi } from 'vitest';
import {
  CreateAdministratorGroupUseCase,
  UpdateAdministratorGroupMembershipUseCase,
} from './authorization.use-cases.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';

const transaction = { id: 'tx-1' };

function createTransactions() {
  return {
    inTransaction<T>(operation: (value: unknown) => Promise<T>) {
      return operation(transaction);
    },
  };
}

describe('administrator group authorization', () => {
  it('does not let an actor grant group roles containing permissions they lack', async () => {
    const groups = { create: vi.fn() };
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({
        id: 'role-1',
        isActive: true,
        scope: EdgeRoleScope.GLOBAL,
        permissionCodes: ['platform:administrators:deactivate'],
      }),
    };
    const audit = { create: vi.fn() };
    const useCase = new CreateAdministratorGroupUseCase(
      groups as never,
      roles as never,
      audit as never,
      createTransactions(),
    );

    await expect(
      useCase.execute({
        actorId: 'actor-1',
        actorPermissions: ['authorization:roles:create'],
        code: 'SECURITY_TEAM',
        name: 'Security team',
        roleIds: ['role-1'],
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect(groups.create).not.toHaveBeenCalled();
    expect(audit.create).not.toHaveBeenCalled();
  });

  it('creates group roles and writes audit evidence in one transaction', async () => {
    const groups = {
      create: vi.fn().mockResolvedValue({
        id: 'group-1',
        code: 'OPS_TEAM',
        roleIds: ['role-1'],
      }),
    };
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({
        id: 'role-1',
        isActive: true,
        scope: EdgeRoleScope.GLOBAL,
        permissionCodes: ['platform:read'],
      }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const useCase = new CreateAdministratorGroupUseCase(
      groups as never,
      roles as never,
      audit as never,
      createTransactions(),
    );

    await expect(
      useCase.execute({
        actorId: 'actor-1',
        actorPermissions: ['platform:read'],
        code: 'OPS_TEAM',
        name: 'Operations team',
        roleIds: ['role-1'],
      }),
    ).resolves.toMatchObject({ id: 'group-1' });
    expect(groups.create).toHaveBeenCalledWith(
      expect.objectContaining({ roleIds: ['role-1'], createdBy: 'actor-1' }),
      transaction,
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.authorization.group.created',
        subjectId: 'group-1',
      }),
      transaction,
    );
  });

  it('requires an administrator to hold group role permissions before adding a member', async () => {
    const group = {
      id: 'group-1',
      roleIds: ['role-1'],
    };
    const groups = {
      findById: vi.fn().mockResolvedValue(group),
      addMember: vi.fn(),
    };
    const roles = {
      findRoleById: vi.fn().mockResolvedValue({
        id: 'role-1',
        isActive: true,
        scope: EdgeRoleScope.GLOBAL,
        permissionCodes: ['platform:read'],
      }),
    };
    const audit = { create: vi.fn() };
    const useCase = new UpdateAdministratorGroupMembershipUseCase(
      groups as never,
      roles as never,
      audit as never,
      createTransactions(),
    );

    await expect(
      useCase.execute({
        actorId: 'actor-1',
        actorPermissions: [],
        groupId: 'group-1',
        administratorId: 'administrator-2',
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect(groups.addMember).not.toHaveBeenCalled();
    expect(audit.create).not.toHaveBeenCalled();
  });
});
