import type {
  VerticalMarketReadinessAssessment,
  VerticalMarketTarget,
} from '../vertical-market/vertical-market.entity.js';

export const VERTICAL_MARKET_REPOSITORY_PORT = Symbol('VERTICAL_MARKET_REPOSITORY_PORT');

export interface VerticalMarketRepositoryPort {
  upsertTarget(input: {
    verticalId: string;
    marketId: string;
    status?: string;
    notes?: string | null;
    actorId?: string | null;
  }): Promise<VerticalMarketTarget>;

  listTargets(filter: {
    verticalId?: string;
    marketId?: string;
    limit?: number;
  }): Promise<readonly VerticalMarketTarget[]>;

  findTarget(
    verticalId: string,
    marketId: string,
  ): Promise<VerticalMarketTarget | null>;

  createAssessment(input: {
    verticalId: string;
    marketId: string;
    targetId?: string | null;
    assessmentVersion: number;
    status: string;
    result: string | null;
    checks: unknown;
    blockers: unknown;
    warnings: unknown;
    actorId?: string | null;
  }): Promise<VerticalMarketReadinessAssessment>;

  listAssessments(filter: {
    verticalId?: string;
    marketId?: string;
    limit?: number;
  }): Promise<readonly VerticalMarketReadinessAssessment[]>;

  findAssessmentById(id: string): Promise<VerticalMarketReadinessAssessment | null>;

  nextAssessmentVersion(verticalId: string, marketId: string): Promise<number>;

  transitionAssessment(input: {
    id: string;
    status: string;
    result?: string | null;
    decisionRationale?: string | null;
    reviewerId?: string | null;
    actorId?: string | null;
    expectedRowVersion: number;
  }): Promise<VerticalMarketReadinessAssessment>;
}
