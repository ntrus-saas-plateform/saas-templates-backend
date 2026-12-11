import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  EdgeRoute,
  RequireEdgePermissions,
  RequireStepUp,
} from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import { IamGovernanceUseCases } from '../../application/iam-governance/iam-governance.use-cases.js';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@ApiTags('edge-iam-governance')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/iam')
export class EdgeIamGovernanceController {
  constructor(
    private readonly edgeContext: EdgeContextService,
    private readonly iam: IamGovernanceUseCases,
  ) {}

  @Get('dashboard')
  @RequireEdgePermissions('audit:read')
  async dashboard() {
    return { data: await this.iam.dashboard() };
  }

  @Post('delegations/:id/approve')
  @RequireEdgePermissions('delegation:approve')
  async approveDelegation(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return { data: await this.iam.approveDelegation(id, ctx.administratorId!) };
  }

  @Get('privileged-access')
  @RequireEdgePermissions('emergency-access:approve')
  async privilegedRequests(@Query('status') status?: string) {
    return { data: await this.iam.privilegedRequests(status) };
  }
  @Post('privileged-access')
  @RequireEdgePermissions('emergency-access:request')
  async createPrivilegedRequest(
    @Body() body: { permissionCode: string; justification: string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.createPrivilegedRequest({
        requesterId: ctx.administratorId!,
        permissionCode: body.permissionCode,
        justification: body.justification,
      }),
    };
  }
  @Post('privileged-access/:id/approve')
  @RequireEdgePermissions('emergency-access:approve')
  @RequireStepUp('1')
  async approvePrivileged(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { ttlMinutes?: number },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.approvePrivilegedRequest(
        id,
        ctx.administratorId!,
        body.ttlMinutes ?? 60,
      ),
    };
  }
  @Post('privileged-access/:id/deny')
  @RequireEdgePermissions('emergency-access:approve')
  async denyPrivileged(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason: string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.denyPrivilegedRequest(
        id,
        ctx.administratorId!,
        body.reason,
      ),
    };
  }
  @Post('privileged-access/:id/revoke')
  @RequireEdgePermissions('emergency-access:revoke')
  @RequireStepUp('1')
  async revokePrivileged(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason?: string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.revokePrivilegedRequest(
        id,
        ctx.administratorId!,
        body.reason ?? 'Revoked by administrator',
      ),
    };
  }

  @Get('access-reviews')
  @RequireEdgePermissions('iam:access-reviews:read')
  async accessReviews(@Query('status') status?: string) {
    return { data: await this.iam.accessReviews(status) };
  }
  @Get('access-reviews/:campaignId/items')
  @RequireEdgePermissions('iam:access-reviews:read')
  async accessReviewItems(
    @Param('campaignId', ParseUUIDPipe) campaignId: string,
  ) {
    return { data: await this.iam.accessReviewItems(campaignId) };
  }
  @Post('access-reviews')
  @RequireEdgePermissions('iam:access-reviews:create')
  async createAccessReview(
    @Body()
    body: {
      name: string;
      description?: string | null;
      scope?: Record<string, unknown>;
      reviewerId?: string | null;
      dueAt?: string | null;
    },
  ) {
    if (typeof body.name !== 'string')
      throw new BadRequestException('name is required');
    if (
      body.reviewerId !== undefined &&
      body.reviewerId !== null &&
      !UUID_PATTERN.test(body.reviewerId)
    )
      throw new BadRequestException('reviewerId must be a UUID');
    if (
      body.scope !== undefined &&
      (!body.scope || typeof body.scope !== 'object' || Array.isArray(body.scope))
    )
      throw new BadRequestException('scope must be an object');
    if (
      body.dueAt !== undefined &&
      body.dueAt !== null &&
      typeof body.dueAt !== 'string'
    )
      throw new BadRequestException('dueAt must be a date string');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.createAccessReview({
        ...body,
        scope: body.scope ?? {},
        createdBy: ctx.administratorId!,
      }),
    };
  }
  @Post('access-reviews/:campaignId/items')
  @RequireEdgePermissions('iam:access-reviews:manage')
  async addReviewItem(
    @Param('campaignId', ParseUUIDPipe) campaignId: string,
    @Body() body: { administratorId: string; roleIds?: string[] },
  ) {
    if (!UUID_PATTERN.test(body.administratorId))
      throw new BadRequestException('administratorId must be a UUID');
    if (
      !Array.isArray(body.roleIds ?? []) ||
      (body.roleIds ?? []).some((id) => !UUID_PATTERN.test(id))
    )
      throw new BadRequestException('roleIds must be UUIDs');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.addAccessReviewItem(
        campaignId,
        body.administratorId,
        body.roleIds ?? [],
        ctx.administratorId!,
      ),
    };
  }
  @Post('access-reviews/items/:itemId/decide')
  @RequireEdgePermissions('iam:access-reviews:manage')
  @RequireStepUp('1')
  async decideReviewItem(
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body()
    body: {
      decision: 'KEEP' | 'REDUCE' | 'REMOVE';
      justification?: string;
      retainedAssignmentIds?: string[];
    },
  ) {
    if (!['KEEP', 'REDUCE', 'REMOVE'].includes(body.decision))
      throw new BadRequestException('Unsupported access review decision');
    if (
      !Array.isArray(body.retainedAssignmentIds ?? []) ||
      (body.retainedAssignmentIds ?? []).some(
        (id) => !UUID_PATTERN.test(id),
      )
    )
      throw new BadRequestException('retainedAssignmentIds must be UUIDs');
    if (
      body.justification !== undefined &&
      typeof body.justification !== 'string'
    )
      throw new BadRequestException('justification must be a string');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.decideAccessReviewItem(
        itemId,
        ctx.administratorId!,
        body.decision,
        body.justification,
        body.retainedAssignmentIds ?? [],
      ),
    };
  }
  @Post('access-reviews/:campaignId/complete')
  @RequireEdgePermissions('iam:access-reviews:manage')
  async completeReview(@Param('campaignId', ParseUUIDPipe) campaignId: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.completeAccessReview(
        campaignId,
        ctx.administratorId!,
      ),
    };
  }

  @Get('service-identities')
  @RequireEdgePermissions('platform:administrators:read')
  async serviceIdentities(@Query('status') status?: string) {
    return { data: await this.iam.serviceIdentities(status) };
  }
  @Post('service-identities')
  @RequireEdgePermissions('iam:service-identities:create')
  @RequireStepUp('1')
  @Header('Cache-Control', 'no-store')
  @Header('Pragma', 'no-cache')
  async createServiceIdentity(
    @Body()
    body: {
      code: string;
      name: string;
      description?: string | null;
      ownerAdministratorId?: string | null;
      oauthScopes?: string[];
      permissionCodes?: string[];
      resourceScopes?: string[];
      expiresAt?: string | null;
    },
  ) {
    if (
      typeof body.code !== 'string' ||
      typeof body.name !== 'string' ||
      (body.description !== undefined &&
        body.description !== null &&
        typeof body.description !== 'string') ||
      (body.ownerAdministratorId !== undefined &&
        body.ownerAdministratorId !== null &&
        !UUID_PATTERN.test(body.ownerAdministratorId)) ||
      (body.expiresAt !== undefined &&
        body.expiresAt !== null &&
        typeof body.expiresAt !== 'string') ||
      (body.oauthScopes !== undefined &&
        (!Array.isArray(body.oauthScopes) ||
          body.oauthScopes.some((scope) => typeof scope !== 'string'))) ||
      (body.permissionCodes !== undefined &&
        (!Array.isArray(body.permissionCodes) ||
          body.permissionCodes.some(
            (permission) => typeof permission !== 'string',
          ))) ||
      (body.resourceScopes !== undefined &&
        (!Array.isArray(body.resourceScopes) ||
          body.resourceScopes.some((scope) => typeof scope !== 'string')))
    )
      throw new BadRequestException('Invalid service identity fields');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.createServiceIdentity({
        ...body,
        oauthScopes: body.oauthScopes ?? [],
        permissionCodes: body.permissionCodes ?? [],
        resourceScopes: body.resourceScopes ?? [],
        actorPermissions: ctx.permissions,
        createdBy: ctx.administratorId!,
      }),
    };
  }
  @Post('service-identities/:id/activate')
  @RequireEdgePermissions('iam:service-identities:manage')
  @RequireStepUp('1')
  async activateServiceIdentity(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.activateServiceIdentity(id, ctx.administratorId!),
    };
  }
  @Post('service-identities/:id/suspend')
  @RequireEdgePermissions('iam:service-identities:manage')
  async suspendServiceIdentity(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.suspendServiceIdentity(id, ctx.administratorId!),
    };
  }
  @Post('service-identities/:id/revoke')
  @RequireEdgePermissions('iam:service-identities:manage')
  @RequireStepUp('1')
  async revokeServiceIdentity(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.revokeServiceIdentity(id, ctx.administratorId!),
    };
  }
  @Post('service-identities/:id/credentials')
  @RequireEdgePermissions('iam:service-identities:manage')
  @RequireStepUp('1')
  @Header('Cache-Control', 'no-store')
  @Header('Pragma', 'no-cache')
  async addCredential(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { expiresAt?: string | null },
  ) {
    if (
      body.expiresAt !== undefined &&
      body.expiresAt !== null &&
      typeof body.expiresAt !== 'string'
    )
      throw new BadRequestException('expiresAt must be a date string');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.rotateServiceIdentityCredential(
        id,
        ctx.administratorId!,
        body.expiresAt,
      ),
    };
  }

  @Get('policies')
  @RequireEdgePermissions('security:policies:read')
  async policies(@Query('status') status?: string) {
    return { data: await this.iam.policies(status) };
  }
  @Post('policies')
  @RequireEdgePermissions('iam:policies:manage')
  async upsertPolicy(
    @Body()
    body: {
      code: string;
      name: string;
      description?: string | null;
      policyData: Record<string, unknown>;
      effectiveAt?: string | null;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.upsertPolicy({
        ...body,
        actorId: ctx.administratorId!,
      }),
    };
  }
  @Post('policies/:id/activate')
  @RequireEdgePermissions('iam:policies:manage')
  @RequireStepUp('1')
  async activatePolicy(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return { data: await this.iam.activatePolicy(id, ctx.administratorId!) };
  }

  @Get('notifications')
  @RequireEdgePermissions('audit:read')
  async notifications(@Query('limit') limit = '100') {
    return { data: await this.iam.notifications(Number(limit) || 100) };
  }
  @Post('notifications')
  @RequireEdgePermissions('iam:notifications:create')
  async notify(
    @Body()
    body: {
      eventType: string;
      recipientAdministratorId?: string | null;
      subjectType?: string | null;
      subjectId?: string | null;
      payload?: Record<string, unknown>;
    },
  ) {
    if (
      typeof body.eventType !== 'string' ||
      (body.recipientAdministratorId !== undefined &&
        body.recipientAdministratorId !== null &&
        !UUID_PATTERN.test(body.recipientAdministratorId)) ||
      (body.subjectId !== undefined &&
        body.subjectId !== null &&
        !UUID_PATTERN.test(body.subjectId)) ||
      (body.payload !== undefined &&
        (!body.payload ||
          typeof body.payload !== 'object' ||
          Array.isArray(body.payload)))
    )
      throw new BadRequestException('Invalid IAM notification fields');
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.iam.notify({
        ...body,
        actorId: ctx.administratorId!,
      }),
    };
  }
}
