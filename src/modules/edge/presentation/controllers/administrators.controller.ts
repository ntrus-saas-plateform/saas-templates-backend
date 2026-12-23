import {
  Body,
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Headers,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  EdgeRoute,
  Public,
  RequireEdgePermissions,
} from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import {
  ExportAdministratorDirectoryUseCase,
  AcceptInvitationUseCase,
  DeactivateAdministratorUseCase,
  GetAdministratorByIdUseCase,
  GetAdministratorMeUseCase,
  InviteAdministratorUseCase,
  ListAdministratorsUseCase,
  ListAdministratorInvitationsUseCase,
  ReinstateAdministratorUseCase,
  ResendAdministratorInvitationUseCase,
  RevokeAdministratorInvitationUseCase,
  SuspendAdministratorUseCase,
  UpdateAdministratorProfileUseCase,
} from '../../application/administrator/administrator.use-cases.js';
import { ListMembershipsByAdministratorUseCase } from '../../application/membership/membership.use-cases.js';
import { ResolveEffectivePermissionsUseCase } from '../../application/authorization/authorization.use-cases.js';
import {
  PlatformAdministratorStatus,
  PlatformAdministratorIdentityType,
  type PlatformAdministrator,
} from '../../domain/administrator/platform-administrator.entity.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';
import { EdgeJwtValidationService } from '../../../../shared/auth/edge-jwt-validation.service.js';
import {
  EdgeInvitationStatus,
  type EdgeInvitation,
} from '../../domain/invitation/edge-invitation.entity.js';
import type { Response } from 'express';

const ADMINISTRATOR_SORT_FIELDS = [
  'createdAt',
  'displayName',
  'email',
  'status',
  'lastSuccessfulAccessAt',
  'lastActivityAt',
] as const;

function parseDateOnly(
  value: string | undefined,
  field: string,
): string | undefined {
  if (value === undefined) return undefined;
  if (value.startsWith('0000-') || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new BadRequestException(`${field} must use YYYY-MM-DD format`);
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    throw new BadRequestException(`${field} must be a valid calendar date`);
  }
  return value;
}

function isAdministratorSortField(
  value: string,
): value is (typeof ADMINISTRATOR_SORT_FIELDS)[number] {
  return ADMINISTRATOR_SORT_FIELDS.some((field) => field === value);
}

function isSortDirection(value: string): value is 'ASC' | 'DESC' {
  return value === 'ASC' || value === 'DESC';
}

function isInvitationStatus(value: string): value is EdgeInvitationStatus {
  return Object.values(EdgeInvitationStatus).some((status) => status === value);
}

function toInvitationDto(invitation: EdgeInvitation) {
  return {
    id: invitation.id,
    email: invitation.email,
    invitedBy: invitation.invitedBy,
    status: invitation.effectiveStatus ?? invitation.status,
    canResend: invitation.status === EdgeInvitationStatus.PENDING,
    expiresAt: invitation.expiresAt,
    acceptedAt: invitation.acceptedAt,
    verticalIds: invitation.verticalIds,
    roleCodes: invitation.roleCodes,
    workflowState: invitation.workflowState,
    deliveryStatus: invitation.deliveryStatus,
    createdAt: invitation.createdAt,
    updatedAt: invitation.updatedAt,
  };
}

