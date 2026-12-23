import type {
  CommercialInclusionType,
  CommercialOfferStatus,
  CommercialReadinessResult,
  PlanTier,
} from '../commercial/commercial.entity.js';

export const COMMERCIAL_REPOSITORY_PORT = Symbol('COMMERCIAL_REPOSITORY_PORT');

export type CommercialMarket = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly verticalId: string;
  readonly geographicScope: string | null;
  readonly marketStatus: string;
  readonly researchStatus: string;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type CommercialPlan = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly verticalId: string;
  readonly planTier: PlanTier;
  readonly solutionPackageId: string | null;
  readonly status: CommercialOfferStatus | string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

/** Inclusion plan/package avec quotas (restrictions.numericLimit). */
export type CommercialCapabilityInclusion = {
  readonly capabilityId: string;
  readonly capabilityCode?: string;
  readonly inclusionType: string;
  readonly restrictions: Record<string, unknown>;
};

export type SolutionPackage = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly verticalId: string;
  readonly status: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type CommercialAddon = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly verticalId: string;
  readonly addonType: string;
  readonly status: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type IcpDefinition = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly verticalId: string;
  readonly status: string;
  readonly version: number;
  readonly attributes: Record<string, unknown>;
  readonly scoring: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type PriceBook = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly verticalId: string;
  readonly currency: string;
  readonly geographicScope: string | null;
  readonly status: string;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type PriceBookEntry = {
  readonly id: string;
  readonly priceBookId: string;
  readonly commercialItemType: string;
  readonly commercialItemId: string;
  readonly currency: string;
  readonly amount: string;
  readonly billingFrequency: string | null;
  /**
   * `conditions.priceSource` : 'MEASURED' | 'ESTIMATED' | 'NEEDS_RESEARCH'.
   * Défaut honnête à la création = NEEDS_RESEARCH (aucun prix inventé) ;
   * publish price book fail-closed tant que NEEDS_RESEARCH (doc 39 G11#3).
   */
  readonly conditions?: Record<string, unknown> | null;
};

export type CommercialReadinessEvaluation = {
  readonly id: string;
  readonly offerType: string;
  readonly offerId: string;
  readonly verticalId: string;
  readonly result: CommercialReadinessResult;
  readonly checks: readonly unknown[];
  readonly blockers: readonly unknown[];
  readonly warnings: readonly unknown[];
  readonly createdAt: Date;
};

export type PublishedPlanPrice = {
  planId: string;
  verticalId: string;
  currency: string;
  amount: string;
  billingFrequency: string | null;
};

export interface CommercialRepositoryPort {
  createMarket(input: {
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    geographicScope?: string | null;
    marketCategory?: string | null;
    ownerRef?: string | null;
    metadata?: Record<string, unknown>;
    createdBy?: string | null;
  }): Promise<CommercialMarket>;
  listMarkets(input: {
    page: number;
    limit: number;
    verticalId?: string;
  }): Promise<{ items: readonly CommercialMarket[]; total: number }>;
  getMarket(id: string): Promise<CommercialMarket | null>;
  updateMarketStatus(input: {
    id: string;
    marketStatus: string;
    updatedBy?: string | null;
  }): Promise<CommercialMarket>;

  createIcp(input: {
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    attributes?: Record<string, unknown>;
    scoring?: Record<string, unknown>;
    segmentIds?: readonly string[];
    createdBy?: string | null;
  }): Promise<IcpDefinition>;
  listIcps(verticalId?: string): Promise<readonly IcpDefinition[]>;
  getIcp(id: string): Promise<IcpDefinition | null>;

  createPackage(input: {
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    packageType?: string | null;
    createdBy?: string | null;
  }): Promise<SolutionPackage>;
  listPackages(verticalId?: string): Promise<readonly SolutionPackage[]>;
  getPackage(id: string): Promise<SolutionPackage | null>;
  updatePackage(
    id: string,
    patch: {
      name?: string;
      description?: string | null;
      packageType?: string | null;
      metadata?: Record<string, unknown>;
      replaceMetadata?: boolean;
    },
  ): Promise<SolutionPackage>;
  addPackageCapability(input: {
    packageId: string;
    capabilityId: string;
    inclusionType: CommercialInclusionType;
    /** JSONB restrictions — ex. `{ numericLimit: 5000 }` pour quotas. */
    restrictions?: Record<string, unknown> | null;
  }): Promise<void>;
  listPackageCapabilities(
    packageId: string,
  ): Promise<
    readonly {
      capabilityId: string;
      capabilityCode: string;
      inclusionType: string;
      restrictions: Record<string, unknown>;
    }[]
  >;
  /**
   * Lignes caps d'un package par code (config SQL = merge possible au publish).
   * Ex. PKG_REST_CAFE_CONTROLLED quotas numericLimit.
   */
  listPackageCapabilityEntitlementRowsByPackageCode(
    packageCode: string,
  ): Promise<
    readonly {
      capabilityCode: string;
      inclusionType: string;
      restrictions: Record<string, unknown>;
    }[]
  >;

