import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  EdgeRoute,
  RequireEdgePermissions,
} from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import {
  AssignEdgeRoleUseCase,
  CreateAdministratorGroupUseCase,
  CreateCustomEdgeRoleUseCase,
  DeleteCustomEdgeRoleUseCase,
  ListEdgeRoleAssignmentsUseCase,
  ListAdministratorGroupsUseCase,
  ListEdgePermissionsUseCase,
  ListEdgeRolesUseCase,
  RevokeEdgeRoleAssignmentUseCase,
  RevokeAdministratorGroupMembershipUseCase,
  UpdateAdministratorGroupUseCase,
  UpdateAdministratorGroupMembershipUseCase,
  UpdateCustomEdgeRoleUseCase,
} from '../../application/authorization/authorization.use-cases.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';

@ApiTags('edge-authorization')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge')
export class EdgeAuthorizationController {
  constructor(
    private readonly edgeContext: EdgeContextService,
    private readonly listRoles: ListEdgeRolesUseCase,
    private readonly createRole: CreateCustomEdgeRoleUseCase,
    private readonly updateRole: UpdateCustomEdgeRoleUseCase,
    private readonly deleteRole: DeleteCustomEdgeRoleUseCase,
    private readonly listPermissions: ListEdgePermissionsUseCase,
    private readonly listAssignments: ListEdgeRoleAssignmentsUseCase,
    private readonly assignRole: AssignEdgeRoleUseCase,
    private readonly revokeAssignment: RevokeEdgeRoleAssignmentUseCase,
    private readonly listGroups: ListAdministratorGroupsUseCase,
    private readonly createGroup: CreateAdministratorGroupUseCase,
    private readonly updateGroup: UpdateAdministratorGroupUseCase,
    private readonly updateGroupMembership: UpdateAdministratorGroupMembershipUseCase,
    private readonly revokeGroupMembership: RevokeAdministratorGroupMembershipUseCase,
  ) {}

  @Get('roles')
  @RequireEdgePermissions('authorization:roles:read')
  async roles(@Query('scope') scope?: EdgeRoleScope) {
    return { data: await this.listRoles.execute(scope) };
  }

  @Post('roles')
  @RequireEdgePermissions('authorization:roles:create')
  async create(
    @Body()
    body: {
      code: string;
      name: string;
      description?: string | null;
      scope: EdgeRoleScope;
      permissionCodes: string[];
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.createRole.execute({
        ...body,
        actorId: ctx.administratorId!,
        actorPermissions: ctx.permissions,
      }),
    };
  }

  @Patch('roles/:id')
  @RequireEdgePermissions('authorization:roles:update')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      name?: string;
      expectedVersion: number;
      description?: string | null;
      isActive?: boolean;
      permissionCodes?: string[];
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.updateRole.execute({
        id,
        ...body,
        actorId: ctx.administratorId!,
        actorPermissions: ctx.permissions,
      }),
    };
  }

  @Delete('roles/:id')
  @RequireEdgePermissions('authorization:roles:delete')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    await this.deleteRole.execute({ id, actorId: ctx.administratorId! });
    return { data: { deleted: true, roleId: id } };
  }

  @Get('permissions')
  @RequireEdgePermissions('authorization:roles:read')
  async permissions() {
    return { data: await this.listPermissions.execute() };
  }

  @Get('administrators/:administratorId/role-assignments')
  @RequireEdgePermissions('authorization:roles:read')
  async administratorRoleAssignments(
    @Param('administratorId', ParseUUIDPipe) administratorId: string,
  ) {
    return { data: await this.listAssignments.execute(administratorId) };
  }

  @Post('role-assignments')
  @RequireEdgePermissions('authorization:roles:assign')
  async assign(
    @Body()
    body: {
      administratorId: string;
      roleId: string;
      membershipId?: string | null;
      scopeVerticalId?: string | null;
      expiresAt?: string | null;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.assignRole.execute({
        actorId: ctx.administratorId!,
        administratorId: body.administratorId,
        roleId: body.roleId,
        membershipId: body.membershipId,
        scopeVerticalId: body.scopeVerticalId,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        actorPermissions: ctx.permissions,
      }),
    };
  }

  @Delete('role-assignments/:id')
  @RequireEdgePermissions('authorization:roles:revoke')
  async revoke(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.revokeAssignment.execute({
        assignmentId: id,
        actorId: ctx.administratorId!,
      }),
    };
  }

  @Get('administrator-groups')
  @RequireEdgePermissions('authorization:roles:read')
  async groups() {
    return { data: await this.listGroups.execute() };
  }

  @Post('administrator-groups')
  @RequireEdgePermissions('authorization:roles:create')
  async createGroupEndpoint(
    @Body()
    body: {
      code: string;
      name: string;
      description?: string | null;
      roleIds: string[];
    },
  ) {
    if (typeof body.code !== 'string' || typeof body.name !== 'string')
      throw new BadRequestException('Group code and name are required');
    if (
      !Array.isArray(body.roleIds ?? []) ||
      (body.roleIds ?? []).some((id) => !/^[0-9a-f-]{36}$/i.test(id))
    )
      throw new BadRequestException('roleIds must be UUIDs');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.createGroup.execute({
        actorId: ctx.administratorId!,
        actorPermissions: ctx.permissions,
        code: body.code,
        name: body.name,
        description: body.description,
        roleIds: body.roleIds ?? [],
      }),
    };
  }

  @Patch('administrator-groups/:groupId')
  @RequireEdgePermissions('authorization:roles:update')
  async updateGroupEndpoint(
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() body: { roleIds?: string[]; isActive?: boolean },
  ) {
    if (
      body.roleIds !== undefined &&
      (!Array.isArray(body.roleIds) ||
        body.roleIds.some((id) => !/^[0-9a-f-]{36}$/i.test(id)))
    )
      throw new BadRequestException('roleIds must be UUIDs');
    if (body.isActive !== undefined && typeof body.isActive !== 'boolean')
      throw new BadRequestException('isActive must be a boolean');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.updateGroup.execute({
        actorId: ctx.administratorId!,
        actorPermissions: ctx.permissions,
        groupId,
        roleIds: body.roleIds,
        isActive: body.isActive,
      }),
    };
  }

  @Post('administrator-groups/:groupId/members')
  @RequireEdgePermissions('authorization:roles:assign')
  async addGroupMember(
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() body: { administratorId: string; expiresAt?: string | null },
  ) {
    if (!/^[0-9a-f-]{36}$/i.test(body.administratorId))
      throw new BadRequestException('administratorId must be a UUID');
    if (
      body.expiresAt !== undefined &&
      body.expiresAt !== null &&
      typeof body.expiresAt !== 'string'
    )
      throw new BadRequestException('expiresAt must be a date string');
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
    if (expiresAt && Number.isNaN(expiresAt.getTime()))
      throw new BadRequestException('expiresAt must be a valid date');
    const ctx = this.edgeContext.getOrThrow();
    await this.updateGroupMembership.execute({
      actorId: ctx.administratorId!,
      groupId,
      administratorId: body.administratorId,
      expiresAt,
      actorPermissions: ctx.permissions,
    });
    return { data: { added: true } };
  }

  @Delete('administrator-groups/:groupId/members/:administratorId')
  @RequireEdgePermissions('authorization:roles:revoke')
  async revokeGroupMember(
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Param('administratorId', ParseUUIDPipe) administratorId: string,
  ) {
    const ctx = this.edgeContext.getOrThrow();
    await this.revokeGroupMembership.execute({
      actorId: ctx.administratorId!,
      groupId,
      administratorId,
    });
    return { data: { revoked: true } };
  }
}
