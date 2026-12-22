import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export enum VerticalMarketTargetStatus {
  TARGETED = 'TARGETED',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  WITHDRAWN = 'WITHDRAWN',
}

export enum VerticalMarketReadinessStatus {
  NOT_ASSESSED = 'NOT_ASSESSED',
  IN_PROGRESS = 'IN_PROGRESS',
  BLOCKED = 'BLOCKED',
  READY_FOR_REVIEW = 'READY_FOR_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

export enum VerticalMarketReadinessResult {
  NOT_READY = 'NOT_READY',
  NEEDS_REVIEW = 'NEEDS_REVIEW',
  READY = 'READY',
  BLOCKED = 'BLOCKED',
}

export interface VerticalMarketTarget {
  readonly id: string;
  readonly verticalId: string;
  readonly marketId: string;
  readonly status: VerticalMarketTargetStatus | string;
  readonly notes: string | null;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
}

export interface VerticalMarketReadinessCheck {
  readonly code: string;
  readonly passed: boolean;
  readonly message: string;
  readonly mandatory?: boolean;
}

export interface VerticalMarketReadinessAssessment {
  readonly id: string;
  readonly verticalId: string;
  readonly marketId: string;
  readonly targetId: string | null;
  readonly assessmentVersion: number;
  readonly status: VerticalMarketReadinessStatus | string;
  readonly result: VerticalMarketReadinessResult | string | null;
  readonly checks: readonly VerticalMarketReadinessCheck[];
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
  Record<VerticalMarketReadinessStatus, readonly VerticalMarketReadinessStatus[]>
> = {
  [VerticalMarketReadinessStatus.NOT_ASSESSED]: [
    VerticalMarketReadinessStatus.IN_PROGRESS,
  ],
  [VerticalMarketReadinessStatus.IN_PROGRESS]: [
    VerticalMarketReadinessStatus.BLOCKED,
    VerticalMarketReadinessStatus.READY_FOR_REVIEW,
    VerticalMarketReadinessStatus.REJECTED,
  ],
  [VerticalMarketReadinessStatus.BLOCKED]: [
    VerticalMarketReadinessStatus.IN_PROGRESS,
    VerticalMarketReadinessStatus.REJECTED,
  ],
  [VerticalMarketReadinessStatus.READY_FOR_REVIEW]: [
    VerticalMarketReadinessStatus.APPROVED,
    VerticalMarketReadinessStatus.REJECTED,
    VerticalMarketReadinessStatus.IN_PROGRESS,
    VerticalMarketReadinessStatus.BLOCKED,
  ],
  [VerticalMarketReadinessStatus.APPROVED]: [
    VerticalMarketReadinessStatus.EXPIRED,
    VerticalMarketReadinessStatus.IN_PROGRESS,
  ],
  [VerticalMarketReadinessStatus.REJECTED]: [
    VerticalMarketReadinessStatus.IN_PROGRESS,
  ],
  [VerticalMarketReadinessStatus.EXPIRED]: [
    VerticalMarketReadinessStatus.IN_PROGRESS,
  ],
};

export function canTransitionVerticalMarketReadiness(
  from: string,
  to: string,
): boolean {
  if (from === to) return true;
  const allowed = ASSESSMENT_TRANSITIONS[from as VerticalMarketReadinessStatus];
  return Boolean(allowed?.includes(to as VerticalMarketReadinessStatus));
}

export function assertVerticalMarketReadinessTransition(
  from: string,
  to: string,
): void {
  if (!canTransitionVerticalMarketReadiness(from, to)) {
    throw new DomainError(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Illegal vertical-market readiness transition: ${from} → ${to}`,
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

export type EvaluateVerticalMarketReadinessInput = {
  readonly verticalId: string;
  readonly marketVerticalId: string;
  readonly targetStatus: string | null;
  readonly marketStatus: string;
  readonly marketAssessments: readonly {
    dimension: string;
    unknown: boolean;
    sourceRef: string | null;
  }[];
  readonly verticalLifecycleStatus: string;
};

export function evaluateVerticalMarketReadiness(
  input: EvaluateVerticalMarketReadinessInput,
): {
  result: VerticalMarketReadinessResult;
  status: VerticalMarketReadinessStatus;
  checks: VerticalMarketReadinessCheck[];
  blockers: string[];
  warnings: string[];
} {
  const checks: VerticalMarketReadinessCheck[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];

  const sameVertical = input.verticalId === input.marketVerticalId;
  checks.push({
    code: 'pm.same_vertical',
    passed: sameVertical,
    message: sameVertical
      ? 'Vertical and market share the same vertical workspace'
      : 'Vertical and market verticals differ',
    mandatory: true,
  });
  if (!sameVertical) blockers.push('vertical_mismatch');

  const targeted =
    input.targetStatus != null && input.targetStatus !== 'WITHDRAWN';
  checks.push({
    code: 'pm.target_active',
    passed: targeted,
    message: targeted
      ? `Vertical targets market (${input.targetStatus})`
      : 'Vertical does not target this market (or target withdrawn)',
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
    input.verticalLifecycleStatus,
  );
  checks.push({
    code: 'pm.vertical_lifecycle',
    passed: publishedLike,
    message: publishedLike
      ? `Vertical lifecycle ${input.verticalLifecycleStatus}`
      : `Vertical lifecycle ${input.verticalLifecycleStatus} — not yet publication-ready`,
    mandatory: false,
  });
  if (!publishedLike) warnings.push('vertical_not_publication_ready');

  let result: VerticalMarketReadinessResult;
  let status: VerticalMarketReadinessStatus;
  if (blockers.length > 0) {
    result = VerticalMarketReadinessResult.BLOCKED;
    status = VerticalMarketReadinessStatus.BLOCKED;
  } else if (warnings.length > 0) {
    result = VerticalMarketReadinessResult.NEEDS_REVIEW;
    status = VerticalMarketReadinessStatus.READY_FOR_REVIEW;
  } else {
    result = VerticalMarketReadinessResult.READY;
    status = VerticalMarketReadinessStatus.READY_FOR_REVIEW;
  }

  return { result, status, checks, blockers, warnings };
}
