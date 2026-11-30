import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  assertSiteStatusTransition,
  SitePublicationStatus,
  type SiteEntityType,
} from '../../domain/site/site.entity.js';
import type {
  SiteFilterOptions,
  SiteRepositoryPort,
  SiteSeedBundle,
} from '../../domain/ports/site-repository.port.js';

export class GetSiteSettingsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(code = 'default') {
    return this.site.getSettings(code);
  }
}

export class UpsertSiteSettingsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertSettings']>[0]) {
    return this.site.upsertSettings(input);
  }
}

export class ListSiteNavUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listNavItems(opts);
  }
}

export class UpsertSiteNavItemUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertNavItem']>[0]) {
    return this.site.upsertNavItem(input);
  }
}

export class DeleteSiteNavItemUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(id: string) {
    return this.site.deleteNavItem(id);
  }
}

export class ListSitePagesUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listPages(opts);
  }
}

export class GetSitePageUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  async execute(pageKey: string) {
    const page = await this.site.getPageByKey(pageKey);
    if (!page) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site page not found');
    return page;
  }
}

export class UpsertSitePageUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertPage']>[0]) {
    return this.site.upsertPage(input);
  }
}

export class ListSiteProductsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listProducts(opts);
  }
}

export class GetSiteProductUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  async execute(slug: string) {
    const product = await this.site.getProductBySlug(slug);
    if (!product) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site product not found');
    return product;
  }
}

export class UpsertSiteProductUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertProduct']>[0]) {
    return this.site.upsertProduct(input);
  }
}

export class ListSiteIndustriesUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listIndustries(opts);
  }
}

export class UpsertSiteIndustryUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertIndustry']>[0]) {
    return this.site.upsertIndustry(input);
  }
}

export class ListSiteSegmentsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listSegments(opts);
  }
}

export class UpsertSiteSegmentUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertSegment']>[0]) {
    return this.site.upsertSegment(input);
  }
}

export class ListSiteSolutionsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listSolutions(opts);
  }
}

export class UpsertSiteSolutionUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertSolution']>[0]) {
    return this.site.upsertSolution(input);
  }
}

export class ListSiteCapabilitiesUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listCapabilities(opts);
  }
}

export class UpsertSiteCapabilityUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertCapability']>[0]) {
    return this.site.upsertCapability(input);
  }
}

export class ListSiteResourceCategoriesUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listResourceCategories(opts);
  }
}

export class UpsertSiteResourceCategoryUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertResourceCategory']>[0]) {
    return this.site.upsertResourceCategory(input);
  }
}

export class ListSiteResourcesUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listResources(opts);
  }
}

export class GetSiteResourceUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  async execute(slug: string) {
    const resource = await this.site.getResourceBySlug(slug);
    if (!resource) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site resource not found');
    return resource;
  }
}

export class UpsertSiteResourceUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertResource']>[0]) {
    return this.site.upsertResource(input);
  }
}

export class ListSitePlanPresentationsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listPlanPresentations(opts);
  }
}

export class UpsertSitePlanPresentationUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertPlanPresentation']>[0]) {
    return this.site.upsertPlanPresentation(input);
  }
}

export class GetSitePricingCopyUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  async execute(productSlug: string) {
    const copy = await this.site.getPricingCopy(productSlug);
    if (!copy) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Pricing copy not found');
    return copy;
  }
}

export class UpsertSitePricingCopyUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertPricingCopy']>[0]) {
    return this.site.upsertPricingCopy(input);
  }
}

export class ListSiteMediaUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: SiteFilterOptions) {
    return this.site.listMedia(opts);
  }
}

export class UpsertSiteMediaUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertMedia']>[0]) {
    return this.site.upsertMedia(input);
  }
}

export class DeleteSiteMediaUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(id: string) {
    return this.site.deleteMedia(id);
  }
}

export class ListSiteLeadsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: { status?: string | string[] }) {
    return this.site.listLeads(opts);
  }
}

export class UpdateSiteLeadStatusUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(id: string, status: string) {
    return this.site.updateLeadStatus(id, status);
  }
}

export class CreateSiteLeadUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  async execute(input: Parameters<SiteRepositoryPort['createLead']>[0]) {
    const lead = await this.site.createLead(input);
    if ((input.intent ?? 'general').toLowerCase() === 'newsletter') {
      await this.site.upsertNewsletterSubscriber({
        email: input.email.trim().toLowerCase(),
        locale: input.locale ?? 'en',
        status: 'active',
        consent: input.consent ?? {},
        sourcePath: input.sourcePath ?? null,
        confirmedAt: new Date(),
        unsubscribedAt: null,
      });
    }
    return lead;
  }
}

type Transitionable = { publicationStatus: string };

