import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export enum ProductMarketTargetStatus {
  TARGETED = 'TARGETED',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  WITHDRAWN = 'WITHDRAWN',
}

export enum ProductMarketReadinessStatus {
  NOT_ASSESSED = 'NOT_ASSESSED',
  IN_PROGRESS = 'IN_PROGRESS',
  BLOCKED = 'BLOCKED',
  READY_FOR_REVIEW = 'READY_FOR_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

export enum ProductMarketReadinessResult {
  NOT_READY = 'NOT_READY',
  NEEDS_REVIEW = 'NEEDS_REVIEW',
  READY = 'READY',
  BLOCKED = 'BLOCKED',
}

export interface ProductMarketTarget {
  readonly id: string;
  readonly productId: string;
  readonly marketId: string;
  readonly status: ProductMarketTargetStatus | string;
  readonly notes: string | null;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
}

export interface ProductMarketReadinessCheck {
  readonly code: string;
  readonly passed: boolean;
  readonly message: string;
  readonly mandatory?: boolean;
}

export interface ProductMarketReadinessAssessment {
  readonly id: string;
  readonly productId: string;
  readonly marketId: string;
  readonly targetId: string | null;
  readonly assessmentVersion: number;
  readonly status: ProductMarketReadinessStatus | string;
  readonly result: ProductMarketReadinessResult | string | null;
  readonly checks: readonly ProductMarketReadinessCheck[];
  readonly blockers: readonly string[];
  readonly warnings: readonly string[];
  readonly decisionRationale: string | null;
  readonly reviewerId: string | null;
  readonly assessedAt: Date | null;
  readonly expiresAt: Date | null;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
  readonly rowVersion: number;
}

const ASSESSMENT_TRANSITIONS: Readonly<
  Record<ProductMarketReadinessStatus, readonly ProductMarketReadinessStatus[]>
> = {
  [ProductMarketReadinessStatus.NOT_ASSESSED]: [
    ProductMarketReadinessStatus.IN_PROGRESS,
  ],
  [ProductMarketReadinessStatus.IN_PROGRESS]: [
    ProductMarketReadinessStatus.BLOCKED,
    ProductMarketReadinessStatus.READY_FOR_REVIEW,
    ProductMarketReadinessStatus.REJECTED,
  ],
  [ProductMarketReadinessStatus.BLOCKED]: [
    ProductMarketReadinessStatus.IN_PROGRESS,
    ProductMarketReadinessStatus.REJECTED,
  ],
  [ProductMarketReadinessStatus.READY_FOR_REVIEW]: [
    ProductMarketReadinessStatus.APPROVED,
    ProductMarketReadinessStatus.REJECTED,
    ProductMarketReadinessStatus.IN_PROGRESS,
    ProductMarketReadinessStatus.BLOCKED,
  ],
  [ProductMarketReadinessStatus.APPROVED]: [
    ProductMarketReadinessStatus.EXPIRED,
    ProductMarketReadinessStatus.IN_PROGRESS,
  ],
  [ProductMarketReadinessStatus.REJECTED]: [
    ProductMarketReadinessStatus.IN_PROGRESS,
  ],
  [ProductMarketReadinessStatus.EXPIRED]: [
    ProductMarketReadinessStatus.IN_PROGRESS,
  ],
};

export function canTransitionProductMarketReadiness(
  from: string,
  to: string,
): boolean {
  if (from === to) return true;
  const allowed = ASSESSMENT_TRANSITIONS[from as ProductMarketReadinessStatus];
  return Boolean(allowed?.includes(to as ProductMarketReadinessStatus));
}

export function assertProductMarketReadinessTransition(
  from: string,
  to: string,
): void {
  if (!canTransitionProductMarketReadiness(from, to)) {
    throw new DomainError(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Illegal product-market readiness transition: ${from} → ${to}`,
      [{ from, to }],
    );
  }
}

/** Dimensions that block approval when still unknown / without provenance. */
export const MANDATORY_MARKET_DIMENSIONS = [
  'regulatory',
  'localization',
  'currency',
] as const;

export type EvaluateProductMarketReadinessInput = {
  readonly productVerticalId: string;
  readonly marketVerticalId: string;
  readonly targetStatus: string | null;
  readonly marketStatus: string;
  readonly marketAssessments: readonly {
    dimension: string;
    unknown: boolean;
    sourceRef: string | null;
  }[];
  readonly productLifecycleStatus: string;
};

export function evaluateProductMarketReadiness(
  input: EvaluateProductMarketReadinessInput,
): {
  result: ProductMarketReadinessResult;
  status: ProductMarketReadinessStatus;
  checks: ProductMarketReadinessCheck[];
  blockers: string[];
  warnings: string[];
} {
  const checks: ProductMarketReadinessCheck[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];

  const sameVertical = input.productVerticalId === input.marketVerticalId;
  checks.push({
    code: 'pm.same_vertical',
    passed: sameVertical,
    message: sameVertical
      ? 'Product and market share the same vertical workspace'
      : 'Product and market verticals differ',
    mandatory: true,
  });
  if (!sameVertical) blockers.push('vertical_mismatch');

  const targeted =
    input.targetStatus != null && input.targetStatus !== 'WITHDRAWN';
  checks.push({
    code: 'pm.target_active',
    passed: targeted,
    message: targeted
      ? `Product targets market (${input.targetStatus})`
      : 'Product does not target this market (or target withdrawn)',
    mandatory: true,
  });
  if (!targeted) blockers.push('missing_or_withdrawn_target');

  const marketActive = input.marketStatus === 'ACTIVE';
  checks.push({
    code: 'pm.market_active',
    passed: marketActive,
    message: marketActive
      ? 'Market is ACTIVE'
      : `Market status is ${input.marketStatus} (ACTIVE required for approval)`,
    mandatory: true,
  });
  if (!marketActive) blockers.push('market_not_active');

  for (const dim of MANDATORY_MARKET_DIMENSIONS) {
    const rows = input.marketAssessments.filter(
      (a) => a.dimension.toLowerCase() === dim,
    );
    const known = rows.find((a) => !a.unknown && Boolean(a.sourceRef?.trim()));
    const passed = Boolean(known);
    checks.push({
      code: `pm.dimension.${dim}`,
      passed,
      message: passed
        ? `Mandatory dimension "${dim}" has provenance`
        : `Mandatory dimension "${dim}" missing verified assessment with sourceRef`,
      mandatory: true,
    });
    if (!passed) blockers.push(`mandatory_dimension_unknown:${dim}`);
  }

  const publishedLike = ['PUBLISHED', 'READY_FOR_PUBLICATION'].includes(
    input.productLifecycleStatus,
  );
  checks.push({
    code: 'pm.product_lifecycle',
    passed: publishedLike,
    message: publishedLike
      ? `Product lifecycle ${input.productLifecycleStatus}`
      : `Product lifecycle ${input.productLifecycleStatus} — not yet publication-ready`,
    mandatory: false,
  });
  if (!publishedLike) warnings.push('product_not_publication_ready');

  let result: ProductMarketReadinessResult;
  let status: ProductMarketReadinessStatus;
  if (blockers.length > 0) {
    result = ProductMarketReadinessResult.BLOCKED;
    status = ProductMarketReadinessStatus.BLOCKED;
  } else if (warnings.length > 0) {
    result = ProductMarketReadinessResult.NEEDS_REVIEW;
    status = ProductMarketReadinessStatus.READY_FOR_REVIEW;
  } else {
    result = ProductMarketReadinessResult.READY;
    status = ProductMarketReadinessStatus.READY_FOR_REVIEW;
  }

  return { result, status, checks, blockers, warnings };
}
