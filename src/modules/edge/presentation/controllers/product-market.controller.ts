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
  EvaluateProductMarketReadinessUseCase,
  ListProductMarketReadinessUseCase,
  ListProductMarketTargetsUseCase,
  TransitionProductMarketReadinessUseCase,
  UpsertProductMarketTargetUseCase,
} from '../../application/product-market/product-market.use-cases.js';

@ApiTags('edge-product-market')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/product-market')
export class EdgeProductMarketController {
  constructor(
    private readonly edgeContext: EdgeContextService,
    private readonly upsertTarget: UpsertProductMarketTargetUseCase,
    private readonly listTargets: ListProductMarketTargetsUseCase,
    private readonly evaluate: EvaluateProductMarketReadinessUseCase,
    private readonly listAssessments: ListProductMarketReadinessUseCase,
    private readonly transition: TransitionProductMarketReadinessUseCase,
  ) {}

  @Get('targets')
  @RequireEdgePermissions(
    'platform:product_market:read',
    'platform:commercial:markets:read',
  )
  async getTargets(
    @Query('productId') productId?: string,
    @Query('marketId') marketId?: string,
    @Query('limit') limit = '50',
  ) {
    return {
      data: await this.listTargets.execute({
        productId,
        marketId,
        limit: Math.min(Number(limit) || 50, 200),
      }),
    };
  }

  @Post('targets')
  @RequireEdgePermissions(
    'platform:product_market:manage',
    'platform:commercial:markets:manage',
  )
  async postTarget(
    @Body()
    body: {
      productId: string;
      marketId: string;
      status?: string;
      notes?: string | null;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.upsertTarget.execute({
        actorId: ctx.administratorId!,
        productId: body.productId,
        marketId: body.marketId,
        status: body.status,
        notes: body.notes,
      }),
    };
  }

  @Get('readiness')
  @RequireEdgePermissions(
    'platform:product_market:read',
    'platform:readiness:evaluate',
    'platform:commercial:markets:read',
  )
  async getReadiness(
    @Query('productId') productId?: string,
    @Query('marketId') marketId?: string,
    @Query('limit') limit = '50',
  ) {
    return {
      data: await this.listAssessments.execute({
        productId,
        marketId,
        limit: Math.min(Number(limit) || 50, 200),
      }),
    };
  }

  @Post('readiness/evaluate')
  @RequireEdgePermissions(
    'platform:product_market:manage',
    'platform:readiness:evaluate',
  )
  async postEvaluate(
    @Body() body: { productId: string; marketId: string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.evaluate.execute({
        actorId: ctx.administratorId!,
        productId: body.productId,
        marketId: body.marketId,
      }),
    };
  }

  @Post('readiness/:id/transition')
  @RequireEdgePermissions(
    'platform:product_market:manage',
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
