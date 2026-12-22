import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export enum CommercialInclusionType {
  INCLUDED = 'INCLUDED',
  OPTIONAL = 'OPTIONAL',
  ADD_ON_REQUIRED = 'ADD_ON_REQUIRED',
  NOT_INCLUDED = 'NOT_INCLUDED',
  RESTRICTED = 'RESTRICTED',
  ENTERPRISE_NEGOTIATED = 'ENTERPRISE_NEGOTIATED',
}

export enum CommercialOfferStatus {
  DRAFT = 'DRAFT',
  CONFIGURING = 'CONFIGURING',
  REVIEW = 'REVIEW',
  APPROVED = 'APPROVED',
  PUBLISHED = 'PUBLISHED',
  SUSPENDED = 'SUSPENDED',
  DEPRECATED = 'DEPRECATED',
  RETIRED = 'RETIRED',
  ARCHIVED = 'ARCHIVED',
}

export enum PlanTier {
  LITE = 'LITE',
  PROFESSIONAL = 'PROFESSIONAL',
  BUSINESS = 'BUSINESS',
  ENTERPRISE = 'ENTERPRISE',
  CUSTOM = 'CUSTOM',
}

export enum CommercialReadinessResult {
  NOT_READY = 'NOT_READY',
  NEEDS_REVIEW = 'NEEDS_REVIEW',
  READY = 'READY',
  BLOCKED = 'BLOCKED',
}

export type CommercialCapabilityRef = {
  readonly capabilityId: string;
  readonly technicalStatus: string | null;
  readonly commercialAvailability: string | null;
};

export function assertSameVerticalOwnership(input: {
  verticalId: string;
  otherVerticalId: string;
  context: string;
}): void {
  if (input.verticalId !== input.otherVerticalId) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `Cross-vertical commercial association forbidden (${input.context})`,
      [{ verticalId: input.verticalId, otherVerticalId: input.otherVerticalId }],
    );
  }
}

/** P1 commercial availability gate — never promise unvalidated/unavailable capabilities. */
export function assertCapabilityCommerciallyIncludable(
  cap: CommercialCapabilityRef,
  inclusion: CommercialInclusionType,
): void {
  if (
    inclusion === CommercialInclusionType.NOT_INCLUDED ||
    inclusion === CommercialInclusionType.RESTRICTED
  ) {
    return;
  }
  const tech = (cap.technicalStatus ?? '').toUpperCase();
  if (tech === 'PLANNED' || tech === 'IN_PROGRESS' || tech === 'BLOCKED') {
    throw new DomainError(
      ErrorCode.CONFLICT,
      'Cannot commercially include a capability that is not technically ready',
      [{ capabilityId: cap.capabilityId, technicalStatus: cap.technicalStatus }],
    );
  }
  const avail = (cap.commercialAvailability ?? '').toUpperCase();
  if (avail === 'UNAVAILABLE') {
    throw new DomainError(
      ErrorCode.CONFLICT,
      'Cannot commercially include a capability marked UNAVAILABLE in P1',
      [{ capabilityId: cap.capabilityId, commercialAvailability: cap.commercialAvailability }],
    );
  }
}

export type CommercialReadinessInput = {
  readonly verticalLifecycleStatus: string;
  readonly hasPlanTier: boolean;
  readonly capabilityRefs: readonly CommercialCapabilityRef[];
  readonly inclusions: readonly { capabilityId: string; inclusionType: CommercialInclusionType }[];
  readonly priceBookCurrency?: string | null;
  readonly requireCurrencyOnPriceBook?: boolean;
  readonly requireVerticalPublished?: boolean;
  readonly forbidUnvalidatedCapabilities?: boolean;
  /** When false, plan-tier check is skipped (packages/addons/enterprise templates). */
  readonly requirePlanTier?: boolean;
  readonly requireDeploymentProfile?: boolean;
  readonly hasDeploymentProfile?: boolean;
};

