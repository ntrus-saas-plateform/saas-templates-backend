import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { CommercialRepositoryPort } from '../../domain/ports/commercial-repository.port.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import type { VerticalMarketRepositoryPort } from '../../domain/ports/vertical-market-repository.port.js';
import {
  assertVerticalMarketReadinessTransition,
  evaluateVerticalMarketReadiness,
  VerticalMarketReadinessStatus,
  type VerticalMarketReadinessAssessment,
  type VerticalMarketTarget,
} from '../../domain/vertical-market/vertical-market.entity.js';

export class UpsertVerticalMarketTargetUseCase {
  constructor(
    private readonly verticalMarket: VerticalMarketRepositoryPort,
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly commercial: CommercialRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    verticalId: string;
    marketId: string;
    status?: string;
    notes?: string | null;
  }): Promise<VerticalMarketTarget> {
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    const market = await this.commercial.getMarket(input.marketId);
    if (!market) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Market not found');
    }
    if (vertical.verticalId !== market.verticalId) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Vertical and market must belong to the same vertical workspace',
        [{ verticalId: vertical.verticalId, marketVerticalId: market.verticalId }],
      );
    }
    return this.verticalMarket.upsertTarget({
      verticalId: input.verticalId,
      marketId: input.marketId,
      status: input.status,
      notes: input.notes,
      actorId: input.actorId,
    });
  }
}

export class ListVerticalMarketTargetsUseCase {
  constructor(private readonly verticalMarket: VerticalMarketRepositoryPort) {}

  execute(filter: { verticalId?: string; marketId?: string; limit?: number }) {
    return this.verticalMarket.listTargets(filter);
  }
}

export class EvaluateVerticalMarketReadinessUseCase {
  constructor(
    private readonly verticalMarket: VerticalMarketRepositoryPort,
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly commercial: CommercialRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    verticalId: string;
    marketId: string;
  }): Promise<VerticalMarketReadinessAssessment> {
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    const market = await this.commercial.getMarket(input.marketId);
    if (!market) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Market not found');
    }

    let target = await this.verticalMarket.findTarget(input.verticalId, input.marketId);
    if (!target) {
      target = await this.verticalMarket.upsertTarget({
        verticalId: input.verticalId,
        marketId: input.marketId,
        status: 'TARGETED',
        actorId: input.actorId,
      });
    }

    const assessments = await this.commercial.listMarketAssessments(input.marketId);
    const evaluated = evaluateVerticalMarketReadiness({
      verticalId: vertical.verticalId,
      marketVerticalId: market.verticalId,
      targetStatus: target.status,
      marketStatus: market.marketStatus,
      marketAssessments: assessments.map((a) => ({
        dimension: a.dimension,
        unknown: a.unknown,
        sourceRef: a.sourceRef,
      })),
      verticalLifecycleStatus: vertical.lifecycleStatus,
    });

    const version = await this.verticalMarket.nextAssessmentVersion(
      input.verticalId,
      input.marketId,
    );

    return this.verticalMarket.createAssessment({
      verticalId: input.verticalId,
      marketId: input.marketId,
      targetId: target.id,
      assessmentVersion: version,
      status: evaluated.status,
      result: evaluated.result,
      checks: evaluated.checks,
      blockers: evaluated.blockers,
      warnings: evaluated.warnings,
      actorId: input.actorId,
    });
  }
}

export class ListVerticalMarketReadinessUseCase {
  constructor(private readonly verticalMarket: VerticalMarketRepositoryPort) {}

  execute(filter: { verticalId?: string; marketId?: string; limit?: number }) {
    return this.verticalMarket.listAssessments(filter);
  }
}

export class TransitionVerticalMarketReadinessUseCase {
  constructor(private readonly verticalMarket: VerticalMarketRepositoryPort) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: string;
    decisionRationale?: string | null;
    expectedRowVersion: number;
  }): Promise<VerticalMarketReadinessAssessment> {
    const current = await this.verticalMarket.findAssessmentById(input.id);
    if (!current) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Vertical-market readiness assessment not found',
      );
    }
    assertVerticalMarketReadinessTransition(current.status, input.toStatus);

    if (input.toStatus === VerticalMarketReadinessStatus.APPROVED) {
      if (current.blockers.length > 0) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Cannot approve vertical-market readiness while mandatory blockers remain',
          [{ blockers: current.blockers }],
        );
      }
      if (
        current.status !== VerticalMarketReadinessStatus.READY_FOR_REVIEW &&
        current.result !== 'READY' &&
        current.result !== 'NEEDS_REVIEW'
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Assessment must be READY_FOR_REVIEW without blockers before approval',
          [{ status: current.status, result: current.result }],
        );
      }
    }

    return this.verticalMarket.transitionAssessment({
      id: input.id,
      status: input.toStatus,
      result:
        input.toStatus === VerticalMarketReadinessStatus.APPROVED
          ? 'READY'
          : input.toStatus === VerticalMarketReadinessStatus.REJECTED
            ? 'NOT_READY'
            : undefined,
      decisionRationale: input.decisionRationale,
      reviewerId: input.actorId,
      actorId: input.actorId,
      expectedRowVersion: input.expectedRowVersion,
    });
  }
}
