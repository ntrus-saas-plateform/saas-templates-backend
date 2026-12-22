import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  assertCapabilityCommerciallyIncludable,
  assertMarketStatusTransition,
  assertPublicationAllowed,
  assertSameVerticalOwnership,
  CommercialInclusionType,
  evaluateCommercialReadiness,
  PlanTier,
  type CommercialCapabilityRef,
} from '../../domain/commercial/commercial.entity.js';
import {
  configureCommercialOffer,
  OfferConfiguratorMode,
} from '../../domain/commercial/offer-configurator.js';
import {
  createCommercialOfferPublishedEvent,
  createCommercialOfferReadinessEvaluatedEvent,
  createIcpCreatedEvent,
  createMarketCreatedEvent,
  createPriceBookPublishedEvent,
  createSolutionPackagePublishedEvent,
  EDGE_COMMERCIAL_OUTBOX_TENANT,
} from '../../domain/commercial/commercial.events.js';
import {
  assertCurrency,
  calculateCommercialPrice,
  type PricingTier,
} from '../../domain/commercial/pricing-math.js';
import type { CommercialRepositoryPort } from '../../domain/ports/commercial-repository.port.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import type { VerticalRepositoryPort } from '../../domain/ports/vertical-repository.port.js';
import type { CapabilityRepositoryPort } from '../../domain/ports/capability-repository.port.js';
import type { ControlPlaneOutboxTransactionService } from '../../../../shared/messaging/control-plane-outbox-transaction.service.js';
import { runSolutionWizard } from '../../domain/commercial/solution-wizard.js';
import {
  GEOGRAPHIC_PRICING_BEACHHEAD,
  listGeographicPricingForCountry,
} from '../../domain/commercial/geographic-pricing.js';
import { evaluateDiscountApproval } from '../../domain/commercial/discount-policy.js';

export class CreateCommercialMarketUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly verticals: VerticalRepositoryPort,
    private readonly outbox?: ControlPlaneOutboxTransactionService,
  ) {}

  async execute(input: {
    actorId: string;
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    geographicScope?: string | null;
  }) {
    if (!(await this.verticals.findById(input.verticalId))) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    const market = await this.commercial.createMarket({
      ...input,
      createdBy: input.actorId,
    });
    if (this.outbox) {
      const event = createMarketCreatedEvent({
        actorId: input.actorId,
        correlationId: market.id,
        marketId: market.id,
        code: market.code,
        verticalId: market.verticalId,
      });
      await this.outbox.runWithOutbox(EDGE_COMMERCIAL_OUTBOX_TENANT, async (_c, enqueue) => {
        await enqueue(event);
      });
    }
    return market;
  }
}

export class ListCommercialMarketsUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(input: { page: number; limit: number; verticalId?: string }) {
    return this.commercial.listMarkets(input);
  }
}

export class GetCommercialMarketUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  async execute(id: string) {
    const market = await this.commercial.getMarket(id);
    if (!market) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Commercial market not found');
    }
    return market;
  }
}

export class TransitionCommercialMarketStatusUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}

  async execute(input: {
    id: string;
    actorId: string;
    toStatus: string;
  }) {
    const current = await this.commercial.getMarket(input.id);
    if (!current) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Commercial market not found');
    }
    assertMarketStatusTransition(current.marketStatus, input.toStatus);
    return this.commercial.updateMarketStatus({
      id: input.id,
      marketStatus: input.toStatus,
      updatedBy: input.actorId,
    });
  }
}

export class CreateIcpUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
    private readonly verticals: VerticalRepositoryPort,
    private readonly outbox?: ControlPlaneOutboxTransactionService,
  ) {}

  async execute(input: {
    actorId: string;
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    attributes?: Record<string, unknown>;
    scoring?: Record<string, unknown>;
    segmentIds?: readonly string[];
  }) {
    const vertical = await this.catalogs.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    if (!(await this.verticals.findById(input.verticalId))) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    assertSameVerticalOwnership({
      verticalId: vertical.id,
      otherVerticalId: vertical.id,
      context: 'icp',
    });
    if (vertical.verticalId !== input.verticalId) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'ICP vertical must match vertical vertical',
      );
    }
    const icp = await this.commercial.createIcp({ ...input, createdBy: input.actorId });
    if (this.outbox) {
      const event = createIcpCreatedEvent({
        actorId: input.actorId,
        correlationId: icp.id,
        icpId: icp.id,
        verticalId: icp.verticalId,
        code: icp.code,
      });
      await this.outbox.runWithOutbox(EDGE_COMMERCIAL_OUTBOX_TENANT, async (_c, enqueue) => {
        await enqueue(event);
      });
    }
    return icp;
  }
}

export class ListIcpsUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listIcps(verticalId);
  }
}

export class CreateSolutionPackageUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    packageType?: string | null;
  }) {
    const vertical = await this.catalogs.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    return this.commercial.createPackage({
      ...input,
      verticalId: vertical.verticalId,
      createdBy: input.actorId,
    });
  }
}

