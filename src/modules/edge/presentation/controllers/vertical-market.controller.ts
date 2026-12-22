import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { EdgeRoute, RequireEdgePermissions } from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import {
  EvaluateVerticalMarketReadinessUseCase,
  ListVerticalMarketReadinessUseCase,
  ListVerticalMarketTargetsUseCase,
  TransitionVerticalMarketReadinessUseCase,
  UpsertVerticalMarketTargetUseCase,
} from '../../application/vertical-market/vertical-market.use-cases.js';

@ApiTags('edge-vertical-market')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/vertical-market')
export class EdgeVerticalMarketController {
  constructor(
    private readonly edgeContext: EdgeContextService,
    private readonly upsertTarget: UpsertVerticalMarketTargetUseCase,
    private readonly listTargets: ListVerticalMarketTargetsUseCase,
    private readonly evaluate: EvaluateVerticalMarketReadinessUseCase,
    private readonly listAssessments: ListVerticalMarketReadinessUseCase,
    private readonly transition: TransitionVerticalMarketReadinessUseCase,
  ) {}

  @Get('targets')
  @RequireEdgePermissions(
    'platform:vertical_market:read',
    'platform:commercial:markets:read',
  )
  async getTargets(
    @Query('verticalId') verticalId?: string,
    @Query('marketId') marketId?: string,
    @Query('limit') limit = '50',
  ) {
    return {
      data: await this.listTargets.execute({
        verticalId,
        marketId,
        limit: Math.min(Number(limit) || 50, 200),
      }),
    };
  }

  @Post('targets')
  @RequireEdgePermissions(
    'platform:vertical_market:manage',
    'platform:commercial:markets:manage',
  )
  async postTarget(
    @Body()
    body: {
      verticalId: string;
      marketId: string;
      status?: string;
      notes?: string | null;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.upsertTarget.execute({
        actorId: ctx.administratorId!,
        verticalId: body.verticalId,
        marketId: body.marketId,
        status: body.status,
        notes: body.notes,
      }),
    };
  }

  @Get('readiness')
  @RequireEdgePermissions(
    'platform:vertical_market:read',
    'platform:readiness:evaluate',
    'platform:commercial:markets:read',
  )
  async getReadiness(
    @Query('verticalId') verticalId?: string,
    @Query('marketId') marketId?: string,
    @Query('limit') limit = '50',
  ) {
    return {
      data: await this.listAssessments.execute({
        verticalId,
        marketId,
        limit: Math.min(Number(limit) || 50, 200),
      }),
    };
  }

  @Post('readiness/evaluate')
  @RequireEdgePermissions(
    'platform:vertical_market:manage',
    'platform:readiness:evaluate',
  )
  async postEvaluate(
    @Body() body: { verticalId: string; marketId: string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.evaluate.execute({
        actorId: ctx.administratorId!,
        verticalId: body.verticalId,
        marketId: body.marketId,
      }),
    };
  }

  @Post('readiness/:id/transition')
  @RequireEdgePermissions(
    'platform:vertical_market:manage',
    'platform:readiness:evaluate',
  )
  async postTransition(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      toStatus: string;
      decisionRationale?: string | null;
      expectedRowVersion: number;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.transition.execute({
        actorId: ctx.administratorId!,
        id,
        toStatus: body.toStatus,
        decisionRationale: body.decisionRationale,
        expectedRowVersion: body.expectedRowVersion,
      }),
    };
  }
}