export class TransitionSiteEntityUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}

  async execute(input: {
    entityType: SiteEntityType;
    idOrKey: string;
    toStatus: string;
    updatedBy?: string | null;
  }) {
    const current = await this.getEntity(input.entityType, input.idOrKey);
    assertSiteStatusTransition(current.publicationStatus, input.toStatus);
    return this.persist(input.entityType, current, input.toStatus, input.updatedBy);
  }

  async getEntity(
    entityType: SiteEntityType,
    idOrKey: string,
  ): Promise<Transitionable & Record<string, unknown>> {
    switch (entityType) {
      case 'settings': {
        const row = await this.site.getSettings(idOrKey || 'default');
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site settings not found');
        return row;
      }
      case 'nav': {
        const items = await this.site.listNavItems();
        const row = items.find((i) => i.id === idOrKey || i.itemKey === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Nav item not found');
        return row;
      }
      case 'page': {
        const byKey = await this.site.getPageByKey(idOrKey);
        if (byKey) return byKey;
        const pages = await this.site.listPages();
        const row = pages.find((p) => p.id === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site page not found');
        return row;
      }
      case 'product': {
        const bySlug = await this.site.getProductBySlug(idOrKey);
        if (bySlug) return bySlug;
        const products = await this.site.listProducts();
        const row = products.find((p) => p.id === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site product not found');
        return row;
      }
      case 'industry': {
        const bySlug = await this.site.getIndustryBySlug(idOrKey);
        if (bySlug) return bySlug;
        const rows = await this.site.listIndustries();
        const row = rows.find((p) => p.id === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site industry not found');
        return row;
      }
      case 'segment': {
        const bySlug = await this.site.getSegmentBySlug(idOrKey);
        if (bySlug) return bySlug;
        const rows = await this.site.listSegments();
        const row = rows.find((p) => p.id === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site segment not found');
        return row;
      }
      case 'solution': {
        const bySlug = await this.site.getSolutionBySlug(idOrKey);
        if (bySlug) return bySlug;
        const rows = await this.site.listSolutions();
        const row = rows.find((p) => p.id === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site solution not found');
        return row;
      }
      case 'capability': {
        const bySlug = await this.site.getCapabilityBySlug(idOrKey);
        if (bySlug) return bySlug;
        const rows = await this.site.listCapabilities();
        const row = rows.find((p) => p.id === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site capability not found');
        return row;
      }
      case 'resource_category': {
        const rows = await this.site.listResourceCategories();
        const row = rows.find((p) => p.id === idOrKey || p.slug === idOrKey);
        if (!row) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Resource category not found');
        }
        return row;
      }
      case 'resource': {
        const bySlug = await this.site.getResourceBySlug(idOrKey);
        if (bySlug) return bySlug;
        const rows = await this.site.listResources();
        const row = rows.find((p) => p.id === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site resource not found');
        return row;
      }
      case 'plan_presentation': {
        const rows = await this.site.listPlanPresentations();
        const row = rows.find((p) => p.id === idOrKey || p.code === idOrKey);
        if (!row) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Plan presentation not found');
        }
        return row;
      }
      case 'pricing_copy': {
        const bySlug = await this.site.getPricingCopy(idOrKey);
        if (bySlug) return bySlug;
        throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Pricing copy not found');
      }
      case 'media': {
        const rows = await this.site.listMedia();
        const row = rows.find((p) => p.id === idOrKey || p.code === idOrKey);
        if (!row) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Media not found');
        return row;
      }
      default:
        throw new DomainError(ErrorCode.VALIDATION_ERROR, `Unknown entity type: ${entityType}`);
    }
  }

  private persist(
    entityType: SiteEntityType,
    current: Transitionable & Record<string, unknown>,
    toStatus: string,
    updatedBy?: string | null,
  ) {
    const statusPatch = { publicationStatus: toStatus, updatedBy };
    switch (entityType) {
      case 'settings':
        return this.site.upsertSettings({
          ...(current as Parameters<SiteRepositoryPort['upsertSettings']>[0]),
          ...statusPatch,
        });
      case 'nav':
        return this.site.upsertNavItem({
          ...(current as Parameters<SiteRepositoryPort['upsertNavItem']>[0]),
          itemKey: String(current.itemKey),
          placement: String(current.placement),
          href: String(current.href),
          publicationStatus: toStatus,
        });
      case 'page':
        return this.site.upsertPage({
          ...(current as Parameters<SiteRepositoryPort['upsertPage']>[0]),
          pageKey: String(current.pageKey),
          ...statusPatch,
        });
      case 'product':
        return this.site.upsertProduct({
          ...(current as Parameters<SiteRepositoryPort['upsertProduct']>[0]),
          slug: String(current.slug),
          name: String(current.name),
          ...statusPatch,
        });
      case 'industry':
        return this.site.upsertIndustry({
          ...(current as Parameters<SiteRepositoryPort['upsertIndustry']>[0]),
          slug: String(current.slug),
          name: String(current.name),
          ...statusPatch,
        });
      case 'segment':
        return this.site.upsertSegment({
          ...(current as Parameters<SiteRepositoryPort['upsertSegment']>[0]),
          slug: String(current.slug),
          name: String(current.name),
          industrySlug: String(current.industrySlug),
          ...statusPatch,
        });
      case 'solution':
        return this.site.upsertSolution({
          ...(current as Parameters<SiteRepositoryPort['upsertSolution']>[0]),
          slug: String(current.slug),
          name: String(current.name),
          ...statusPatch,
        });
      case 'capability':
        return this.site.upsertCapability({
          ...(current as Parameters<SiteRepositoryPort['upsertCapability']>[0]),
          slug: String(current.slug),
          ...statusPatch,
        });
      case 'resource_category':
        return this.site.upsertResourceCategory({
          ...(current as Parameters<SiteRepositoryPort['upsertResourceCategory']>[0]),
          slug: String(current.slug),
          publicationStatus: toStatus,
        });
      case 'resource':
        return this.site.upsertResource({
          ...(current as Parameters<SiteRepositoryPort['upsertResource']>[0]),
          slug: String(current.slug),
          categorySlug: String(current.categorySlug),
          ...statusPatch,
        });
      case 'plan_presentation':
        return this.site.upsertPlanPresentation({
          ...(current as Parameters<SiteRepositoryPort['upsertPlanPresentation']>[0]),
          code: String(current.code),
          productSlug: String(current.productSlug),
          planCode: String(current.planCode),
          ...statusPatch,
        });
      case 'pricing_copy':
        return this.site.upsertPricingCopy({
          ...(current as Parameters<SiteRepositoryPort['upsertPricingCopy']>[0]),
          productSlug: String(current.productSlug),
          ...statusPatch,
        });
      case 'media':
        return this.site.upsertMedia({
          ...(current as Parameters<SiteRepositoryPort['upsertMedia']>[0]),
          code: String(current.code),
          url: String(current.url),
          ...statusPatch,
        });
      default:
        throw new DomainError(ErrorCode.VALIDATION_ERROR, `Unknown entity type: ${entityType}`);
    }
  }
}

export class PublishSiteEntityUseCase {
  constructor(private readonly transition: TransitionSiteEntityUseCase) {}

  async execute(input: {
    entityType: SiteEntityType;
    idOrKey: string;
    updatedBy?: string | null;
  }) {
    const current = await this.transition.getEntity(input.entityType, input.idOrKey);
    if (current.publicationStatus === SitePublicationStatus.PUBLISHED) {
      return current;
    }
    if (current.publicationStatus === SitePublicationStatus.IN_REVIEW) {
      await this.transition.execute({
        ...input,
        toStatus: SitePublicationStatus.APPROVED,
      });
    } else if (current.publicationStatus !== SitePublicationStatus.APPROVED) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Only approved or in_review site entities can be published',
        [{ status: current.publicationStatus }],
      );
    }
    return this.transition.execute({
      ...input,
      toStatus: SitePublicationStatus.PUBLISHED,
    });
  }
}

export class SeedSiteCmsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(bundle: SiteSeedBundle) {
    return this.site.replaceSeedBundle(bundle);
  }
}

export class GetPublicSiteBundleUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(_locale?: string) {
    return this.site.getPublicBundle(true);
  }
}

export class GetPublicSiteEntityUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}

  async execute(input: {
    kind:
      | 'product'
      | 'industry'
      | 'segment'
      | 'solution'
      | 'resource'
      | 'page'
      | 'pricing';
    slug: string;
  }) {
    const published = 'published';
    switch (input.kind) {
      case 'product': {
        const row = await this.site.getProductBySlug(input.slug);
        if (!row || row.publicationStatus !== published) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site product not found');
        }
        return row;
      }
      case 'industry': {
        const row = await this.site.getIndustryBySlug(input.slug);
        if (!row || row.publicationStatus !== published) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site industry not found');
        }
        return row;
      }
      case 'segment': {
        const row = await this.site.getSegmentBySlug(input.slug);
        if (!row || row.publicationStatus !== published) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site segment not found');
        }
        return row;
      }
      case 'solution': {
        const row = await this.site.getSolutionBySlug(input.slug);
        if (!row || row.publicationStatus !== published) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site solution not found');
        }
        return row;
      }
      case 'resource': {
        const row = await this.site.getResourceBySlug(input.slug);
        if (!row || row.publicationStatus !== published) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site resource not found');
        }
        return row;
      }
      case 'page': {
        const row = await this.site.getPageByKey(input.slug);
        if (!row || row.publicationStatus !== published) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Site page not found');
        }
        return row;
      }
      case 'pricing': {
        const row = await this.site.getPricingCopy(input.slug);
        if (!row || row.publicationStatus !== published) {
          throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Pricing copy not found');
        }
        return row;
      }
      default:
        throw new DomainError(ErrorCode.VALIDATION_ERROR, `Unknown kind: ${input.kind}`);
    }
  }
}