function csvCell(value: unknown): string {
  let text =
    value instanceof Date
      ? value.toISOString()
      : value === null || value === undefined
        ? ''
        : String(value);
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function administratorCsv(
  administrators: readonly PlatformAdministrator[],
): Buffer {
  const columns: {
    label: string;
    value: (administrator: PlatformAdministrator) => unknown;
  }[] = [
    { label: 'Administrator ID', value: (admin) => admin.id },
    { label: 'Email', value: (admin) => admin.email },
    { label: 'Display name', value: (admin) => admin.displayName },
    { label: 'Status', value: (admin) => admin.status },
    { label: 'Email verified', value: (admin) => admin.emailVerified },
    { label: 'MFA enrolled', value: (admin) => admin.mfaEnrolled },
    { label: 'Created at (UTC)', value: (admin) => admin.createdAt },
    {
      label: 'Last successful access (UTC)',
      value: (admin) => admin.lastSuccessfulAccessAt,
    },
    { label: 'Last activity (UTC)', value: (admin) => admin.lastActivityAt },
  ];
  const lines = [
    columns.map((column) => csvCell(column.label)).join(','),
    ...administrators.map((administrator) =>
      columns.map((column) => csvCell(column.value(administrator))).join(','),
    ),
  ];
  return Buffer.from(`\uFEFF${lines.join('\r\n')}\r\n`, 'utf8');
}

function validateDateRange(
  from: string | undefined,
  to: string | undefined,
  fromField: string,
  toField: string,
): void {
  if (from && to && from > to) {
    throw new BadRequestException(`${fromField} must not be after ${toField}`);
  }
}

@ApiTags('edge-administrators')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/administrators')
export class EdgeAdministratorsController {
  constructor(
    private readonly edgeContext: EdgeContextService,
    private readonly invite: InviteAdministratorUseCase,
    private readonly getMe: GetAdministratorMeUseCase,
    private readonly getById: GetAdministratorByIdUseCase,
    private readonly list: ListAdministratorsUseCase,
    private readonly updateProfile: UpdateAdministratorProfileUseCase,
    private readonly suspend: SuspendAdministratorUseCase,
    private readonly reinstate: ReinstateAdministratorUseCase,
    private readonly deactivate: DeactivateAdministratorUseCase,
    private readonly listMemberships: ListMembershipsByAdministratorUseCase,
    private readonly resolvePermissions: ResolveEffectivePermissionsUseCase,
    private readonly listInvitations: ListAdministratorInvitationsUseCase,
    private readonly resendInvitation: ResendAdministratorInvitationUseCase,
    private readonly revokeInvitation: RevokeAdministratorInvitationUseCase,
    private readonly exportDirectory: ExportAdministratorDirectoryUseCase,
  ) {}

  @Get('me/effective-permissions')
  @RequireEdgePermissions('authorization:roles:read')
  async myEffectivePermissions(@Query('verticalId') verticalId?: string) {
    return this.effectivePermissions(
      this.edgeContext.getOrThrow().administratorId!,
      verticalId,
    );
  }

  @Get('me')
  @RequireEdgePermissions('platform:administrators:read', 'workspace:read')
  @ApiOperation({ summary: 'Get current Edge administrator' })
  async me() {
    const ctx = this.edgeContext.getOrThrow();
    const data = await this.getMe.execute(ctx.administratorId!);
    return { data };
  }

  @Get()
  @RequireEdgePermissions('platform:administrators:read')
  @ApiOperation({ summary: 'List Edge administrators' })
  async listAdministrators(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('status') status?: PlatformAdministratorStatus,
    @Query('search') search?: string,
    @Query('scope') scope?: EdgeRoleScope,
    @Query('verticalId') verticalId?: string,
    @Query('roleCode') roleCode?: string,
    @Query('createdFrom') createdFromQuery?: string,
    @Query('createdTo') createdToQuery?: string,
    @Query('lastAccessFrom') lastAccessFromQuery?: string,
    @Query('lastAccessTo') lastAccessToQuery?: string,
    @Query('activityFrom') activityFromQuery?: string,
    @Query('activityTo') activityToQuery?: string,
    @Query('sortBy') sortByQuery?: string,
    @Query('sortDirection') sortDirectionQuery?: string,
  ) {
    const createdFrom = parseDateOnly(createdFromQuery, 'createdFrom');
    const createdTo = parseDateOnly(createdToQuery, 'createdTo');
    const lastAccessFrom = parseDateOnly(lastAccessFromQuery, 'lastAccessFrom');
    const lastAccessTo = parseDateOnly(lastAccessToQuery, 'lastAccessTo');
    const activityFrom = parseDateOnly(activityFromQuery, 'activityFrom');
    const activityTo = parseDateOnly(activityToQuery, 'activityTo');
    validateDateRange(createdFrom, createdTo, 'createdFrom', 'createdTo');
    validateDateRange(
      lastAccessFrom,
      lastAccessTo,
      'lastAccessFrom',
      'lastAccessTo',
    );
    validateDateRange(activityFrom, activityTo, 'activityFrom', 'activityTo');
    if (sortByQuery && !isAdministratorSortField(sortByQuery)) {
      throw new BadRequestException('sortBy is not supported');
    }
    const normalizedSortDirection = sortDirectionQuery?.toUpperCase();
    if (normalizedSortDirection && !isSortDirection(normalizedSortDirection)) {
      throw new BadRequestException('sortDirection must be ASC or DESC');
    }

    const result = await this.list.execute({
      page: Math.max(Number(page) || 1, 1),
      limit: Math.min(Math.max(Number(limit) || 20, 1), 100),
      status,
      search,
      scope,
      verticalId,
      roleCode: roleCode?.trim() || undefined,
      createdFrom,
      createdTo,
      lastAccessFrom,
      lastAccessTo,
      activityFrom,
      activityTo,
      sortBy:
        sortByQuery && isAdministratorSortField(sortByQuery)
          ? sortByQuery
          : 'createdAt',
      sortDirection:
        normalizedSortDirection && isSortDirection(normalizedSortDirection)
          ? normalizedSortDirection
          : 'DESC',
    });
    return { data: result.items, pagination: { total: result.total } };
  }

  @Get('invitations')
  @RequireEdgePermissions('platform:administrators:read')
  @ApiOperation({ summary: 'List Edge administrator invitations' })
  async listAdministratorInvitations(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('status') statusQuery?: string,
  ) {
    if (statusQuery && !isInvitationStatus(statusQuery)) {
      throw new BadRequestException('Invitation status is not supported');
    }
    const result = await this.listInvitations.execute({
      page: Math.max(Number(page) || 1, 1),
      limit: Math.min(Math.max(Number(limit) || 20, 1), 100),
      status:
        statusQuery && isInvitationStatus(statusQuery)
          ? statusQuery
          : undefined,
    });
    return {
      data: result.items.map(toInvitationDto),
      pagination: { total: result.total },
    };
  }

  @Get('export')
  @RequireEdgePermissions('platform:administrators:export')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Export a filtered Edge administrator directory' })
  async exportAdministratorDirectory(
    @Query('status') status?: PlatformAdministratorStatus,
    @Query('search') search?: string,
    @Query('scope') scope?: EdgeRoleScope,
    @Query('verticalId') verticalId?: string,
    @Query('roleCode') roleCode?: string,
    @Query('createdFrom') createdFromQuery?: string,
    @Query('createdTo') createdToQuery?: string,
    @Query('lastAccessFrom') lastAccessFromQuery?: string,
    @Query('lastAccessTo') lastAccessToQuery?: string,
    @Query('activityFrom') activityFromQuery?: string,
    @Query('activityTo') activityToQuery?: string,
    @Query('sortBy') sortByQuery?: string,
    @Query('sortDirection') sortDirectionQuery?: string,
    @Res({ passthrough: true }) response?: Response,
  ) {
    const dates = {
      createdFrom: parseDateOnly(createdFromQuery, 'createdFrom'),
      createdTo: parseDateOnly(createdToQuery, 'createdTo'),
      lastAccessFrom: parseDateOnly(lastAccessFromQuery, 'lastAccessFrom'),
      lastAccessTo: parseDateOnly(lastAccessToQuery, 'lastAccessTo'),
      activityFrom: parseDateOnly(activityFromQuery, 'activityFrom'),
      activityTo: parseDateOnly(activityToQuery, 'activityTo'),
    };
    for (const [fromKey, toKey] of [
      ['createdFrom', 'createdTo'],
      ['lastAccessFrom', 'lastAccessTo'],
      ['activityFrom', 'activityTo'],
    ] as const) {
      if (dates[fromKey] && dates[toKey] && dates[fromKey]! > dates[toKey]!) {
        throw new BadRequestException(`${fromKey} must not be after ${toKey}`);
      }
    }
    if (sortByQuery && !isAdministratorSortField(sortByQuery)) {
      throw new BadRequestException('sortBy is not supported');
    }
    const normalizedSortDirection = sortDirectionQuery?.toUpperCase();
    if (normalizedSortDirection && !isSortDirection(normalizedSortDirection)) {
      throw new BadRequestException('sortDirection must be ASC or DESC');
    }

    const ctx = this.edgeContext.getOrThrow();
    const result = await this.exportDirectory.execute({
      actorId: ctx.administratorId!,
      filters: {
        status,
        search,
        scope,
        verticalId,
        roleCode: roleCode?.trim() || undefined,
        ...dates,
        sortBy:
          sortByQuery && isAdministratorSortField(sortByQuery)
            ? sortByQuery
            : 'createdAt',
        sortDirection:
          normalizedSortDirection && isSortDirection(normalizedSortDirection)
            ? normalizedSortDirection
            : 'DESC',
      },
    });
    response?.setHeader('X-Edge-Export-Count', String(result.items.length));
    response?.setHeader('X-Edge-Export-Matching-Count', String(result.total));
    response?.setHeader('X-Edge-Export-Truncated', String(result.truncated));
    return new StreamableFile(administratorCsv(result.items), {
      type: 'text/csv; charset=utf-8',
      disposition: 'attachment; filename="edge-administrators.csv"',
      length: undefined,
    });
  }

  @Post('invitations/:id/resend')
  @RequireEdgePermissions('platform:administrators:invite')
  @ApiOperation({ summary: 'Resend an Edge administrator invitation' })
  async resendAdministratorInvitation(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: toInvitationDto(
        await this.resendInvitation.execute({
          id,
          actorId: ctx.administratorId!,
        }),
      ),
    };
  }

  @Post('invitations/:id/revoke')
  @RequireEdgePermissions('platform:administrators:invite')
  @ApiOperation({ summary: 'Revoke an Edge administrator invitation' })
  async revokeAdministratorInvitation(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: toInvitationDto(
        await this.revokeInvitation.execute({
          id,
          actorId: ctx.administratorId!,
        }),
      ),
    };
  }

  @Post('invite')
  @RequireEdgePermissions('platform:administrators:invite')
  @ApiOperation({ summary: 'Invite an Edge administrator' })
  async inviteAdministrator(
    @Body()
    body: {
      email: string;
      displayName: string;
      verticalIds?: string[];
      roleCodes?: string[];
      expiresAt?: string;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    const result = await this.invite.execute({
      actorId: ctx.administratorId!,
      email: body.email,
      displayName: body.displayName,
      verticalIds: body.verticalIds,
      roleCodes: body.roleCodes,
      expiresAt: body.expiresAt,
    });
    return {
      data: {
        administrator: result.administrator,
        invitationId: result.invitationId,
      },
    };
  }

  @Get(':id')
  @RequireEdgePermissions('platform:administrators:read')
  async getAdministrator(@Param('id', ParseUUIDPipe) id: string) {
    return { data: await this.getById.execute(id) };
  }

  @Patch(':id')
  @RequireEdgePermissions('platform:administrators:update')
  async patchAdministrator(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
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
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.updateProfile.execute({
        id,
        actorId: ctx.administratorId!,
        ...body,
      }),
    };
  }

  @Post(':id/suspend')
  @RequireEdgePermissions('platform:administrators:suspend')
  async suspendAdministrator(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason?: string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.suspend.execute({
        id,
        actorId: ctx.administratorId!,
        reason: body.reason,
      }),
    };
  }

  @Post(':id/reinstate')
  @RequireEdgePermissions('platform:administrators:suspend')
  async reinstateAdministrator(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.reinstate.execute({ id, actorId: ctx.administratorId! }),
    };
  }

  @Post(':id/deactivate')
  @RequireEdgePermissions('platform:administrators:deactivate')
  async deactivateAdministrator(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason?: string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.deactivate.execute({
        id,
        actorId: ctx.administratorId!,
        reason: body.reason,
      }),
    };
  }

  @Get(':id/memberships')
  @RequireEdgePermissions('membership:read')
  async memberships(@Param('id', ParseUUIDPipe) id: string) {
    return { data: await this.listMemberships.execute(id) };
  }

  @Get(':id/effective-permissions')
  @RequireEdgePermissions('authorization:roles:read')
  async effectivePermissions(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('verticalId') verticalId?: string,
  ) {
    return {
      data: await this.resolvePermissions.execute({
        administratorId: id,
        verticalId,
      }),
    };
  }
}

