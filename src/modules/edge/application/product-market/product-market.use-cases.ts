import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { CommercialRepositoryPort } from '../../domain/ports/commercial-repository.port.js';
import type { ProductRepositoryPort } from '../../domain/ports/product-repository.port.js';
import type { ProductMarketRepositoryPort } from '../../domain/ports/product-market-repository.port.js';
import {
  assertProductMarketReadinessTransition,
  evaluateProductMarketReadiness,
  ProductMarketReadinessStatus,
  type ProductMarketReadinessAssessment,
  type ProductMarketTarget,
} from '../../domain/product-market/product-market.entity.js';

export class UpsertProductMarketTargetUseCase {
  constructor(
    private readonly productMarket: ProductMarketRepositoryPort,
    private readonly products: ProductRepositoryPort,
    private readonly commercial: CommercialRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    productId: string;
    marketId: string;
    status?: string;
    notes?: string | null;
  }): Promise<ProductMarketTarget> {
    const product = await this.products.findById(input.productId);
    if (!product) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Product not found');
    }
    const market = await this.commercial.getMarket(input.marketId);
    if (!market) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Market not found');
    }
    if (product.verticalId !== market.verticalId) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Product and market must belong to the same vertical workspace',
        [{ productVerticalId: product.verticalId, marketVerticalId: market.verticalId }],
      );
    }
    return this.productMarket.upsertTarget({
      productId: input.productId,
      marketId: input.marketId,
      status: input.status,
      notes: input.notes,
      actorId: input.actorId,
    });
  }
}

export class ListProductMarketTargetsUseCase {
  constructor(private readonly productMarket: ProductMarketRepositoryPort) {}

  execute(filter: { productId?: string; marketId?: string; limit?: number }) {
    return this.productMarket.listTargets(filter);
  }
}

export class EvaluateProductMarketReadinessUseCase {
  constructor(
    private readonly productMarket: ProductMarketRepositoryPort,
    private readonly products: ProductRepositoryPort,
    private readonly commercial: CommercialRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    productId: string;
    marketId: string;
  }): Promise<ProductMarketReadinessAssessment> {
    const product = await this.products.findById(input.productId);
    if (!product) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Product not found');
    }
    const market = await this.commercial.getMarket(input.marketId);
    if (!market) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Market not found');
    }

    let target = await this.productMarket.findTarget(input.productId, input.marketId);
    if (!target) {
      target = await this.productMarket.upsertTarget({
        productId: input.productId,
        marketId: input.marketId,
        status: 'TARGETED',
        actorId: input.actorId,
      });
    }

    const assessments = await this.commercial.listMarketAssessments(input.marketId);
    const evaluated = evaluateProductMarketReadiness({
      productVerticalId: product.verticalId,
      marketVerticalId: market.verticalId,
      targetStatus: target.status,
      marketStatus: market.marketStatus,
      marketAssessments: assessments.map((a) => ({
        dimension: a.dimension,
        unknown: a.unknown,
        sourceRef: a.sourceRef,
      })),
      productLifecycleStatus: product.lifecycleStatus,
    });

    const version = await this.productMarket.nextAssessmentVersion(
      input.productId,
      input.marketId,
    );

    return this.productMarket.createAssessment({
      productId: input.productId,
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

export class ListProductMarketReadinessUseCase {
  constructor(private readonly productMarket: ProductMarketRepositoryPort) {}

  execute(filter: { productId?: string; marketId?: string; limit?: number }) {
    return this.productMarket.listAssessments(filter);
  }
}

export class TransitionProductMarketReadinessUseCase {
  constructor(private readonly productMarket: ProductMarketRepositoryPort) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: string;
    decisionRationale?: string | null;
    expectedRowVersion: number;
  }): Promise<ProductMarketReadinessAssessment> {
    const current = await this.productMarket.findAssessmentById(input.id);
    if (!current) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Product-market readiness assessment not found',
      );
    }
    assertProductMarketReadinessTransition(current.status, input.toStatus);

    if (input.toStatus === ProductMarketReadinessStatus.APPROVED) {
      if (current.blockers.length > 0) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Cannot approve product-market readiness while mandatory blockers remain',
          [{ blockers: current.blockers }],
        );
      }
      if (
        current.status !== ProductMarketReadinessStatus.READY_FOR_REVIEW &&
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

    return this.productMarket.transitionAssessment({
      id: input.id,
      status: input.toStatus,
      result:
        input.toStatus === ProductMarketReadinessStatus.APPROVED
          ? 'READY'
          : input.toStatus === ProductMarketReadinessStatus.REJECTED
            ? 'NOT_READY'
            : undefined,
      decisionRationale: input.decisionRationale,
      reviewerId: input.actorId,
      actorId: input.actorId,
      expectedRowVersion: input.expectedRowVersion,
    });
  }
}
