import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeRoute, RequireEdgePermissions } from '../../../../shared/auth/decorators.js';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { GetProvisioningOverviewUseCase } from '../../application/provisioning/provisioning-overview.use-case.js';

const SLOTS = new Set(['PROD', 'STAGING', 'DR', 'TEMP_TEST']);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseDate(v: string | undefined, name: string): Date | undefined {
  if (!v) return undefined;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, `${name} must be an ISO date`);
  }
  return d;
}

/** P7 Provisioning Overview — read-only operator dashboard (spec §3). */
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/provisioning')
export class EdgeProvisioningOverviewController {
  constructor(private readonly overview: GetProvisioningOverviewUseCase) {}

  @Get('overview')
  @RequireEdgePermissions('platform:provisioning_requests:read')
  get(
    @Query('verticalId') verticalId?: string,
    @Query('environmentSlot') environmentSlot?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    if (verticalId && !UUID_RE.test(verticalId)) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'verticalId must be a UUID');
    }
    const slot = environmentSlot?.trim().toUpperCase();
    if (slot && !SLOTS.has(slot)) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'environmentSlot must be PROD, STAGING, DR or TEMP_TEST');
    }
    return this.overview.execute({
      verticalId: verticalId || undefined,
      environmentSlot: slot || undefined,
      from: parseDate(from, 'from'),
      to: parseDate(to, 'to'),
    });
  }
}