@ApiTags('edge-invitations')
@EdgeRoute()
@Controller('edge/invitations')
export class EdgeInvitationsController {
  constructor(
    private readonly acceptInvitation: AcceptInvitationUseCase,
    private readonly jwtValidation: EdgeJwtValidationService,
  ) {}

  @Post('accept')
  @Public()
  @ApiOperation({ summary: 'Accept Edge invitation (single-use token)' })
  async accept(
    @Headers('authorization') authorization: string | undefined,
    @Body()
    body: {
      token: string;
      displayName?: string;
    },
  ) {
    const bearer = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!bearer)
      throw new UnauthorizedException('A Keycloak bearer token is required');
    let identity: Awaited<
      ReturnType<EdgeJwtValidationService['validateToken']>
    >;
    try {
      identity = await this.jwtValidation.validateToken(bearer);
    } catch {
      throw new UnauthorizedException('The Keycloak bearer token is invalid');
    }
    if (!identity.email || !identity.emailVerified) {
      throw new ForbiddenException('A verified Keycloak email is required');
    }
    const data = await this.acceptInvitation.execute({
      token: body.token,
      externalIdentityId: identity.subjectId,
      email: identity.email,
      emailVerified: identity.emailVerified,
      displayName: body.displayName,
    });
    return { data };
  }
}
