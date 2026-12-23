import type {
  EdgePermission,
  EdgeRole,
  EdgeRoleAssignment,
  EdgeRoleScope,
} from '../role/edge-role.entity.js';

export interface CreateEdgeRoleParams {
  code: string;
  name: string;
  description?: string | null;
  scope: EdgeRoleScope;
  permissionCodes: readonly string[];
}

export interface UpdateEdgeRoleParams {
  expectedVersion: number;
  name?: string;
  description?: string | null;
  isActive?: boolean;
  permissionCodes?: readonly string[];
}

export interface CreateRoleAssignmentParams {
  membershipId?: string | null;
  administratorId: string;
  roleId: string;
  scopeVerticalId?: string | null;
  expiresAt?: Date | null;
  assignedBy?: string | null;
}

export interface RoleRepositoryPort {
  listRoles(scope?: EdgeRoleScope): Promise<readonly EdgeRole[]>;
  findRoleById(id: string): Promise<EdgeRole | null>;
  findRoleByCode(code: string): Promise<EdgeRole | null>;
  listPermissions(): Promise<readonly EdgePermission[]>;
  findPermissionCodesByRoleIds(
    roleIds: readonly string[],
  ): Promise<readonly string[]>;
  createRole(params: CreateEdgeRoleParams): Promise<EdgeRole>;
  updateRole(id: string, params: UpdateEdgeRoleParams): Promise<EdgeRole>;
  deleteRole(id: string): Promise<void>;
  createAssignment(
    params: CreateRoleAssignmentParams,
    transaction?: unknown,
  ): Promise<EdgeRoleAssignment>;
  revokeAssignment(id: string, revokedAt?: Date): Promise<EdgeRoleAssignment>;
  listAssignmentsForAdministrator(
    administratorId: string,
  ): Promise<readonly EdgeRoleAssignment[]>;
  listActiveAssignmentsForAdministrator(
    administratorId: string,
    verticalId?: string | null,
  ): Promise<readonly EdgeRoleAssignment[]>;
  listActiveGroupRoleIdsForAdministrator?(
    administratorId: string,
  ): Promise<readonly string[]>;
  /**
   * Permissions an administrator holds outside any vertical (direct roles, groups,
   * active privileged access), read in one round trip. Says nothing about the state of
   * the account: the caller still has to check it.
   */
  findGlobalPermissionCodesBySubject(
    externalIdentityId: string,
  ): Promise<readonly string[]>;
  /** Permissions held in one vertical: global roles, groups and that vertical's roles only. */
  findWorkspacePermissionCodes(
    administratorId: string,
    verticalId: string,
  ): Promise<readonly string[]>;
}

export const ROLE_REPOSITORY_PORT = Symbol('EDGE_ROLE_REPOSITORY_PORT');