/** Console: edit marketing metadata (profileSlugs, slug, recommendedPlanTier, …). */
export class UpdateSolutionPackageUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}

  async execute(input: {
    id: string;
    name?: string;
    description?: string | null;
    packageType?: string | null;
    metadata?: Record<string, unknown>;
    replaceMetadata?: boolean;
  }) {
    const pkg = await this.commercial.getPackage(input.id);
    if (!pkg) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Package not found');
    return this.commercial.updatePackage(input.id, {
      name: input.name,
      description: input.description,
      packageType: input.packageType,
      metadata: input.metadata,
      replaceMetadata: input.replaceMetadata,
    });
  }
}

/** Console: edit addon marketing metadata (marketingCode, pricingMethod, …). */
export class UpdateCommercialAddonUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}

  async execute(input: {
    id: string;
    name?: string;
    description?: string | null;
    addonType?: string;
    metadata?: Record<string, unknown>;
    replaceMetadata?: boolean;
  }) {
    const addon = await this.commercial.getAddon(input.id);
    if (!addon) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Addon not found');
    return this.commercial.updateAddon(input.id, {
      name: input.name,
      description: input.description,
      addonType: input.addonType,
      metadata: input.metadata,
      replaceMetadata: input.replaceMetadata,
    });
  }
}

export class AddPackageCapabilityUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
  ) {}

  async execute(input: {
    packageId: string;
    capabilityId: string;
    inclusionType: CommercialInclusionType;
    /** Quota : `{ numericLimit: 5000 }` — stocké dans restrictions JSONB. */
    numericLimit?: number | null;
    restrictions?: Record<string, unknown> | null;
  }) {
    const pkg = await this.commercial.getPackage(input.packageId);
    if (!pkg) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Package not found');
    const cap = await this.capabilities.findById(input.capabilityId);
    if (!cap) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Capability not found');
    assertCapabilityCommerciallyIncludable(
      {
        capabilityId: cap.id,
        technicalStatus: cap.technicalStatus,
        commercialAvailability: cap.commercialAvailability,
      },
      input.inclusionType,
    );
    const restrictions: Record<string, unknown> = { ...(input.restrictions ?? {}) };
    if (input.numericLimit != null) {
      if (!Number.isFinite(input.numericLimit) || input.numericLimit < 0) {
        throw new DomainError(ErrorCode.VALIDATION_ERROR, 'numericLimit must be >= 0');
      }
      restrictions.numericLimit = Math.floor(input.numericLimit);
    }
    await this.commercial.addPackageCapability({
      packageId: input.packageId,
      capabilityId: input.capabilityId,
      inclusionType: input.inclusionType,
      restrictions: Object.keys(restrictions).length > 0 ? restrictions : null,
    });
    return {
      packageId: input.packageId,
      capabilityId: input.capabilityId,
      restrictions,
    };
  }
}

export class ListPackagesUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listPackages(verticalId);
  }
}

export class CreateCommercialPlanUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    planTier: PlanTier;
    solutionPackageId?: string | null;
  }) {
    const vertical = await this.catalogs.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    if (input.solutionPackageId) {
      const pkg = await this.commercial.getPackage(input.solutionPackageId);
      if (!pkg) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Solution package not found');
      assertSameVerticalOwnership({
        verticalId: vertical.id,
        otherVerticalId: pkg.verticalId,
        context: 'plan-package',
      });
    }
    return this.commercial.createPlan({
      ...input,
      verticalId: vertical.verticalId,
      createdBy: input.actorId,
    });
  }
}

export class AddPlanCapabilityUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
  ) {}

  async execute(input: {
    planId: string;
    capabilityId: string;
    inclusionType: CommercialInclusionType;
    /** Quota : `{ numericLimit: 500 }` — stocké dans restrictions JSONB. */
    numericLimit?: number | null;
    restrictions?: Record<string, unknown> | null;
  }) {
    const plan = await this.commercial.getPlan(input.planId);
    if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');
    const cap = await this.capabilities.findById(input.capabilityId);
    if (!cap) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Capability not found');
    assertCapabilityCommerciallyIncludable(
      {
        capabilityId: cap.id,
        technicalStatus: cap.technicalStatus,
        commercialAvailability: cap.commercialAvailability,
      },
      input.inclusionType,
    );
    const restrictions: Record<string, unknown> = { ...(input.restrictions ?? {}) };
    if (input.numericLimit != null) {
      if (!Number.isFinite(input.numericLimit) || input.numericLimit < 0) {
        throw new DomainError(ErrorCode.VALIDATION_ERROR, 'numericLimit must be >= 0');
      }
      restrictions.numericLimit = Math.floor(input.numericLimit);
    }
    await this.commercial.addPlanCapability({
      planId: input.planId,
      capabilityId: input.capabilityId,
      inclusionType: input.inclusionType,
      restrictions: Object.keys(restrictions).length > 0 ? restrictions : null,
    });
    return {
      planId: input.planId,
      capabilityId: input.capabilityId,
      restrictions,
    };
  }
}

export class ListCommercialPlansUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listPlans(verticalId);
  }
}