  createPlan(input: {
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    planTier: PlanTier;
    solutionPackageId?: string | null;
    createdBy?: string | null;
  }): Promise<CommercialPlan>;
  listPlans(verticalId?: string): Promise<readonly CommercialPlan[]>;
  getPlan(id: string): Promise<CommercialPlan | null>;
  updatePlanStatus(id: string, status: string): Promise<CommercialPlan>;
  addPlanCapability(input: {
    planId: string;
    capabilityId: string;
    inclusionType: CommercialInclusionType;
    /** JSONB restrictions — ex. `{ numericLimit: 500 }` pour quotas. */
    restrictions?: Record<string, unknown> | null;
  }): Promise<void>;
  listPlanCapabilities(
    planId: string,
  ): Promise<
    readonly {
      capabilityId: string;
      capabilityCode: string;
      inclusionType: string;
      restrictions: Record<string, unknown>;
    }[]
  >;
  /**
   * Lignes caps d'un plan par code (config SQL = merge possible au publish).
   * Usage : overlay `edge_commercial_plan_capabilities` sur snapshot TS.
   */
  listPlanCapabilityEntitlementRowsByPlanCode(
    planCode: string,
  ): Promise<
    readonly {
      capabilityCode: string;
      inclusionType: string;
      restrictions: Record<string, unknown>;
    }[]
  >;

  createAddon(input: {
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    addonType?: string;
    createdBy?: string | null;
  }): Promise<CommercialAddon>;
  listAddons(verticalId?: string): Promise<readonly CommercialAddon[]>;
  getAddon(id: string): Promise<CommercialAddon | null>;
  updateAddon(
    id: string,
    patch: {
      name?: string;
      description?: string | null;
      addonType?: string;
      metadata?: Record<string, unknown>;
      replaceMetadata?: boolean;
    },
  ): Promise<CommercialAddon>;
  addAddonCapability(input: {
    addonId: string;
    capabilityId: string;
    inclusionType: CommercialInclusionType;
    /** JSONB restrictions — ex. `{ numericLimit: 10000 }` pour quotas add-on. */
    restrictions?: Record<string, unknown> | null;
  }): Promise<void>;
  listAddonCapabilities(
    addonId: string,
  ): Promise<
    readonly {
      capabilityId: string;
      capabilityCode: string;
      inclusionType: string;
      restrictions: Record<string, unknown>;
    }[]
  >;
  linkAddonToPlan(input: {
    addonId: string;
    planId: string;
    compatibility: string;
  }): Promise<void>;

  createPricingUnit(input: {
    code: string;
    name: string;
    description?: string | null;
    unitCategory?: string | null;
  }): Promise<{ id: string; code: string; name: string }>;
  listPricingUnits(): Promise<readonly { id: string; code: string; name: string }[]>;

  createPriceBook(input: {
    code: string;
    name: string;
    verticalId: string;
    currency: string;
    geographicScope?: string | null;
    createdBy?: string | null;
  }): Promise<PriceBook>;
  listPriceBooks(verticalId?: string): Promise<readonly PriceBook[]>;
  getPriceBook(id: string): Promise<PriceBook | null>;
  addPriceBookEntry(input: {
    priceBookId: string;
    commercialItemType: string;
    commercialItemId: string;
    currency: string;
    amount: string;
    billingFrequency?: string | null;
    conditions?: Record<string, unknown> | null;
  }): Promise<PriceBookEntry>;
  listPriceBookEntries(priceBookId: string): Promise<readonly PriceBookEntry[]>;
  /** Plan amounts a visitor may see: published price books of published plans, in one read. */
  listPublishedPlanPrices(verticalId?: string): Promise<readonly PublishedPlanPrice[]>;
  /** What each published plan contains, as written in the console. */
  listPublishedPlanContents(
    verticalId?: string,
  ): Promise<readonly { planId: string; content: unknown }[]>;

