import { Body, Controller, Get, Param, Post, Query, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EdgeRoute, RequireEdgePermissions, RequireEdgeServiceIdentity } from '../../../../shared/auth/decorators.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import {
  ClaimStepUseCase,
  CompleteStepUseCase,
  FailStepUseCase,
  ListWorkflowResourcesUseCase,
  RenewLeaseUseCase,
  WorkerHeartbeatUseCase,
} from '../../application/workflow/workflow.use-cases.js';
import {
  ClaimStepDto,
  CompleteStepDto,
  FailStepDto,
  RenewLeaseDto,
  WorkerHeartbeatDto,
  WorkflowPaginationQueryDto,
} from '../dto/workflow.dto.js';

type EdgeRequest = { user?: { sub?: string; id?: string } };

function actorId(req: EdgeRequest): string {
  return req.user?.sub ?? req.user?.id ?? 'unknown';
}

@ApiTags('edge-p7-workflow-workers')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/workflow-workers')
export class EdgeWorkflowWorkerController {
  constructor(
    private readonly lists: ListWorkflowResourcesUseCase,
    private readonly claim: ClaimStepUseCase,
    private readonly renew: RenewLeaseUseCase,
    private readonly complete: CompleteStepUseCase,
    private readonly fail: FailStepUseCase,
    private readonly heartbeat: WorkerHeartbeatUseCase,
    private readonly edgeContext: EdgeContextService,
  ) {}

  @Get()
  @RequireEdgePermissions('platform:workflow:read')
  @ApiOperation({ summary: 'List registered workers (no secrets)' })
  listWorkers(@Query() query: WorkflowPaginationQueryDto) {
    return this.lists.listWorkers({
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
      status: query.status,
      q: query.q,
    });
  }

  @Post('heartbeat')
  @RequireEdgePermissions('platform:workflow:worker')
  @RequireEdgeServiceIdentity()
  @ApiOperation({ summary: 'Worker heartbeat / registration' })
  @ApiBody({ type: WorkerHeartbeatDto })
  beat(@Body() body: WorkerHeartbeatDto) {
    const identity = this.edgeContext.get();
    const workerId = this.getWorkerId(body.workerId);
    return this.heartbeat.execute({
      ...body,
      workerId,
      identity:
        identity.identityType === 'SERVICE'
          ? `edge-service:${identity.serviceIdentityId}`
          : body.identity,
    });
  }

  @Post('claim')
  @RequireEdgePermissions('platform:workflow:worker')
  @RequireEdgeServiceIdentity()
  @ApiOperation({ summary: 'Atomically claim next eligible step (FOR UPDATE SKIP LOCKED)' })
  @ApiBody({ type: ClaimStepDto })
  claimStep(@Body() body: ClaimStepDto) {
    return this.claim.execute({
      workerId: this.getWorkerId(body.workerId),
      leaseMs: body.leaseMs,
      handlerKeys:
        this.edgeContext.get().identityType === 'SERVICE'
          ? [...this.edgeContext.get().serviceResourceScopes]
          : undefined,
    });
  }

  @Post('steps/:stepId/renew')
  @RequireEdgePermissions('platform:workflow:worker')
  @RequireEdgeServiceIdentity()
  @ApiBody({ type: RenewLeaseDto })
  renewLease(@Param('stepId') stepId: string, @Body() body: RenewLeaseDto) {
    return this.renew.execute({
      stepId,
      workerId: this.getWorkerId(body.workerId),
      fencingToken: body.fencingToken,
      expectedVersion: body.expectedVersion,
      leaseMs: body.leaseMs,
    });
  }

  @Post('steps/:stepId/complete')
  @RequireEdgePermissions('platform:workflow:worker')
  @RequireEdgeServiceIdentity()
  @ApiBody({ type: CompleteStepDto })
  completeStep(
    @Req() req: EdgeRequest,
    @Param('stepId') stepId: string,
    @Body() body: CompleteStepDto,
  ) {
    return this.complete.execute({
      actorId: this.getWorkerId(actorId(req)),
      stepId,
      workerId: this.getWorkerId(body.workerId),
      fencingToken: body.fencingToken,
      expectedVersion: body.expectedVersion,
      outputSnapshot: body.outputSnapshot,
      checkpoint: body.checkpoint,
    });
  }

  @Post('steps/:stepId/fail')
  @RequireEdgePermissions('platform:workflow:worker')
  @RequireEdgeServiceIdentity()
  @ApiBody({ type: FailStepDto })
  failStep(@Req() req: EdgeRequest, @Param('stepId') stepId: string, @Body() body: FailStepDto) {
    return this.fail.execute({
      actorId: this.getWorkerId(actorId(req)),
      stepId,
      workerId: this.getWorkerId(body.workerId),
      fencingToken: body.fencingToken,
      expectedVersion: body.expectedVersion,
      errorClass: body.errorClass,
      diagnostics: body.diagnostics,
    });
  }

  private getWorkerId(requestedWorkerId: string): string {
    const identity = this.edgeContext.get();
    if (identity.identityType !== 'SERVICE') return requestedWorkerId;
    if (!identity.serviceIdentityId)
      throw new UnauthorizedException('Service identity context is incomplete');
    return `edge-service:${identity.serviceIdentityId}`;
  }
}