export class CreateCommercialAddonUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    code: string;
    name: string;
    description?: string | null;
    verticalId: string;
    addonType?: string;
  }) {
    if (!(await this.catalogs.findById(input.verticalId))) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    return this.commercial.createAddon({ ...input, createdBy: input.actorId });
  }
}

export class AddAddonCapabilityUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
  ) {}

  async execute(input: {
    addonId: string;
    capabilityId: string;
    inclusionType: CommercialInclusionType;
    /** Quota : `{ numericLimit: 10000 }` — stocké dans restrictions JSONB (mig 147). */
    numericLimit?: number | null;
    restrictions?: Record<string, unknown> | null;
  }) {
    const addon = await this.commercial.getAddon(input.addonId);
    if (!addon) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Add-on not found');
    const cap = await this.capabilities.findById(input.capabilityId);
    if (!cap) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Capability not found');
    assertCapabilityCommerciallyIncludable(
      {
        capabilityId: cap.id,
        technicalStatus: cap.technicalStatus,
        commercialAvailability: cap.commercialAvailability,
      },
      input.inclusionType,
    );
    const restrictions: Record<string, unknown> = { ...(input.restrictions ?? {}) };
    if (input.numericLimit != null) {
      if (!Number.isFinite(input.numericLimit) || input.numericLimit < 0) {
        throw new DomainError(ErrorCode.VALIDATION_ERROR, 'numericLimit must be >= 0');
      }
      restrictions.numericLimit = Math.floor(input.numericLimit);
    }
    await this.commercial.addAddonCapability({
      addonId: input.addonId,
      capabilityId: input.capabilityId,
      inclusionType: input.inclusionType,
      restrictions: Object.keys(restrictions).length > 0 ? restrictions : null,
    });
    return { addonId: input.addonId, capabilityId: input.capabilityId, restrictions };
  }
}

export class GetCommercialPlanUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  async execute(id: string) {
    const plan = await this.commercial.getPlan(id);
    if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');
    const capabilities = await this.commercial.listPlanCapabilities(id);
    return { ...plan, capabilities };
  }
}

export class GetSolutionPackageUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  async execute(id: string) {
    const pkg = await this.commercial.getPackage(id);
    if (!pkg) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Package not found');
    const capabilities = await this.commercial.listPackageCapabilities(id);
    return { ...pkg, capabilities };
  }
}

export class GetCommercialAddonUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  async execute(id: string) {
    const addon = await this.commercial.getAddon(id);
    if (!addon) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Add-on not found');
    const capabilities = await this.commercial.listAddonCapabilities(id);
    return { ...addon, capabilities };
  }
}

export class ListPriceBookEntriesUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  async execute(priceBookId: string) {
    if (!(await this.commercial.getPriceBook(priceBookId))) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Price book not found');
    }
    return this.commercial.listPriceBookEntries(priceBookId);
  }
}

export class LinkAddonToPlanUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}

  async execute(input: { addonId: string; planId: string; compatibility?: string }) {
    const addon = await this.commercial.getAddon(input.addonId);
    const plan = await this.commercial.getPlan(input.planId);
    if (!addon) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Add-on not found');
    if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');
    assertSameVerticalOwnership({
      verticalId: addon.verticalId,
      otherVerticalId: plan.verticalId,
      context: 'addon-plan',
    });
    await this.commercial.linkAddonToPlan({
      addonId: input.addonId,
      planId: input.planId,
      compatibility: input.compatibility ?? 'COMPATIBLE',
    });
    return { addonId: input.addonId, planId: input.planId };
  }
}

export class CreatePriceBookUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    code: string;
    name: string;
    verticalId: string;
    currency: string;
    geographicScope?: string | null;
  }) {
    if (!(await this.catalogs.findById(input.verticalId))) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    return this.commercial.createPriceBook({
      ...input,
      currency: assertCurrency(input.currency),
      createdBy: input.actorId,
    });
  }
}

export class AddPriceBookEntryUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}

  async execute(input: {
    priceBookId: string;
    commercialItemType: string;
    commercialItemId: string;
    amount: string;
    currency?: string;
    billingFrequency?: string | null;
    /**
     * Source du prix. Défaut honnête NEEDS_RESEARCH (doc 39 : jamais de prix
     * inventé) — un price book reste non publiable tant que NEEDS_RESEARCH.
     */
    priceSource?: 'MEASURED' | 'ESTIMATED' | 'NEEDS_RESEARCH';
  }) {
    const book = await this.commercial.getPriceBook(input.priceBookId);
    if (!book) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Price book not found');
    const currency = assertCurrency(input.currency ?? book.currency);
    // Validate amount via pricing math (rejects floats / invalid decimals)
    calculateCommercialPrice({
      baseAmount: input.amount,
      currency,
      modelType: 'FLAT_FEE',
    });
    if (input.commercialItemType === 'PLAN') {
      const plan = await this.commercial.getPlan(input.commercialItemId);
      if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');
      assertSameVerticalOwnership({
        verticalId: book.verticalId,
        otherVerticalId: plan.verticalId,
        context: 'price-book-plan',
      });
    }
    const priceSource = String(input.priceSource ?? 'NEEDS_RESEARCH').toUpperCase();
    if (priceSource !== 'MEASURED' && priceSource !== 'ESTIMATED' && priceSource !== 'NEEDS_RESEARCH') {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        "priceSource must be 'MEASURED', 'ESTIMATED' or 'NEEDS_RESEARCH'",
        [{ priceSource }],
      );
    }
    return this.commercial.addPriceBookEntry({
      priceBookId: input.priceBookId,
      commercialItemType: input.commercialItemType,
      commercialItemId: input.commercialItemId,
      currency,
      amount: input.amount,
      billingFrequency: input.billingFrequency,
      conditions: { priceSource },
    });
  }
}

