import type {
  ProductMarketReadinessAssessment,
  ProductMarketTarget,
} from '../product-market/product-market.entity.js';

export const PRODUCT_MARKET_REPOSITORY_PORT = Symbol('PRODUCT_MARKET_REPOSITORY_PORT');

export interface ProductMarketRepositoryPort {
  upsertTarget(input: {
    productId: string;
    marketId: string;
    status?: string;
    notes?: string | null;
    actorId?: string | null;
  }): Promise<ProductMarketTarget>;

  listTargets(filter: {
    productId?: string;
    marketId?: string;
    limit?: number;
  }): Promise<readonly ProductMarketTarget[]>;

  findTarget(
    productId: string,
    marketId: string,
  ): Promise<ProductMarketTarget | null>;

  createAssessment(input: {
    productId: string;
    marketId: string;
    targetId?: string | null;
    assessmentVersion: number;
    status: string;
    result: string | null;
    checks: unknown;
    blockers: unknown;
    warnings: unknown;
    actorId?: string | null;
  }): Promise<ProductMarketReadinessAssessment>;

  listAssessments(filter: {
    productId?: string;
    marketId?: string;
    limit?: number;
  }): Promise<readonly ProductMarketReadinessAssessment[]>;

  findAssessmentById(id: string): Promise<ProductMarketReadinessAssessment | null>;

  nextAssessmentVersion(productId: string, marketId: string): Promise<number>;

  transitionAssessment(input: {
    id: string;
    status: string;
    result?: string | null;
    decisionRationale?: string | null;
    reviewerId?: string | null;
    actorId?: string | null;
    expectedRowVersion: number;
  }): Promise<ProductMarketReadinessAssessment>;
}
