import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EdgeRoute, RequireEdgePermissions } from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import {
  RUNTIME_STATUS_USE_CASE,
  type RuntimeStatusReport,
  type RuntimeStatusUseCase,
} from '../../application/platform/runtime-status.use-case.js';

/**
 * Live status lights for the console:
 * business backend reachability + per-vertical BB runtime (green/red blink UI).
 *
 * UX00-RUN-001 / PER-004:
 * - Optional workspace guard enriches vertical-scoped permissions when a session exists.
 * - Response redacts internal BB URL and tenant refs from the public DTO.
 */
@ApiTags('edge-platform')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/platform')
export class EdgeRuntimeStatusController {
  constructor(
    @Inject(RUNTIME_STATUS_USE_CASE)
    private readonly runtimeStatus: RuntimeStatusUseCase,
  ) {}

  @Get('runtime-status')
  @RequireEdgePermissions(
    'workspace:read',
    'platform:operations:overview:read',
    'platform:service_catalog:read',
  )
  @ApiOperation({
    summary: 'Live reachability of the business backend and each vertical runtime',
  })
  async getRuntimeStatus(): Promise<{ data: RuntimeStatusReport }> {
    const report = await this.runtimeStatus.execute();
    return {
      data: {
        ...report,
        businessBackend: {
          ...report.businessBackend,
          url: null,
        },
        verticals: report.verticals.map((v) => ({
          ...v,
          tenantRef: null,
        })),
      },
    };
  }
}