export class PreviewCommercialPriceUseCase {
  execute(input: {
    baseAmount: string;
    currency: string;
    quantity?: number;
    modelType: string;
    tiers?: readonly PricingTier[];
  }) {
    return calculateCommercialPrice(input);
  }
}

export class GetCommercialCatalogViewUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}

  async execute(input: {
    view: 'GLOBAL' | 'VERTICAL' | 'VERTICAL' | 'PUBLISHED' | 'INTERNAL';
    verticalId?: string;
  }) {
    const publishedOnly = input.view === 'PUBLISHED';
    const [plans, packages, addons, priceBooks, enterprise] = await Promise.all([
      this.commercial.listPlans(input.verticalId),
      this.commercial.listPackages(input.verticalId),
      this.commercial.listAddons(input.verticalId),
      this.commercial.listPriceBooks(input.verticalId),
      this.commercial.listEnterpriseTemplates(input.verticalId),
    ]);

    const byVertical = <T extends { verticalId: string }>(rows: readonly T[]) =>
      input.verticalId ? rows.filter((r) => r.verticalId === input.verticalId) : [...rows];

    const byPublished = <T extends { status: string }>(rows: readonly T[]) =>
      publishedOnly ? rows.filter((r) => r.status === 'PUBLISHED') : [...rows];

    return {
      view: input.view,
      verticalId: input.verticalId ?? null,
      plans: byPublished(byVertical(plans)),
      packages: byPublished(byVertical(packages)),
      addons: byPublished(addons),
      priceBooks: byPublished(priceBooks),
      enterpriseTemplates: byPublished(byVertical(enterprise)),
      note:
        input.view === 'INTERNAL'
          ? 'Internal catalog includes drafts; not customer-facing.'
          : input.view === 'PUBLISHED'
            ? 'Published commercial catalog only.'
            : 'Governed projection — not a duplicated catalog store.',
    };
  }
}

export class EvaluateCommercialOfferReadinessUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
    private readonly outbox?: ControlPlaneOutboxTransactionService,
  ) {}

  async execute(input: {
    offerType: 'PLAN' | 'PACKAGE' | 'ADDON' | 'ENTERPRISE_TEMPLATE';
    offerId: string;
    actorId: string;
    priceBookId?: string | null;
    correlationId?: string;
  }) {
    const verticalId = await this.resolveVerticalId(input.offerType, input.offerId);
    const vertical = await this.catalogs.findById(verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');

    const { inclusions, hasPlanTier, requirePlanTier, requireDeploymentProfile, hasDeploymentProfile } =
      await this.loadOfferContext(input.offerType, input.offerId);

    const capabilityRefs: CommercialCapabilityRef[] = [];
    for (const inc of inclusions) {
      const cap = await this.capabilities.findById(inc.capabilityId);
      if (cap) {
        capabilityRefs.push({
          capabilityId: cap.id,
          technicalStatus: cap.technicalStatus,
          commercialAvailability: cap.commercialAvailability,
        });
      }
    }

    let currency: string | null = null;
    if (input.priceBookId) {
      const book = await this.commercial.getPriceBook(input.priceBookId);
      currency = book?.currency ?? null;
    }

    const evaluated = evaluateCommercialReadiness({
      verticalLifecycleStatus: vertical.lifecycleStatus,
      hasPlanTier,
      requirePlanTier,
      capabilityRefs,
      inclusions,
      priceBookCurrency: currency,
      requireCurrencyOnPriceBook: Boolean(input.priceBookId),
      requireVerticalPublished: true,
      forbidUnvalidatedCapabilities: true,
      requireDeploymentProfile,
      hasDeploymentProfile,
    });

    const evaluation = await this.commercial.createReadinessEvaluation({
      offerType: input.offerType,
      offerId: input.offerId,
      verticalId: vertical.id,
      result: evaluated.result,
      checks: evaluated.checks,
      blockers: evaluated.blockers,
      warnings: evaluated.warnings,
      triggeredBy: input.actorId,
    });

    if (this.outbox) {
      const event = createCommercialOfferReadinessEvaluatedEvent({
        actorId: input.actorId,
        correlationId: input.correlationId ?? evaluation.id,
        offerType: input.offerType,
        offerId: input.offerId,
        verticalId: vertical.id,
        result: evaluation.result,
        evaluationId: evaluation.id,
      });
      await this.outbox.runWithOutbox(EDGE_COMMERCIAL_OUTBOX_TENANT, async (_c, enqueue) => {
        await enqueue(event);
      });
    }

    return evaluation;
  }

  private async resolveVerticalId(
    offerType: string,
    offerId: string,
  ): Promise<string> {
    if (offerType === 'PLAN') {
      const plan = await this.commercial.getPlan(offerId);
      if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');
      return plan.verticalId;
    }
    if (offerType === 'PACKAGE') {
      const pkg = await this.commercial.getPackage(offerId);
      if (!pkg) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Package not found');
      return pkg.verticalId;
    }
    if (offerType === 'ADDON') {
      const addon = await this.commercial.getAddon(offerId);
      if (!addon) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Add-on not found');
      return addon.verticalId;
    }
    const ent = await this.commercial.getEnterpriseTemplate(offerId);
    if (!ent) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Enterprise template not found');
    return ent.verticalId;
  }

  private async loadOfferContext(
    offerType: string,
    offerId: string,
  ): Promise<{
    inclusions: { capabilityId: string; inclusionType: CommercialInclusionType }[];
    hasPlanTier: boolean;
    requirePlanTier: boolean;
    requireDeploymentProfile: boolean;
    hasDeploymentProfile: boolean;
  }> {
    if (offerType === 'PLAN') {
      const plan = await this.commercial.getPlan(offerId);
      const inclusions = await this.commercial.listPlanCapabilities(offerId);
      return {
        inclusions: inclusions.map((i) => ({
          capabilityId: i.capabilityId,
          inclusionType: i.inclusionType as CommercialInclusionType,
        })),
        hasPlanTier: Boolean(plan?.planTier),
        requirePlanTier: true,
        requireDeploymentProfile: false,
        hasDeploymentProfile: false,
      };
    }
    if (offerType === 'PACKAGE') {
      const inclusions = await this.commercial.listPackageCapabilities(offerId);
      return {
        inclusions: inclusions.map((i) => ({
          capabilityId: i.capabilityId,
          inclusionType: i.inclusionType as CommercialInclusionType,
        })),
        hasPlanTier: false,
        requirePlanTier: false,
        requireDeploymentProfile: false,
        hasDeploymentProfile: false,
      };
    }
    if (offerType === 'ADDON') {
      const inclusions = await this.commercial.listAddonCapabilities(offerId);
      return {
        inclusions: inclusions.map((i) => ({
          capabilityId: i.capabilityId,
          inclusionType: i.inclusionType as CommercialInclusionType,
        })),
        hasPlanTier: false,
        requirePlanTier: false,
        requireDeploymentProfile: false,
        hasDeploymentProfile: false,
      };
    }
    const ent = await this.commercial.getEnterpriseTemplate(offerId);
    const deployment = ent?.deploymentProfile ?? {};
    return {
      inclusions: [],
      hasPlanTier: false,
      requirePlanTier: false,
      requireDeploymentProfile: true,
      hasDeploymentProfile: Object.keys(deployment).length > 0,
    };
  }
}

export class PublishSolutionPackageUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly evaluate: EvaluateCommercialOfferReadinessUseCase,
    private readonly outbox?: ControlPlaneOutboxTransactionService,
  ) {}

  async execute(input: { packageId: string; actorId: string }) {
    const pkg = await this.commercial.getPackage(input.packageId);
    if (!pkg) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Package not found');
    const evaluation = await this.evaluate.execute({
      offerType: 'PACKAGE',
      offerId: pkg.id,
      actorId: input.actorId,
    });
    assertPublicationAllowed(evaluation.result);
    const published = await this.commercial.updatePackageStatus(pkg.id, 'PUBLISHED');
    const snapshot = await this.commercial.createPublicationSnapshot({
      offerType: 'PACKAGE',
      offerId: published.id,
      verticalId: published.verticalId,
      readinessEvaluationId: evaluation.id,
      publishedBy: input.actorId,
      snapshot: { package: published, readiness: evaluation },
    });
    if (this.outbox) {
      const event = createSolutionPackagePublishedEvent({
        actorId: input.actorId,
        correlationId: snapshot.id,
        packageId: published.id,
        verticalId: published.verticalId,
        version: published.version,
      });
      await this.outbox.runWithOutbox(EDGE_COMMERCIAL_OUTBOX_TENANT, async (_c, enqueue) => {
        await enqueue(event);
      });
    }
    return { package: published, snapshot, evaluation };
  }
}

export class PublishCommercialAddonUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly evaluate: EvaluateCommercialOfferReadinessUseCase,
  ) {}

  async execute(input: { addonId: string; actorId: string }) {
    const addon = await this.commercial.getAddon(input.addonId);
    if (!addon) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Add-on not found');
    const evaluation = await this.evaluate.execute({
      offerType: 'ADDON',
      offerId: addon.id,
      actorId: input.actorId,
    });
    assertPublicationAllowed(evaluation.result);
    const published = await this.commercial.updateAddonStatus(addon.id, 'PUBLISHED');
    const snapshot = await this.commercial.createPublicationSnapshot({
      offerType: 'ADDON',
      offerId: published.id,
      verticalId: published.verticalId,
      readinessEvaluationId: evaluation.id,
      publishedBy: input.actorId,
      snapshot: { addon: published, readiness: evaluation },
    });
    return { addon: published, snapshot, evaluation };
  }
}

export class PublishEnterpriseTemplateUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly evaluate: EvaluateCommercialOfferReadinessUseCase,
  ) {}

  async execute(input: { templateId: string; actorId: string }) {
    const template = await this.commercial.getEnterpriseTemplate(input.templateId);
    if (!template) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Enterprise template not found');
    }
    const evaluation = await this.evaluate.execute({
      offerType: 'ENTERPRISE_TEMPLATE',
      offerId: template.id,
      actorId: input.actorId,
    });
    assertPublicationAllowed(evaluation.result);
    const published = await this.commercial.updateEnterpriseTemplateStatus(
      template.id,
      'PUBLISHED',
    );
    const snapshot = await this.commercial.createPublicationSnapshot({
      offerType: 'ENTERPRISE_TEMPLATE',
      offerId: published.id,
      verticalId: published.verticalId,
      readinessEvaluationId: evaluation.id,
      publishedBy: input.actorId,
      snapshot: { template: published, readiness: evaluation },
    });
    return { template: published, snapshot, evaluation };
  }
}

export class PublishPriceBookUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly outbox?: ControlPlaneOutboxTransactionService,
  ) {}

  async execute(input: { priceBookId: string; actorId: string }) {
    const book = await this.commercial.getPriceBook(input.priceBookId);
    if (!book) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Price book not found');
    assertCurrency(book.currency);
    const entries = await this.commercial.listPriceBookEntries(book.id);
    if (entries.length === 0) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Cannot publish a price book without entries',
      );
    }
    // Gate G11#3 (doc 39) — fail-closed : un price book reste DRAFT tant que
    // ses prix ne sont pas recherchés (priceSource MEASURED/ESTIMATED).
    // Jamais de prix inventé → jamais de publication depuis NEEDS_RESEARCH.
    const unresolved = entries.filter((entry) => {
      const source = String(
        (entry.conditions as { priceSource?: unknown } | null | undefined)?.priceSource ??
          'NEEDS_RESEARCH',
      ).toUpperCase();
      return source !== 'MEASURED' && source !== 'ESTIMATED';
    });
    if (unresolved.length > 0) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        `Cannot publish price book: ${unresolved.length} entr${unresolved.length === 1 ? 'y is' : 'ies are'} still NEEDS_RESEARCH (doc 39 G11#3)`,
        [{ unresolvedEntries: unresolved.map((e) => e.id) }],
      );
    }
    const published = await this.commercial.updatePriceBookStatus(book.id, 'PUBLISHED');
    const snapshot = await this.commercial.createPublicationSnapshot({
      offerType: 'PRICE_BOOK',
      offerId: published.id,
      verticalId: published.verticalId,
      publishedBy: input.actorId,
      snapshot: { priceBook: published, entries },
    });
    if (this.outbox) {
      const event = createPriceBookPublishedEvent({
        actorId: input.actorId,
        correlationId: snapshot.id,
        priceBookId: published.id,
        verticalId: published.verticalId,
        currency: published.currency,
        version: published.version,
      });
      await this.outbox.runWithOutbox(EDGE_COMMERCIAL_OUTBOX_TENANT, async (_c, enqueue) => {
        await enqueue(event);
      });
    }
    return { priceBook: published, snapshot };
  }
}

export class ListPublicationSnapshotsUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(input?: { offerType?: string; offerId?: string; verticalId?: string }) {
    return this.commercial.listPublicationSnapshots(input);
  }
}

export class EvaluateCommercialPlanReadinessUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
    private readonly outbox?: ControlPlaneOutboxTransactionService,
  ) {}

  async execute(input: {
    planId: string;
    actorId: string;
    priceBookId?: string | null;
    correlationId?: string;
  }) {
    const plan = await this.commercial.getPlan(input.planId);
    if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');
    const vertical = await this.catalogs.findById(plan.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');

    const inclusions = await this.commercial.listPlanCapabilities(plan.id);
    const capabilityRefs: CommercialCapabilityRef[] = [];
    for (const inc of inclusions) {
      const cap = await this.capabilities.findById(inc.capabilityId);
      if (cap) {
        capabilityRefs.push({
          capabilityId: cap.id,
          technicalStatus: cap.technicalStatus,
          commercialAvailability: cap.commercialAvailability,
        });
      }
    }

    let currency: string | null = null;
    if (input.priceBookId) {
      const book = await this.commercial.getPriceBook(input.priceBookId);
      currency = book?.currency ?? null;
    }

    const evaluated = evaluateCommercialReadiness({
      verticalLifecycleStatus: vertical.lifecycleStatus,
      hasPlanTier: Boolean(plan.planTier),
      capabilityRefs,
      inclusions: inclusions.map((i) => ({
        capabilityId: i.capabilityId,
        inclusionType: i.inclusionType as CommercialInclusionType,
      })),
      priceBookCurrency: currency,
      requireCurrencyOnPriceBook: Boolean(input.priceBookId),
      requireVerticalPublished: true,
      forbidUnvalidatedCapabilities: true,
    });

    const evaluation = await this.commercial.createReadinessEvaluation({
      offerType: 'PLAN',
      offerId: plan.id,
      verticalId: vertical.id,
      result: evaluated.result,
      checks: evaluated.checks,
      blockers: evaluated.blockers,
      warnings: evaluated.warnings,
      triggeredBy: input.actorId,
    });

    if (this.outbox) {
      const event = createCommercialOfferReadinessEvaluatedEvent({
        actorId: input.actorId,
        correlationId: input.correlationId ?? evaluation.id,
        offerType: 'PLAN',
        offerId: plan.id,
        verticalId: vertical.id,
        result: evaluation.result,
        evaluationId: evaluation.id,
      });
      await this.outbox.runWithOutbox(EDGE_COMMERCIAL_OUTBOX_TENANT, async (_c, enqueue) => {
        await enqueue(event);
      });
    }

    return evaluation;
  }
}

