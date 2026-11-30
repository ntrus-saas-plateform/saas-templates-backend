export const SITE_REPOSITORY_PORT = Symbol('SITE_REPOSITORY_PORT');

export type SiteFilterOptions = {
  publicationStatus?: string | string[];
  productSlug?: string;
};

export type SiteSettings = {
  readonly id: string;
  readonly code: string;
  readonly locales: string[];
  readonly contact: Record<string, unknown>;
  readonly socialLinks: unknown[];
  readonly customerAccessLinks: unknown[];
  readonly organizationJsonLd: Record<string, unknown>;
  readonly metadata: Record<string, unknown>;
  readonly publicationStatus: string;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteNavItem = {
  readonly id: string;
  readonly placement: string;
  readonly columnKey: string | null;
  readonly itemKey: string;
  readonly href: string;
  readonly mega: string | null;
  readonly labels: Record<string, unknown>;
  readonly sortOrder: number;
  readonly publicationStatus: string;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type SitePage = {
  readonly id: string;
  readonly pageKey: string;
  readonly title: Record<string, unknown>;
  readonly body: Record<string, unknown>;
  readonly seo: Record<string, unknown>;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteProduct = {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly edgeProductId: string | null;
  readonly maturity: string;
  readonly maturityEvidence: string;
  readonly maturityEvidenceSource: string | null;
  readonly industries: unknown[];
  readonly segments: unknown[];
  readonly sortOrder: number;
  readonly hasPricing: boolean;
  readonly copy: Record<string, unknown>;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteIndustry = {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly maturity: string;
  readonly sortOrder: number;
  readonly copy: Record<string, unknown>;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteSegment = {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly industrySlug: string;
  readonly sortOrder: number;
  readonly copy: Record<string, unknown>;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteSolution = {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly industries: unknown[];
  readonly products: unknown[];
  readonly sortOrder: number;
  readonly copy: Record<string, unknown>;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteCapability = {
  readonly id: string;
  readonly slug: string;
  readonly name: Record<string, unknown>;
  readonly description: Record<string, unknown>;
  readonly evidence: string;
  readonly evidenceSource: string | null;
  readonly products: unknown[];
  readonly maturity: string | null;
  readonly platformLevel: boolean;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteResourceCategory = {
  readonly id: string;
  readonly slug: string;
  readonly name: Record<string, unknown>;
  readonly description: Record<string, unknown>;
  readonly sortOrder: number;
  readonly publicationStatus: string;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type SiteResource = {
  readonly id: string;
  readonly slug: string;
  readonly categorySlug: string;
  readonly title: Record<string, unknown>;
  readonly summary: Record<string, unknown>;
  readonly body: Record<string, unknown>;
  readonly seo: Record<string, unknown>;
  readonly products: unknown[];
  readonly industries: unknown[];
  readonly publishedAt: Date | null;
  readonly sortOrder: number;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SitePlanPresentation = {
  readonly id: string;
  readonly productSlug: string;
  readonly code: string;
  readonly planCode: string;
  readonly commercialPlanId: string | null;
  readonly p10PresentationId: string | null;
  readonly title: Record<string, unknown>;
  readonly summary: Record<string, unknown>;
  readonly priceDisplayMode: string;
  readonly priceDisplayRef: string | null;
  readonly currencyHint: string | null;
  readonly featuresDisplay: unknown[];
  readonly ctaLabel: Record<string, unknown>;
  readonly planTier: string;
  readonly sortOrder: number;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SitePricingCopy = {
  readonly id: string;
  readonly productSlug: string;
  readonly copy: Record<string, unknown>;
  readonly pricePublication: string;
  readonly publicationStatus: string;
  readonly version: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteMedia = {
  readonly id: string;
  readonly code: string;
  readonly url: string;
  readonly storageKey: string | null;
  readonly mimeType: string | null;
  readonly alt: Record<string, unknown>;
  readonly productSlug: string | null;
  readonly slot: string | null;
  readonly verified: boolean;
  readonly rights: Record<string, unknown>;
  readonly publicationStatus: string;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SiteLead = {
  readonly id: string;
  readonly intent: string;
  readonly email: string;
  readonly name: string | null;
  readonly company: string | null;
  readonly phone: string | null;
  readonly message: string | null;
  readonly productSlug: string | null;
  readonly industrySlug: string | null;
  readonly locale: string;
  readonly sourcePath: string | null;
  readonly consent: Record<string, unknown>;
  readonly payload: Record<string, unknown>;
  readonly status: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type SiteNewsletterSubscriber = {
  readonly id: string;
  readonly email: string;
  readonly locale: string;
  readonly status: string;
  readonly consent: Record<string, unknown>;
  readonly sourcePath: string | null;
  readonly confirmedAt: Date | null;
  readonly unsubscribedAt: Date | null;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
};

export type SiteNewsletterCampaign = {
  readonly id: string;
  readonly code: string;
  readonly subject: string;
  readonly htmlBody: string | null;
  readonly textBody: string | null;
  readonly status: string;
  readonly fromAddress: string | null;
  readonly sentAt: Date | null;
  readonly sentCount: number;
  readonly failCount: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly createdBy: string | null;
};

export type SiteNewsletterSend = {
  readonly id: string;
  readonly campaignId: string;
  readonly subscriberId: string | null;
  readonly email: string;
  readonly status: string;
  readonly resendMessageId: string | null;
  readonly error: string | null;
  readonly sentAt: Date | null;
  readonly createdAt: Date;
};

export type SitePartner = {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly summary: Record<string, unknown>;
  readonly websiteUrl: string | null;
  readonly logoUrl: string | null;
  readonly logoStorageKey: string | null;
  readonly partnerType: string;
  readonly sortOrder: number;
  readonly publicationStatus: string;
  readonly metadata: Record<string, unknown>;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly updatedBy: string | null;
};

export type SitePublicBundle = {
  settings: SiteSettings | null;
  nav: SiteNavItem[];
  pages: SitePage[];
  products: SiteProduct[];
  industries: SiteIndustry[];
  segments: SiteSegment[];
  solutions: SiteSolution[];
  capabilities: SiteCapability[];
  resourceCategories: SiteResourceCategory[];
  resources: SiteResource[];
  planPresentations: SitePlanPresentation[];
  pricingCopy: SitePricingCopy[];
  media: SiteMedia[];
  partners: SitePartner[];
};

export type SiteSeedBundle = {
  settings?: Array<Partial<SiteSettings> & { code?: string }>;
  navItems?: Array<Partial<SiteNavItem> & { itemKey: string; placement: string; href: string }>;
  pages?: Array<Partial<SitePage> & { pageKey: string }>;
  products?: Array<Partial<SiteProduct> & { slug: string; name: string }>;
  industries?: Array<Partial<SiteIndustry> & { slug: string; name: string }>;
  segments?: Array<Partial<SiteSegment> & { slug: string; name: string; industrySlug: string }>;
  solutions?: Array<Partial<SiteSolution> & { slug: string; name: string }>;
  capabilities?: Array<Partial<SiteCapability> & { slug: string }>;
  resourceCategories?: Array<Partial<SiteResourceCategory> & { slug: string }>;
  resources?: Array<Partial<SiteResource> & { slug: string; categorySlug: string }>;
  planPresentations?: Array<
    Partial<SitePlanPresentation> & { code: string; productSlug: string; planCode: string }
  >;
  pricingCopy?: Array<Partial<SitePricingCopy> & { productSlug: string }>;
  media?: Array<Partial<SiteMedia> & { code: string; url: string }>;
};

export interface SiteRepositoryPort {
  getSettings(code?: string): Promise<SiteSettings | null>;
  upsertSettings(
    input: Partial<SiteSettings> & { code?: string; updatedBy?: string | null },
  ): Promise<SiteSettings>;

  listNavItems(opts?: SiteFilterOptions): Promise<SiteNavItem[]>;
  upsertNavItem(
    input: Partial<SiteNavItem> & { itemKey: string; placement: string; href: string },
  ): Promise<SiteNavItem>;
  deleteNavItem(id: string): Promise<void>;

  listPages(opts?: SiteFilterOptions): Promise<SitePage[]>;
  getPageByKey(pageKey: string): Promise<SitePage | null>;
  upsertPage(
    input: Partial<SitePage> & { pageKey: string; updatedBy?: string | null },
  ): Promise<SitePage>;

  listProducts(opts?: SiteFilterOptions): Promise<SiteProduct[]>;
  getProductBySlug(slug: string): Promise<SiteProduct | null>;
  upsertProduct(
    input: Partial<SiteProduct> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SiteProduct>;

  listIndustries(opts?: SiteFilterOptions): Promise<SiteIndustry[]>;
  getIndustryBySlug(slug: string): Promise<SiteIndustry | null>;
  upsertIndustry(
    input: Partial<SiteIndustry> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SiteIndustry>;

  listSegments(opts?: SiteFilterOptions): Promise<SiteSegment[]>;
  getSegmentBySlug(slug: string): Promise<SiteSegment | null>;
  upsertSegment(
    input: Partial<SiteSegment> & {
      slug: string;
      name: string;
      industrySlug: string;
      updatedBy?: string | null;
    },
  ): Promise<SiteSegment>;

  listSolutions(opts?: SiteFilterOptions): Promise<SiteSolution[]>;
  getSolutionBySlug(slug: string): Promise<SiteSolution | null>;
  upsertSolution(
    input: Partial<SiteSolution> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SiteSolution>;

  listCapabilities(opts?: SiteFilterOptions): Promise<SiteCapability[]>;
  getCapabilityBySlug(slug: string): Promise<SiteCapability | null>;
  upsertCapability(
    input: Partial<SiteCapability> & { slug: string; updatedBy?: string | null },
  ): Promise<SiteCapability>;

  listResourceCategories(opts?: SiteFilterOptions): Promise<SiteResourceCategory[]>;
  upsertResourceCategory(
    input: Partial<SiteResourceCategory> & { slug: string },
  ): Promise<SiteResourceCategory>;

  listResources(opts?: SiteFilterOptions): Promise<SiteResource[]>;
  getResourceBySlug(slug: string): Promise<SiteResource | null>;
  upsertResource(
    input: Partial<SiteResource> & {
      slug: string;
      categorySlug: string;
      updatedBy?: string | null;
    },
  ): Promise<SiteResource>;

  listPlanPresentations(opts?: SiteFilterOptions): Promise<SitePlanPresentation[]>;
  upsertPlanPresentation(
    input: Partial<SitePlanPresentation> & {
      code: string;
      productSlug: string;
      planCode: string;
      updatedBy?: string | null;
    },
  ): Promise<SitePlanPresentation>;

  getPricingCopy(productSlug: string): Promise<SitePricingCopy | null>;
  upsertPricingCopy(
    input: Partial<SitePricingCopy> & { productSlug: string; updatedBy?: string | null },
  ): Promise<SitePricingCopy>;

  listMedia(opts?: SiteFilterOptions): Promise<SiteMedia[]>;
  upsertMedia(
    input: Partial<SiteMedia> & { code: string; url: string; updatedBy?: string | null },
  ): Promise<SiteMedia>;
  deleteMedia(id: string): Promise<void>;

  createLead(input: {
    intent?: string;
    email: string;
    name?: string | null;
    company?: string | null;
    phone?: string | null;
    message?: string | null;
    productSlug?: string | null;
    industrySlug?: string | null;
    locale?: string;
    sourcePath?: string | null;
    consent?: Record<string, unknown>;
    payload?: Record<string, unknown>;
  }): Promise<SiteLead>;
  listLeads(opts?: { status?: string | string[] }): Promise<SiteLead[]>;
  updateLeadStatus(id: string, status: string): Promise<SiteLead>;

  upsertNewsletterSubscriber(input: {
    email: string;
    locale?: string;
    status?: string;
    consent?: Record<string, unknown>;
    sourcePath?: string | null;
    confirmedAt?: Date | null;
    unsubscribedAt?: Date | null;
    metadata?: Record<string, unknown>;
  }): Promise<SiteNewsletterSubscriber>;
  getSubscriberByEmail(email: string): Promise<SiteNewsletterSubscriber | null>;
  getSubscriberById(id: string): Promise<SiteNewsletterSubscriber | null>;
  listSubscribers(opts?: { status?: string | string[] }): Promise<SiteNewsletterSubscriber[]>;
  updateSubscriberStatus(id: string, status: string): Promise<SiteNewsletterSubscriber>;

  listCampaigns(): Promise<SiteNewsletterCampaign[]>;
  getCampaign(idOrCode: string): Promise<SiteNewsletterCampaign | null>;
  createCampaign(input: {
    code: string;
    subject: string;
    htmlBody?: string | null;
    textBody?: string | null;
    fromAddress?: string | null;
    metadata?: Record<string, unknown>;
    createdBy?: string | null;
  }): Promise<SiteNewsletterCampaign>;
  updateCampaign(
    id: string,
    input: Partial<{
      subject: string;
      htmlBody: string | null;
      textBody: string | null;
      status: string;
      fromAddress: string | null;
      sentAt: Date | null;
      sentCount: number;
      failCount: number;
      metadata: Record<string, unknown>;
    }>,
  ): Promise<SiteNewsletterCampaign>;
  insertSends(
    rows: Array<{
      campaignId: string;
      subscriberId?: string | null;
      email: string;
      status?: string;
    }>,
  ): Promise<SiteNewsletterSend[]>;
  markSendResult(
    id: string,
    input: {
      status: string;
      resendMessageId?: string | null;
      error?: string | null;
      sentAt?: Date | null;
    },
  ): Promise<SiteNewsletterSend>;
  listSends(campaignId: string): Promise<SiteNewsletterSend[]>;

  listPartners(opts?: SiteFilterOptions): Promise<SitePartner[]>;
  getPartnerBySlug(slug: string): Promise<SitePartner | null>;
  getPartnerById(id: string): Promise<SitePartner | null>;
  upsertPartner(
    input: Partial<SitePartner> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SitePartner>;
  deletePartner(id: string): Promise<void>;

  replaceSeedBundle(bundle: SiteSeedBundle): Promise<SitePublicBundle>;
  getPublicBundle(publishedOnly: boolean): Promise<SitePublicBundle>;
}