  createReadinessEvaluation(input: {
    offerType: string;
    offerId: string;
    verticalId: string;
    result: CommercialReadinessResult;
    checks: readonly unknown[];
    blockers: readonly unknown[];
    warnings: readonly unknown[];
    triggeredBy?: string | null;
  }): Promise<CommercialReadinessEvaluation>;
  createPublicationSnapshot(input: {
    offerType: string;
    offerId: string;
    verticalId: string;
    snapshot: Record<string, unknown>;
    readinessEvaluationId?: string | null;
    publishedBy?: string | null;
  }): Promise<{ id: string; publishedAt: Date }>;

  createPersona(input: {
    code: string;
    name: string;
    roleLabel: string;
    verticalId?: string | null;
    attributes?: Record<string, unknown>;
    influenceLevel?: string | null;
    decisionAuthority?: string | null;
  }): Promise<{
    id: string;
    code: string;
    name: string;
    roleLabel: string;
    status: string;
  }>;
  listPersonas(verticalId?: string): Promise<
    readonly {
      id: string;
      code: string;
      name: string;
      roleLabel: string;
      status: string;
      verticalId: string | null;
    }[]
  >;

  createValueProposition(input: {
    code: string;
    name: string;
    verticalId: string;
    segmentId?: string | null;
    icpId?: string | null;
    targetAudience?: string | null;
    customerProblem?: string | null;
    proposedSolution?: string | null;
    expectedOutcome?: string | null;
    differentiation?: string | null;
    positioningStatement?: string | null;
    evidence?: readonly unknown[];
    limitations?: string | null;
  }): Promise<{
    id: string;
    code: string;
    name: string;
    verticalId: string;
    status: string;
    validationStatus: string;
  }>;
  listValuePropositions(verticalId?: string): Promise<
    readonly {
      id: string;
      code: string;
      name: string;
      verticalId: string;
      status: string;
      validationStatus: string;
    }[]
  >;

  createDiscountPolicy(input: {
    code: string;
    name: string;
    verticalId?: string | null;
    discountType: string;
    maxPercentage?: string | null;
    maxAmount?: string | null;
    approvalMatrix?: readonly unknown[];
  }): Promise<{
    id: string;
    code: string;
    name: string;
    discountType: string;
    status: string;
  }>;
  listDiscountPolicies(verticalId?: string): Promise<
    readonly {
      id: string;
      code: string;
      name: string;
      discountType: string;
      status: string;
      maxPercentage: string | null;
      maxAmount: string | null;
    }[]
  >;

  createResearchProject(input: {
    marketId: string;
    code: string;
    title: string;
    researchQuestion?: string | null;
    hypothesis?: string | null;
    methodology?: string | null;
    ownerRef?: string | null;
    geographicScope?: string | null;
  }): Promise<{ id: string; code: string; title: string; status: string; marketId: string }>;
  listResearchProjects(marketId?: string): Promise<
    readonly { id: string; code: string; title: string; status: string; marketId: string }[]
  >;
  addResearchSource(input: {
    projectId: string;
    sourceType: string;
    title: string;
    uri?: string | null;
    reliability?: string | null;
    confidence?: string | null;
    notes?: string | null;
  }): Promise<{ id: string; projectId: string; title: string; sourceType: string }>;
  completeResearchProject(input: {
    projectId: string;
    findings?: string | null;
    conclusions?: string | null;
    limitations?: string | null;
    confidenceLevel?: string | null;
  }): Promise<{ id: string; status: string }>;