export class PublishCommercialPlanUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly evaluate: EvaluateCommercialPlanReadinessUseCase,
    private readonly outbox?: ControlPlaneOutboxTransactionService,
  ) {}

  async execute(input: {
    planId: string;
    actorId: string;
    priceBookId?: string | null;
    approvalRefs?: readonly unknown[];
    correlationId?: string;
  }) {
    const plan = await this.commercial.getPlan(input.planId);
    if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');

    const evaluation = await this.evaluate.execute({
      planId: plan.id,
      actorId: input.actorId,
      priceBookId: input.priceBookId,
      correlationId: input.correlationId,
    });
    assertPublicationAllowed(evaluation.result);

    const capabilities = await this.commercial.listPlanCapabilities(plan.id);
    const published = await this.commercial.updatePlanStatus(plan.id, 'PUBLISHED');
    const snapshot = await this.commercial.createPublicationSnapshot({
      offerType: 'PLAN',
      offerId: plan.id,
      verticalId: plan.verticalId,
      readinessEvaluationId: evaluation.id,
      publishedBy: input.actorId,
      snapshot: {
        plan: published,
        capabilities,
        readiness: {
          result: evaluation.result,
          checks: evaluation.checks,
          blockers: evaluation.blockers,
          warnings: evaluation.warnings,
          evaluationId: evaluation.id,
        },
        approvalRefs: input.approvalRefs ?? [],
        priceBookId: input.priceBookId ?? null,
      },
    });

    if (this.outbox) {
      const event = createCommercialOfferPublishedEvent({
        actorId: input.actorId,
        correlationId: input.correlationId ?? snapshot.id,
        payload: {
          offerType: 'PLAN',
          offerId: plan.id,
          verticalId: plan.verticalId,
          snapshotId: snapshot.id,
          readinessEvaluationId: evaluation.id,
          planCode: published.code,
          planTier: published.planTier,
        },
      });
      await this.outbox.runWithOutbox(EDGE_COMMERCIAL_OUTBOX_TENANT, async (_c, enqueue) => {
        await enqueue(event);
      });
    }

    return { plan: published, snapshot, evaluation };
  }
}

export class ConfigureCommercialOfferUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
  ) {}

  async execute(input: {
    mode?: OfferConfiguratorMode;
    verticalId: string;
    planId: string;
    packageId?: string | null;
    addonIds?: readonly string[];
    geographicScope?: string | null;
    deploymentMode?: string | null;
    allowedGeographicScopes?: readonly string[] | null;
    validatedDeploymentModes?: readonly string[] | null;
  }) {
    const vertical = await this.catalogs.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    const plan = await this.commercial.getPlan(input.planId);
    if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan not found');

    let packageVerticalId: string | null = null;
    if (input.packageId) {
      const pkg = await this.commercial.getPackage(input.packageId);
      if (!pkg) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Package not found');
      packageVerticalId = pkg.verticalId;
    }

    const addons = await this.commercial.listAddons(vertical.id);
    const selectedAddons = (input.addonIds ?? []).map((id) => {
      const addon = addons.find((a) => a.id === id);
      if (!addon) {
        throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, `Add-on not found: ${id}`);
      }
      return addon;
    });

    const inclusions = await this.commercial.listPlanCapabilities(plan.id);
    const capabilityRefs: CommercialCapabilityRef[] = [];
    for (const inc of inclusions) {
      const cap = await this.capabilities.findById(inc.capabilityId);
      if (cap) {
        capabilityRefs.push({
          capabilityId: cap.id,
          technicalStatus: cap.technicalStatus,
          commercialAvailability: cap.commercialAvailability,
        });
      }
    }

    // Load persisted eligibility policies (076) when present — do not invent scopes.
    const policies = await this.commercial.listEligibilityPolicies(vertical.id);
    const planPolicy = policies.find((p) => p.offerType === 'PLAN') ?? policies[0];
    let policyRules: Record<string, unknown> = {};
    let rulesVersion = 1;
    if (planPolicy) {
      const full = await this.commercial.getEligibilityPolicy(planPolicy.id);
      policyRules = full?.rules ?? {};
      rulesVersion = full?.version ?? planPolicy.version;
    }

    const allowedGeographicScopes =
      input.allowedGeographicScopes ??
      (Array.isArray(policyRules.allowedGeographicScopes)
        ? (policyRules.allowedGeographicScopes as string[])
        : null);
    const validatedDeploymentModes =
      input.validatedDeploymentModes ??
      (Array.isArray(policyRules.validatedDeploymentModes)
        ? (policyRules.validatedDeploymentModes as string[])
        : null);

    const result = configureCommercialOffer({
      mode: input.mode ?? OfferConfiguratorMode.MANUAL_CONFIGURATION,
      verticalId: vertical.id,
      verticalLifecycleStatus: vertical.lifecycleStatus,
      planId: plan.id,
      planVerticalId: plan.verticalId,
      planStatus: plan.status,
      packageId: input.packageId,
      packageVerticalId,
      addonIds: selectedAddons.map((a) => a.id),
      addonVerticalIds: selectedAddons.map((a) => a.verticalId),
      capabilityRefs,
      inclusions: inclusions.map((i) => ({
        capabilityId: i.capabilityId,
        inclusionType: i.inclusionType as CommercialInclusionType,
      })),
      geographicScope: input.geographicScope,
      allowedGeographicScopes,
      deploymentMode: input.deploymentMode,
      validatedDeploymentModes,
      rulesVersion,
    });

    return {
      ...result,
      eligibilityPolicyId: planPolicy?.id ?? null,
      eligibilityPolicyCode: planPolicy?.code ?? null,
    };
  }
}