export function evaluateCommercialReadiness(input: CommercialReadinessInput): {
  result: CommercialReadinessResult;
  checks: { code: string; passed: boolean; message: string }[];
  blockers: string[];
  warnings: string[];
} {
  const checks: { code: string; passed: boolean; message: string }[] = [];
  const blockers: string[] = [];
  const warnings: string[] = [];

  const requirePublished = input.requireVerticalPublished !== false;
  const verticalPublished = input.verticalLifecycleStatus === 'PUBLISHED';
  checks.push({
    code: 'vertical.published',
    passed: !requirePublished || verticalPublished,
    message: verticalPublished
      ? 'Vertical is published'
      : 'Vertical is not published (commercial readiness blocked)',
  });
  if (requirePublished && !verticalPublished) blockers.push('vertical_not_published');

  if (input.requirePlanTier !== false) {
    checks.push({
      code: 'plan.has_tier',
      passed: input.hasPlanTier,
      message: input.hasPlanTier ? 'Plan tier present' : 'Plan tier missing',
    });
    if (!input.hasPlanTier) blockers.push('plan_tier_missing');
  }

  if (input.requireDeploymentProfile) {
    const ok = Boolean(input.hasDeploymentProfile);
    checks.push({
      code: 'enterprise.deployment_profile',
      passed: ok,
      message: ok
        ? 'Deployment profile present'
        : 'Enterprise template requires a deployment profile',
    });
    if (!ok) blockers.push('deployment_profile_missing');
  }

  if (input.requireCurrencyOnPriceBook) {
    const ok = Boolean(input.priceBookCurrency?.trim());
    checks.push({
      code: 'pricing.currency',
      passed: ok,
      message: ok ? 'Price book currency present' : 'Price book currency required',
    });
    if (!ok) blockers.push('price_book_currency_missing');
  }

  if (input.forbidUnvalidatedCapabilities !== false) {
    const capMap = new Map(input.capabilityRefs.map((c) => [c.capabilityId, c]));
    for (const inc of input.inclusions) {
      if (
        inc.inclusionType === CommercialInclusionType.NOT_INCLUDED ||
        inc.inclusionType === CommercialInclusionType.RESTRICTED
      ) {
        continue;
      }
      const cap = capMap.get(inc.capabilityId);
      if (!cap) {
        blockers.push(`missing_capability:${inc.capabilityId}`);
        checks.push({
          code: 'capability.exists',
          passed: false,
          message: `Capability ${inc.capabilityId} not found in P1`,
        });
        continue;
      }
      try {
        assertCapabilityCommerciallyIncludable(cap, inc.inclusionType);
        checks.push({
          code: `capability.includable.${cap.capabilityId}`,
          passed: true,
          message: 'Capability includable',
        });
      } catch (err) {
        blockers.push(`capability_not_includable:${cap.capabilityId}`);
        checks.push({
          code: `capability.includable.${cap.capabilityId}`,
          passed: false,
          message: err instanceof Error ? err.message : 'Capability not includable',
        });
      }
    }
  }

  let result: CommercialReadinessResult;
  if (blockers.length > 0) result = CommercialReadinessResult.BLOCKED;
  else if (warnings.length > 0) result = CommercialReadinessResult.NEEDS_REVIEW;
  else result = CommercialReadinessResult.READY;

  return { result, checks, blockers, warnings };
}

export function assertPublicationAllowed(result: CommercialReadinessResult): void {
  if (
    result === CommercialReadinessResult.BLOCKED ||
    result === CommercialReadinessResult.NOT_READY
  ) {
    throw new DomainError(
      ErrorCode.CONFLICT,
      `Commercial publication blocked by readiness: ${result}`,
      [{ result }],
    );
  }
}

/** Commercial market lifecycle — matches edge_commercial_markets.market_status CHECK. */
export enum CommercialMarketStatus {
  DRAFT = 'DRAFT',
  RESEARCHING = 'RESEARCHING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  DEPRECATED = 'DEPRECATED',
  ARCHIVED = 'ARCHIVED',
}

const MARKET_TRANSITIONS: Readonly<
  Record<CommercialMarketStatus, readonly CommercialMarketStatus[]>
> = {
  [CommercialMarketStatus.DRAFT]: [
    CommercialMarketStatus.RESEARCHING,
    CommercialMarketStatus.ARCHIVED,
  ],
  [CommercialMarketStatus.RESEARCHING]: [
    CommercialMarketStatus.DRAFT,
    CommercialMarketStatus.ACTIVE,
    CommercialMarketStatus.ARCHIVED,
  ],
  [CommercialMarketStatus.ACTIVE]: [
    CommercialMarketStatus.SUSPENDED,
    CommercialMarketStatus.DEPRECATED,
  ],
  [CommercialMarketStatus.SUSPENDED]: [
    CommercialMarketStatus.ACTIVE,
    CommercialMarketStatus.DEPRECATED,
  ],
  [CommercialMarketStatus.DEPRECATED]: [CommercialMarketStatus.ARCHIVED],
  [CommercialMarketStatus.ARCHIVED]: [],
};

export function canTransitionMarketStatus(
  from: string,
  to: string,
): boolean {
  if (from === to) return true;
  const allowed = MARKET_TRANSITIONS[from as CommercialMarketStatus];
  if (!allowed) return false;
  return allowed.includes(to as CommercialMarketStatus);
}

export function assertMarketStatusTransition(from: string, to: string): void {
  if (!canTransitionMarketStatus(from, to)) {
    throw new DomainError(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Illegal commercial market status transition: ${from} → ${to}`,
      [{ from, to }],
    );
  }
}

export function allowedMarketStatusTargets(from: string): CommercialMarketStatus[] {
  return [...(MARKET_TRANSITIONS[from as CommercialMarketStatus] ?? [])];
}
