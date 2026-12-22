import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { EdgeRoute, RequireEdgePermissions } from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { TenantDomainService } from '../../application/tenant-domain/tenant-domain.service.js';

type EdgeRequest = { user?: { sub?: string; id?: string } };
const actorId = (req: EdgeRequest) => req.user?.sub ?? req.user?.id ?? 'unknown';

const READ = 'platform:tenant_domains:read';
const OPERATE = 'platform:tenant_domains:operate';

function text(value: unknown, name: string, min: number, max: number): string {
  const v = typeof value === 'string' ? value.trim() : '';
  if (v.length < min || v.length > max) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `${name} (${min}–${max} characters) is required`,
    );
  }
  return v;
}

/** The subdomain of each Vertical Tenant (one, shared by its organizations) and its custom domains. */
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/provisioning/tenant-domains')
export class EdgeTenantDomainController {
  constructor(private readonly domains: TenantDomainService) {}

  @Get()
  @RequireEdgePermissions(READ)
  async index(
    @Query('q') q?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const res = await this.domains.list({
      q: q?.slice(0, 253),
      limit: Math.min(Math.max(Number(limit) || 50, 1), 200),
      offset: Math.max(Number(offset) || 0, 0),
    });
    return {
      data: res.items,
      pagination: { total: res.total },
      capabilities: this.domains.capabilities(),
    };
  }

  @Get('tenants/:tenantId')
  @RequireEdgePermissions(READ)
  async forTenant(@Param('tenantId', ParseUUIDPipe) tenantId: string) {
    return { data: await this.domains.forTenant(tenantId) };
  }

  @Post('tenants/:tenantId')
  @RequireEdgePermissions(OPERATE)
  async add(
    @Param('tenantId', ParseUUIDPipe) verticalTenantId: string,
    @Body() body: { hostname?: string },
    @Req() req: EdgeRequest,
  ) {
    const hostname = text(body?.hostname, 'hostname', 3, 253);
    return {
      data: await this.domains.addCustom({ verticalTenantId, hostname, actorId: actorId(req) }),
    };
  }

  /** Tenants provisioned before subdomains existed. */
  @Post('tenants/:tenantId/subdomain')
  @RequireEdgePermissions(OPERATE)
  async assign(
    @Param('tenantId', ParseUUIDPipe) tenantId: string,
    @Req() req: EdgeRequest,
  ) {
    return { data: await this.domains.assignSubdomain(tenantId, actorId(req)) };
  }

  @Post(':id/check')
  @RequireEdgePermissions(OPERATE)
  async check(@Param('id', ParseUUIDPipe) id: string, @Req() req: EdgeRequest) {
    return { data: await this.domains.refresh(id, actorId(req)) };
  }

  @Post(':id/primary')
  @RequireEdgePermissions(OPERATE)
  async primary(@Param('id', ParseUUIDPipe) id: string, @Req() req: EdgeRequest) {
    return { data: await this.domains.makePrimary(id, actorId(req)) };
  }

  @Post(':id/remove')
  @RequireEdgePermissions(OPERATE)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason?: string },
    @Req() req: EdgeRequest,
  ) {
    const reason = text(body?.reason, 'reason', 3, 500);
    return { data: await this.domains.remove(id, actorId(req), reason) };
  }
}