export class ListPriceBooksUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listPriceBooks(verticalId);
  }
}

export class ListAddonsUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listAddons(verticalId);
  }
}

export class CreatePricingUnitUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(input: { code: string; name: string; description?: string | null; unitCategory?: string | null }) {
    return this.commercial.createPricingUnit(input);
  }
}

export class ListPricingUnitsUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute() {
    return this.commercial.listPricingUnits();
  }
}

export class CreatePersonaUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(input: {
    code: string;
    name: string;
    roleLabel: string;
    verticalId?: string | null;
    attributes?: Record<string, unknown>;
    influenceLevel?: string | null;
    decisionAuthority?: string | null;
  }) {
    return this.commercial.createPersona(input);
  }
}

export class ListPersonasUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listPersonas(verticalId);
  }
}

export class CreateValuePropositionUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly catalogs: VerticalCatalogRepositoryPort,
  ) {}

  async execute(input: {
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
  }) {
    const vertical = await this.catalogs.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    if (vertical.verticalId !== input.verticalId) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Value proposition vertical must match vertical vertical',
      );
    }
    // Quantitative claims require evidence entries — never invent percentages.
    if (input.expectedOutcome && /\d+\s*%/.test(input.expectedOutcome)) {
      if (!input.evidence || input.evidence.length === 0) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Quantitative outcome claims require evidence provenance',
        );
      }
    }
    return this.commercial.createValueProposition(input);
  }
}

export class ListValuePropositionsUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listValuePropositions(verticalId);
  }
}

export class CreateDiscountPolicyUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}

  execute(input: {
    code: string;
    name: string;
    verticalId?: string | null;
    discountType: string;
    maxPercentage?: string | null;
    maxAmount?: string | null;
    approvalMatrix?: readonly unknown[];
  }) {
    if (input.maxPercentage != null && input.maxPercentage !== '') {
      const n = Number(input.maxPercentage);
      if (!Number.isFinite(n) || n < 0 || n > 100) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'maxPercentage must be between 0 and 100',
        );
      }
    }
    // Do not invent approval thresholds — matrix must be supplied by governance.
    return this.commercial.createDiscountPolicy(input);
  }
}

export class ListDiscountPoliciesUseCase {
  constructor(private readonly commercial: CommercialRepositoryPort) {}
  execute(verticalId?: string) {
    return this.commercial.listDiscountPolicies(verticalId);
  }
}

export class RunSolutionWizardUseCase {
  execute(input: {
    verticalCode: 'SYNTIX_PHARMA' | 'OKAPI_RESTAURANT';
    activityCodes?: string[];
    profileCode?: string | null;
    operatingModelCodes?: string[];
    sites?: number | null;
    users?: number | null;
    needs?: string[];
    mode?: 'MANUAL' | 'RULE_BASED' | 'GUIDED';
    correctedProfileCode?: string | null;
  }) {
    return { data: runSolutionWizard(input) };
  }
}

export class ListGeographicPricingUseCase {
  execute(country?: string) {
    const rules = country?.trim()
      ? listGeographicPricingForCountry(country)
      : [...GEOGRAPHIC_PRICING_BEACHHEAD];
    return {
      data: {
        rules,
        note: 'DRAFT books — amounts NEEDS_RESEARCH; never invent unit prices.',
      },
    };
  }
}

export class EvaluateDiscountApprovalUseCase {
  execute(input: {
    discountPercent?: number | null;
    actorTier: 'AE' | 'MANAGER' | 'DIRECTOR' | 'CFO';
  }) {
    return {
      data: evaluateDiscountApproval({
        discountPercent: input.discountPercent ?? null,
        actorTier: input.actorTier,
      }),
    };
  }
}
