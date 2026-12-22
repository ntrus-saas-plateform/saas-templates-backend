import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeRoute, RequireEdgePermissions } from '../../../../shared/auth/decorators.js';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  CancelTenantProvisioningRunUseCase,
  GetTenantProvisioningRunUseCase,
  ListTenantProvisioningRunsUseCase,
  RetryTenantProvisioningRunUseCase,
  StartTenantProvisioningRunUseCase,
} from '../../application/tenant-provisioning/tenant-provisioning.use-cases.js';
import { TENANT_PROVISIONING_STAGES } from '../../domain/tenant-provisioning/tenant-provisioning-run.js';

type EdgeRequest = { user?: { sub?: string; id?: string } };
const actorId = (req: EdgeRequest) => req.user?.sub ?? req.user?.id ?? 'unknown';
const STATUSES = new Set(['PENDING', 'RUNNING', 'WAITING', 'SUCCEEDED', 'FAILED', 'CANCELLED']);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function reason(body: { reason?: unknown } | undefined): string {
  const r = typeof body?.reason === 'string' ? body.reason.trim() : '';
  if (r.length < 3 || r.length > 500) throw new DomainError(ErrorCode.VALIDATION_ERROR, 'reason (3–500 chars) is required');
  return r;
}

/**
 * P7 Tenant Provisioning runs — the master saga that chains placement,
 * infrastructure, identity, Business Backend, readiness, activation and registry.
 * The console never calls domain systems directly: it starts/retries/cancels runs.
 */
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/provisioning/tenant-runs')
export class EdgeTenantProvisioningController {
  constructor(
    private readonly list: ListTenantProvisioningRunsUseCase,
    private readonly get: GetTenantProvisioningRunUseCase,
    private readonly start: StartTenantProvisioningRunUseCase,
    private readonly retry: RetryTenantProvisioningRunUseCase,
    private readonly cancel: CancelTenantProvisioningRunUseCase,
  ) {}

  @Get()
  @RequireEdgePermissions('platform:tenant_provisioning:read')
  async index(
    @Query('status') status?: string,
    @Query('verticalId') verticalId?: string,
    @Query('provisioningRequestId') provisioningRequestId?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    if (status && !STATUSES.has(status)) throw new DomainError(ErrorCode.VALIDATION_ERROR, 'invalid status');
    if (verticalId && !UUID_RE.test(verticalId)) throw new DomainError(ErrorCode.VALIDATION_ERROR, 'verticalId must be a UUID');
    if (provisioningRequestId && !UUID_RE.test(provisioningRequestId)) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'provisioningRequestId must be a UUID');
    }
    const res = await this.list.execute({
      status, verticalId, provisioningRequestId,
      limit: Math.min(Math.max(Number(limit) || 50, 1), 200),
      offset: Math.max(Number(offset) || 0, 0),
    });
    return { data: res.items, pagination: { total: res.total }, stages: TENANT_PROVISIONING_STAGES };
  }

  @Get(':id')
  @RequireEdgePermissions('platform:tenant_provisioning:read')
  async show(@Param('id', new ParseUUIDPipe()) id: string) {
    const res = await this.get.execute(id);
    return { data: { ...res, stageOrder: TENANT_PROVISIONING_STAGES } };
  }

  @Post()
  @RequireEdgePermissions('platform:tenant_provisioning:operate')
  async create(@Body() body: { provisioningRequestId?: string }, @Req() req: EdgeRequest) {
    if (!body?.provisioningRequestId || !UUID_RE.test(body.provisioningRequestId)) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'provisioningRequestId (UUID) is required');
    }
    return { data: await this.start.execute({ actorId: actorId(req), provisioningRequestId: body.provisioningRequestId }) };
  }

  @Post(':id/retry')
  @RequireEdgePermissions('platform:tenant_provisioning:operate')
  async retryRun(@Param('id', new ParseUUIDPipe()) id: string, @Body() body: { reason?: string }, @Req() req: EdgeRequest) {
    return { data: await this.retry.execute({ actorId: actorId(req), runId: id, reason: reason(body) }) };
  }

  @Post(':id/cancel')
  @RequireEdgePermissions('platform:tenant_provisioning:operate')
  async cancelRun(@Param('id', new ParseUUIDPipe()) id: string, @Body() body: { reason?: string }, @Req() req: EdgeRequest) {
    return { data: await this.cancel.execute({ actorId: actorId(req), runId: id, reason: reason(body) }) };
  }
}