  upsertSegmentIntelligence(input: {
    segmentId: string;
    commercialDescription?: string | null;
    lifecycleStatus?: string;
    attractivenessScore?: string | null;
    strategicFitScore?: string | null;
    verticalReadinessScore?: string | null;
    overallPriorityScore?: string | null;
    researchConfidence?: string;
    notes?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<{ id: string; segmentId: string; lifecycleStatus: string; researchConfidence: string }>;
  listSegmentIntelligence(segmentId?: string): Promise<
    readonly {
      id: string;
      segmentId: string;
      lifecycleStatus: string;
      researchConfidence: string;
      overallPriorityScore: string | null;
    }[]
  >;
  getSegmentPriorityModel(code?: string): Promise<{
    id: string;
    code: string;
    weights: Record<string, number>;
    version: number;
  } | null>;

  createPricingModel(input: {
    code: string;
    name: string;
    modelType: string;
    verticalId: string;
    pricingUnitId?: string | null;
    components?: Record<string, unknown>;
    currency?: string | null;
  }): Promise<{ id: string; code: string; modelType: string; verticalId: string }>;
  listPricingModels(verticalId?: string): Promise<
    readonly { id: string; code: string; name: string; modelType: string; verticalId: string }[]
  >;

  createUsageMetric(input: {
    code: string;
    name: string;
    description?: string | null;
    pricingUnitId?: string | null;
    sourceEvent?: string | null;
    aggregationWindow?: string | null;
    aggregationMethod?: string | null;
    deduplicationRequired?: boolean;
  }): Promise<{ id: string; code: string; name: string }>;
  listUsageMetrics(): Promise<readonly { id: string; code: string; name: string; status: string }[]>;

  createBuyingCommittee(input: {
    code: string;
    name: string;
    verticalId?: string | null;
    segmentId?: string | null;
    roles?: readonly unknown[];
  }): Promise<{ id: string; code: string; name: string }>;
  listBuyingCommittees(verticalId?: string): Promise<
    readonly { id: string; code: string; name: string; status: string }[]
  >;

  createDecisionJourney(input: {
    code: string;
    name: string;
    verticalId?: string | null;
    stages?: readonly unknown[];
  }): Promise<{ id: string; code: string; name: string }>;
  listDecisionJourneys(verticalId?: string): Promise<
    readonly { id: string; code: string; name: string; status: string }[]
  >;

  createEnterpriseTemplate(input: {
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    solutionPackageId?: string | null;
    basePlanId?: string | null;
    deploymentProfile?: Record<string, unknown>;
    supportProfile?: Record<string, unknown>;
    slaProfile?: Record<string, unknown>;
    negotiableTerms?: readonly unknown[];
    nonNegotiableTerms?: readonly unknown[];
    approvalLevelRequired?: string | null;
    createdBy?: string | null;
  }): Promise<{ id: string; code: string; name: string; status: string; version: number }>;
  listEnterpriseTemplates(verticalId?: string): Promise<
    readonly {
      id: string;
      code: string;
      name: string;
      status: string;
      verticalId: string;
    }[]
  >;
  getEnterpriseTemplate(id: string): Promise<{
    id: string;
    code: string;
    name: string;
    status: string;
    verticalId: string;
    version: number;
    deploymentProfile: Record<string, unknown>;
    basePlanId: string | null;
    solutionPackageId: string | null;
  } | null>;
  updateEnterpriseTemplateStatus(
    id: string,
    status: string,
  ): Promise<{
    id: string;
    code: string;
    name: string;
    status: string;
    verticalId: string;
    version: number;
  }>;
  updateAddonStatus(id: string, status: string): Promise<CommercialAddon>;

  createEligibilityPolicy(input: {
    code: string;
    name: string;
    verticalId?: string | null;
    offerType?: string;
    offerId?: string | null;
    rules?: Record<string, unknown>;
  }): Promise<{ id: string; code: string; name: string; version: number }>;
  listEligibilityPolicies(verticalId?: string): Promise<
    readonly { id: string; code: string; name: string; offerType: string; version: number }[]
  >;
  getEligibilityPolicy(id: string): Promise<{
    id: string;
    code: string;
    rules: Record<string, unknown>;
    version: number;
    verticalId: string | null;
  } | null>;

  addMarketAssessment(input: {
    marketId: string;
    dimension: string;
    valueText?: string | null;
    valueNumeric?: string | null;
    unknown?: boolean;
    sourceRef?: string | null;
    confidence?: string | null;
  }): Promise<{ id: string; marketId: string; dimension: string; unknown: boolean }>;
  listMarketAssessments(marketId: string): Promise<
    readonly {
      id: string;
      dimension: string;
      unknown: boolean;
      valueText: string | null;
      valueNumeric: string | null;
      sourceRef: string | null;
    }[]
  >;

  updatePackageStatus(id: string, status: string): Promise<SolutionPackage>;
  updatePriceBookStatus(id: string, status: string): Promise<PriceBook>;
  listPublicationSnapshots(input?: {
    offerType?: string;
    offerId?: string;
    verticalId?: string;
  }): Promise<
    readonly {
      id: string;
      offerType: string;
      offerId: string;
      verticalId: string;
      publishedAt: Date;
      publishedBy: string | null;
    }[]
  >;
}
