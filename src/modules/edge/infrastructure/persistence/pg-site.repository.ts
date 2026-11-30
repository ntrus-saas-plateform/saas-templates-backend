import { Injectable } from '@nestjs/common';
import type { Pool } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type {
  SiteCapability,
  SiteFilterOptions,
  SiteIndustry,
  SiteLead,
  SiteMedia,
  SiteNavItem,
  SiteNewsletterCampaign,
  SiteNewsletterSend,
  SiteNewsletterSubscriber,
  SitePage,
  SitePartner,
  SitePlanPresentation,
  SitePricingCopy,
  SiteProduct,
  SitePublicBundle,
  SiteRepositoryPort,
  SiteResource,
  SiteResourceCategory,
  SiteSeedBundle,
  SiteSegment,
  SiteSettings,
  SiteSolution,
} from '../../domain/ports/site-repository.port.js';

function json(value: unknown): string {
  return JSON.stringify(value ?? null);
}

function asObj(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function asArr(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asStrArr(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

@Injectable()
export class PgSiteRepository implements SiteRepositoryPort {
  constructor(private readonly controlPlaneDatabase: ControlPlaneDatabaseService) {}

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  private async q<T extends Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    const result = await this.pool.query<T>(sql, params);
    return result.rows;
  }

  private pushStatusFilter(
    clauses: string[],
    params: unknown[],
    opts?: SiteFilterOptions,
    column = 'publication_status',
  ): void {
    if (opts?.publicationStatus == null) return;
    if (Array.isArray(opts.publicationStatus)) {
      params.push(opts.publicationStatus);
      clauses.push(`${column} = ANY($${params.length})`);
    } else {
      params.push(opts.publicationStatus);
      clauses.push(`${column} = $${params.length}`);
    }
  }

  private mapSettings(r: Record<string, unknown>): SiteSettings {
    return {
      id: String(r.id),
      code: String(r.code),
      locales: asStrArr(r.locales),
      contact: asObj(r.contact),
      socialLinks: asArr(r.social_links),
      customerAccessLinks: asArr(r.customer_access_links),
      organizationJsonLd: asObj(r.organization_json_ld),
      metadata: asObj(r.metadata),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapNav(r: Record<string, unknown>): SiteNavItem {
    return {
      id: String(r.id),
      placement: String(r.placement),
      columnKey: (r.column_key as string | null) ?? null,
      itemKey: String(r.item_key),
      href: String(r.href),
      mega: (r.mega as string | null) ?? null,
      labels: asObj(r.labels),
      sortOrder: Number(r.sort_order),
      publicationStatus: String(r.publication_status),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  private mapPage(r: Record<string, unknown>): SitePage {
    return {
      id: String(r.id),
      pageKey: String(r.page_key),
      title: asObj(r.title),
      body: asObj(r.body),
      seo: asObj(r.seo),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapProduct(r: Record<string, unknown>): SiteProduct {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      edgeProductId: (r.edge_product_id as string | null) ?? null,
      maturity: String(r.maturity),
      maturityEvidence: String(r.maturity_evidence),
      maturityEvidenceSource: (r.maturity_evidence_source as string | null) ?? null,
      industries: asArr(r.industries),
      segments: asArr(r.segments),
      sortOrder: Number(r.sort_order),
      hasPricing: Boolean(r.has_pricing),
      copy: asObj(r.copy),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapIndustry(r: Record<string, unknown>): SiteIndustry {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      maturity: String(r.maturity),
      sortOrder: Number(r.sort_order),
      copy: asObj(r.copy),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapSegment(r: Record<string, unknown>): SiteSegment {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      industrySlug: String(r.industry_slug),
      sortOrder: Number(r.sort_order),
      copy: asObj(r.copy),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapSolution(r: Record<string, unknown>): SiteSolution {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      industries: asArr(r.industries),
      products: asArr(r.products),
      sortOrder: Number(r.sort_order),
      copy: asObj(r.copy),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapCapability(r: Record<string, unknown>): SiteCapability {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: asObj(r.name),
      description: asObj(r.description),
      evidence: String(r.evidence),
      evidenceSource: (r.evidence_source as string | null) ?? null,
      products: asArr(r.products),
      maturity: (r.maturity as string | null) ?? null,
      platformLevel: Boolean(r.platform_level),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapResourceCategory(r: Record<string, unknown>): SiteResourceCategory {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: asObj(r.name),
      description: asObj(r.description),
      sortOrder: Number(r.sort_order),
      publicationStatus: String(r.publication_status),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  private mapResource(r: Record<string, unknown>): SiteResource {
    return {
      id: String(r.id),
      slug: String(r.slug),
      categorySlug: String(r.category_slug),
      title: asObj(r.title),
      summary: asObj(r.summary),
      body: asObj(r.body),
      seo: asObj(r.seo),
      products: asArr(r.products),
      industries: asArr(r.industries),
      publishedAt: r.published_at ? new Date(String(r.published_at)) : null,
      sortOrder: Number(r.sort_order),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapPlanPresentation(r: Record<string, unknown>): SitePlanPresentation {
    return {
      id: String(r.id),
      productSlug: String(r.product_slug),
      code: String(r.code),
      planCode: String(r.plan_code),
      commercialPlanId: (r.commercial_plan_id as string | null) ?? null,
      p10PresentationId: (r.p10_presentation_id as string | null) ?? null,
      title: asObj(r.title),
      summary: asObj(r.summary),
      priceDisplayMode: String(r.price_display_mode),
      priceDisplayRef: (r.price_display_ref as string | null) ?? null,
      currencyHint: (r.currency_hint as string | null) ?? null,
      featuresDisplay: asArr(r.features_display),
      ctaLabel: asObj(r.cta_label),
      planTier: String(r.plan_tier),
      sortOrder: Number(r.sort_order),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapPricingCopy(r: Record<string, unknown>): SitePricingCopy {
    return {
      id: String(r.id),
      productSlug: String(r.product_slug),
      copy: asObj(r.copy),
      pricePublication: String(r.price_publication),
      publicationStatus: String(r.publication_status),
      version: Number(r.version),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapMedia(r: Record<string, unknown>): SiteMedia {
    return {
      id: String(r.id),
      code: String(r.code),
      url: String(r.url),
      storageKey: (r.storage_key as string | null) ?? null,
      mimeType: (r.mime_type as string | null) ?? null,
      alt: asObj(r.alt),
      productSlug: (r.product_slug as string | null) ?? null,
      slot: (r.slot as string | null) ?? null,
      verified: Boolean(r.verified),
      rights: asObj(r.rights),
      publicationStatus: String(r.publication_status),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  private mapLead(r: Record<string, unknown>): SiteLead {
    return {
      id: String(r.id),
      intent: String(r.intent),
      email: String(r.email),
      name: (r.name as string | null) ?? null,
      company: (r.company as string | null) ?? null,
      phone: (r.phone as string | null) ?? null,
      message: (r.message as string | null) ?? null,
      productSlug: (r.product_slug as string | null) ?? null,
      industrySlug: (r.industry_slug as string | null) ?? null,
      locale: String(r.locale),
      sourcePath: (r.source_path as string | null) ?? null,
      consent: asObj(r.consent),
      payload: asObj(r.payload),
      status: String(r.status),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  async getSettings(code = 'default'): Promise<SiteSettings | null> {
    const rows = await this.q(`SELECT * FROM edge_site_settings WHERE code = $1`, [code]);
    return rows[0] ? this.mapSettings(rows[0]) : null;
  }

  async upsertSettings(
    input: Partial<SiteSettings> & { code?: string; updatedBy?: string | null },
  ): Promise<SiteSettings> {
    const code = input.code ?? 'default';
    const rows = await this.q(
      `INSERT INTO edge_site_settings (
         code, locales, contact, social_links, customer_access_links,
         organization_json_ld, metadata, publication_status, updated_by
       ) VALUES ($1,$2::jsonb,$3::jsonb,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8,$9)
       ON CONFLICT (code) DO UPDATE SET
         locales = EXCLUDED.locales,
         contact = EXCLUDED.contact,
         social_links = EXCLUDED.social_links,
         customer_access_links = EXCLUDED.customer_access_links,
         organization_json_ld = EXCLUDED.organization_json_ld,
         metadata = EXCLUDED.metadata,
         publication_status = EXCLUDED.publication_status,
         version = edge_site_settings.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        code,
        json(input.locales ?? ['en', 'fr', 'sw']),
        json(input.contact ?? {}),
        json(input.socialLinks ?? []),
        json(input.customerAccessLinks ?? []),
        json(input.organizationJsonLd ?? {}),
        json(input.metadata ?? {}),
        input.publicationStatus ?? 'draft',
        input.updatedBy ?? null,
      ],
    );
    return this.mapSettings(rows[0]);
  }

  async listNavItems(opts?: SiteFilterOptions): Promise<SiteNavItem[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_nav_items ${where} ORDER BY placement, sort_order, item_key`,
      params,
    );
    return rows.map((r) => this.mapNav(r));
  }

  async upsertNavItem(
    input: Partial<SiteNavItem> & { itemKey: string; placement: string; href: string },
  ): Promise<SiteNavItem> {
    if (input.id) {
      const rows = await this.q(
        `INSERT INTO edge_site_nav_items (
           id, placement, column_key, item_key, href, mega, labels, sort_order,
           publication_status, metadata
         ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           placement = EXCLUDED.placement,
           column_key = EXCLUDED.column_key,
           item_key = EXCLUDED.item_key,
           href = EXCLUDED.href,
           mega = EXCLUDED.mega,
           labels = EXCLUDED.labels,
           sort_order = EXCLUDED.sort_order,
           publication_status = EXCLUDED.publication_status,
           metadata = EXCLUDED.metadata,
           updated_at = NOW()
         RETURNING *`,
        [
          input.id,
          input.placement,
          input.columnKey ?? null,
          input.itemKey,
          input.href,
          input.mega ?? null,
          json(input.labels ?? {}),
          input.sortOrder ?? 0,
          input.publicationStatus ?? 'published',
          json(input.metadata ?? {}),
        ],
      );
      return this.mapNav(rows[0]);
    }
    const rows = await this.q(
      `INSERT INTO edge_site_nav_items (
         placement, column_key, item_key, href, mega, labels, sort_order,
         publication_status, metadata
       ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9::jsonb)
       RETURNING *`,
      [
        input.placement,
        input.columnKey ?? null,
        input.itemKey,
        input.href,
        input.mega ?? null,
        json(input.labels ?? {}),
        input.sortOrder ?? 0,
        input.publicationStatus ?? 'published',
        json(input.metadata ?? {}),
      ],
    );
    return this.mapNav(rows[0]);
  }

  async deleteNavItem(id: string): Promise<void> {
    const result = await this.pool.query(`DELETE FROM edge_site_nav_items WHERE id = $1`, [id]);
    if (result.rowCount === 0) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Nav item not found');
    }
  }

  async listPages(opts?: SiteFilterOptions): Promise<SitePage[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_pages ${where} ORDER BY page_key`,
      params,
    );
    return rows.map((r) => this.mapPage(r));
  }

  async getPageByKey(pageKey: string): Promise<SitePage | null> {
    const rows = await this.q(`SELECT * FROM edge_site_pages WHERE page_key = $1`, [pageKey]);
    return rows[0] ? this.mapPage(rows[0]) : null;
  }

  async upsertPage(
    input: Partial<SitePage> & { pageKey: string; updatedBy?: string | null },
  ): Promise<SitePage> {
    const rows = await this.q(
      `INSERT INTO edge_site_pages (
         page_key, title, body, seo, publication_status, metadata, updated_by
       ) VALUES ($1,$2::jsonb,$3::jsonb,$4::jsonb,$5,$6::jsonb,$7)
       ON CONFLICT (page_key) DO UPDATE SET
         title = EXCLUDED.title,
         body = EXCLUDED.body,
         seo = EXCLUDED.seo,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_pages.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.pageKey,
        json(input.title ?? {}),
        json(input.body ?? {}),
        json(input.seo ?? {}),
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapPage(rows[0]);
  }

  async listProducts(opts?: SiteFilterOptions): Promise<SiteProduct[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    if (opts?.productSlug) {
      params.push(opts.productSlug);
      clauses.push(`slug = $${params.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_products ${where} ORDER BY sort_order, slug`,
      params,
    );
    return rows.map((r) => this.mapProduct(r));
  }

  async getProductBySlug(slug: string): Promise<SiteProduct | null> {
    const rows = await this.q(`SELECT * FROM edge_site_products WHERE slug = $1`, [slug]);
    return rows[0] ? this.mapProduct(rows[0]) : null;
  }

  async upsertProduct(
    input: Partial<SiteProduct> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SiteProduct> {
    const rows = await this.q(
      `INSERT INTO edge_site_products (
         slug, name, edge_product_id, maturity, maturity_evidence, maturity_evidence_source,
         industries, segments, sort_order, has_pricing, copy, publication_status, metadata, updated_by
       ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11::jsonb,$12,$13::jsonb,$14)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         edge_product_id = EXCLUDED.edge_product_id,
         maturity = EXCLUDED.maturity,
         maturity_evidence = EXCLUDED.maturity_evidence,
         maturity_evidence_source = EXCLUDED.maturity_evidence_source,
         industries = EXCLUDED.industries,
         segments = EXCLUDED.segments,
         sort_order = EXCLUDED.sort_order,
         has_pricing = EXCLUDED.has_pricing,
         copy = EXCLUDED.copy,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_products.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        input.name,
        input.edgeProductId ?? null,
        input.maturity ?? 'in_development',
        input.maturityEvidence ?? 'UNVERIFIED',
        input.maturityEvidenceSource ?? null,
        json(input.industries ?? []),
        json(input.segments ?? []),
        input.sortOrder ?? 0,
        input.hasPricing ?? false,
        json(input.copy ?? {}),
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapProduct(rows[0]);
  }

  async listIndustries(opts?: SiteFilterOptions): Promise<SiteIndustry[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_industries ${where} ORDER BY sort_order, slug`,
      params,
    );
    return rows.map((r) => this.mapIndustry(r));
  }

  async getIndustryBySlug(slug: string): Promise<SiteIndustry | null> {
    const rows = await this.q(`SELECT * FROM edge_site_industries WHERE slug = $1`, [slug]);
    return rows[0] ? this.mapIndustry(rows[0]) : null;
  }

  async upsertIndustry(
    input: Partial<SiteIndustry> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SiteIndustry> {
    const rows = await this.q(
      `INSERT INTO edge_site_industries (
         slug, name, maturity, sort_order, copy, publication_status, metadata, updated_by
       ) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7::jsonb,$8)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         maturity = EXCLUDED.maturity,
         sort_order = EXCLUDED.sort_order,
         copy = EXCLUDED.copy,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_industries.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        input.name,
        input.maturity ?? 'in_development',
        input.sortOrder ?? 0,
        json(input.copy ?? {}),
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapIndustry(rows[0]);
  }

  async listSegments(opts?: SiteFilterOptions): Promise<SiteSegment[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_segments ${where} ORDER BY sort_order, slug`,
      params,
    );
    return rows.map((r) => this.mapSegment(r));
  }

  async getSegmentBySlug(slug: string): Promise<SiteSegment | null> {
    const rows = await this.q(`SELECT * FROM edge_site_segments WHERE slug = $1`, [slug]);
    return rows[0] ? this.mapSegment(rows[0]) : null;
  }

  async upsertSegment(
    input: Partial<SiteSegment> & {
      slug: string;
      name: string;
      industrySlug: string;
      updatedBy?: string | null;
    },
  ): Promise<SiteSegment> {
    const rows = await this.q(
      `INSERT INTO edge_site_segments (
         slug, name, industry_slug, sort_order, copy, publication_status, metadata, updated_by
       ) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7::jsonb,$8)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         industry_slug = EXCLUDED.industry_slug,
         sort_order = EXCLUDED.sort_order,
         copy = EXCLUDED.copy,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_segments.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        input.name,
        input.industrySlug,
        input.sortOrder ?? 0,
        json(input.copy ?? {}),
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapSegment(rows[0]);
  }

  async listSolutions(opts?: SiteFilterOptions): Promise<SiteSolution[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_solutions ${where} ORDER BY sort_order, slug`,
      params,
    );
    return rows.map((r) => this.mapSolution(r));
  }

  async getSolutionBySlug(slug: string): Promise<SiteSolution | null> {
    const rows = await this.q(`SELECT * FROM edge_site_solutions WHERE slug = $1`, [slug]);
    return rows[0] ? this.mapSolution(rows[0]) : null;
  }

  async upsertSolution(
    input: Partial<SiteSolution> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SiteSolution> {
    const rows = await this.q(
      `INSERT INTO edge_site_solutions (
         slug, name, industries, products, sort_order, copy, publication_status, metadata, updated_by
       ) VALUES ($1,$2,$3::jsonb,$4::jsonb,$5,$6::jsonb,$7,$8::jsonb,$9)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         industries = EXCLUDED.industries,
         products = EXCLUDED.products,
         sort_order = EXCLUDED.sort_order,
         copy = EXCLUDED.copy,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_solutions.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        input.name,
        json(input.industries ?? []),
        json(input.products ?? []),
        input.sortOrder ?? 0,
        json(input.copy ?? {}),
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapSolution(rows[0]);
  }

  async listCapabilities(opts?: SiteFilterOptions): Promise<SiteCapability[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    if (opts?.productSlug) {
      params.push(json([opts.productSlug]));
      clauses.push(`products @> $${params.length}::jsonb`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_capabilities ${where} ORDER BY slug`,
      params,
    );
    return rows.map((r) => this.mapCapability(r));
  }

  async getCapabilityBySlug(slug: string): Promise<SiteCapability | null> {
    const rows = await this.q(`SELECT * FROM edge_site_capabilities WHERE slug = $1`, [slug]);
    return rows[0] ? this.mapCapability(rows[0]) : null;
  }

  async upsertCapability(
    input: Partial<SiteCapability> & { slug: string; updatedBy?: string | null },
  ): Promise<SiteCapability> {
    const rows = await this.q(
      `INSERT INTO edge_site_capabilities (
         slug, name, description, evidence, evidence_source, products, maturity,
         platform_level, publication_status, metadata, updated_by
       ) VALUES ($1,$2::jsonb,$3::jsonb,$4,$5,$6::jsonb,$7,$8,$9,$10::jsonb,$11)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         evidence = EXCLUDED.evidence,
         evidence_source = EXCLUDED.evidence_source,
         products = EXCLUDED.products,
         maturity = EXCLUDED.maturity,
         platform_level = EXCLUDED.platform_level,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_capabilities.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        json(input.name ?? {}),
        json(input.description ?? {}),
        input.evidence ?? 'UNVERIFIED',
        input.evidenceSource ?? null,
        json(input.products ?? []),
        input.maturity ?? null,
        input.platformLevel ?? false,
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapCapability(rows[0]);
  }

  async listResourceCategories(opts?: SiteFilterOptions): Promise<SiteResourceCategory[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_resource_categories ${where} ORDER BY sort_order, slug`,
      params,
    );
    return rows.map((r) => this.mapResourceCategory(r));
  }

  async upsertResourceCategory(
    input: Partial<SiteResourceCategory> & { slug: string },
  ): Promise<SiteResourceCategory> {
    const rows = await this.q(
      `INSERT INTO edge_site_resource_categories (
         slug, name, description, sort_order, publication_status, metadata
       ) VALUES ($1,$2::jsonb,$3::jsonb,$4,$5,$6::jsonb)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         sort_order = EXCLUDED.sort_order,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        json(input.name ?? {}),
        json(input.description ?? {}),
        input.sortOrder ?? 0,
        input.publicationStatus ?? 'published',
        json(input.metadata ?? {}),
      ],
    );
    return this.mapResourceCategory(rows[0]);
  }

  async listResources(opts?: SiteFilterOptions): Promise<SiteResource[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    if (opts?.productSlug) {
      params.push(json([opts.productSlug]));
      clauses.push(`products @> $${params.length}::jsonb`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_resources ${where} ORDER BY sort_order, slug`,
      params,
    );
    return rows.map((r) => this.mapResource(r));
  }

  async getResourceBySlug(slug: string): Promise<SiteResource | null> {
    const rows = await this.q(`SELECT * FROM edge_site_resources WHERE slug = $1`, [slug]);
    return rows[0] ? this.mapResource(rows[0]) : null;
  }

  async upsertResource(
    input: Partial<SiteResource> & {
      slug: string;
      categorySlug: string;
      updatedBy?: string | null;
    },
  ): Promise<SiteResource> {
    const rows = await this.q(
      `INSERT INTO edge_site_resources (
         slug, category_slug, title, summary, body, seo, products, industries,
         published_at, sort_order, publication_status, metadata, updated_by
       ) VALUES ($1,$2,$3::jsonb,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9,$10,$11,$12::jsonb,$13)
       ON CONFLICT (slug) DO UPDATE SET
         category_slug = EXCLUDED.category_slug,
         title = EXCLUDED.title,
         summary = EXCLUDED.summary,
         body = EXCLUDED.body,
         seo = EXCLUDED.seo,
         products = EXCLUDED.products,
         industries = EXCLUDED.industries,
         published_at = EXCLUDED.published_at,
         sort_order = EXCLUDED.sort_order,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_resources.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        input.categorySlug,
        json(input.title ?? {}),
        json(input.summary ?? {}),
        json(input.body ?? {}),
        json(input.seo ?? {}),
        json(input.products ?? []),
        json(input.industries ?? []),
        input.publishedAt ?? null,
        input.sortOrder ?? 0,
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapResource(rows[0]);
  }

  async listPlanPresentations(opts?: SiteFilterOptions): Promise<SitePlanPresentation[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    if (opts?.productSlug) {
      params.push(opts.productSlug);
      clauses.push(`product_slug = $${params.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_plan_presentations ${where} ORDER BY sort_order, code`,
      params,
    );
    return rows.map((r) => this.mapPlanPresentation(r));
  }

  async upsertPlanPresentation(
    input: Partial<SitePlanPresentation> & {
      code: string;
      productSlug: string;
      planCode: string;
      updatedBy?: string | null;
    },
  ): Promise<SitePlanPresentation> {
    const rows = await this.q(
      `INSERT INTO edge_site_plan_presentations (
         product_slug, code, plan_code, commercial_plan_id, p10_presentation_id,
         title, summary, price_display_mode, price_display_ref, currency_hint,
         features_display, cta_label, plan_tier, sort_order, publication_status, metadata, updated_by
       ) VALUES (
         $1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15,$16::jsonb,$17
       )
       ON CONFLICT (code) DO UPDATE SET
         product_slug = EXCLUDED.product_slug,
         plan_code = EXCLUDED.plan_code,
         commercial_plan_id = EXCLUDED.commercial_plan_id,
         p10_presentation_id = EXCLUDED.p10_presentation_id,
         title = EXCLUDED.title,
         summary = EXCLUDED.summary,
         price_display_mode = EXCLUDED.price_display_mode,
         price_display_ref = EXCLUDED.price_display_ref,
         currency_hint = EXCLUDED.currency_hint,
         features_display = EXCLUDED.features_display,
         cta_label = EXCLUDED.cta_label,
         plan_tier = EXCLUDED.plan_tier,
         sort_order = EXCLUDED.sort_order,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_plan_presentations.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.productSlug,
        input.code,
        input.planCode,
        input.commercialPlanId ?? null,
        input.p10PresentationId ?? null,
        json(input.title ?? {}),
        json(input.summary ?? {}),
        input.priceDisplayMode ?? 'QUOTE_REQUIRED',
        input.priceDisplayRef ?? null,
        input.currencyHint ?? null,
        json(input.featuresDisplay ?? []),
        json(input.ctaLabel ?? {}),
        input.planTier ?? 'lite',
        input.sortOrder ?? 0,
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapPlanPresentation(rows[0]);
  }

  async getPricingCopy(productSlug: string): Promise<SitePricingCopy | null> {
    const rows = await this.q(`SELECT * FROM edge_site_pricing_copy WHERE product_slug = $1`, [
      productSlug,
    ]);
    return rows[0] ? this.mapPricingCopy(rows[0]) : null;
  }

  async upsertPricingCopy(
    input: Partial<SitePricingCopy> & { productSlug: string; updatedBy?: string | null },
  ): Promise<SitePricingCopy> {
    const rows = await this.q(
      `INSERT INTO edge_site_pricing_copy (
         product_slug, copy, price_publication, publication_status, metadata, updated_by
       ) VALUES ($1,$2::jsonb,$3,$4,$5::jsonb,$6)
       ON CONFLICT (product_slug) DO UPDATE SET
         copy = EXCLUDED.copy,
         price_publication = EXCLUDED.price_publication,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         version = edge_site_pricing_copy.version + 1,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.productSlug,
        json(input.copy ?? {}),
        input.pricePublication ?? 'unpublished',
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapPricingCopy(rows[0]);
  }

  async listMedia(opts?: SiteFilterOptions): Promise<SiteMedia[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    if (opts?.productSlug) {
      params.push(opts.productSlug);
      clauses.push(`product_slug = $${params.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_media ${where} ORDER BY code`,
      params,
    );
    return rows.map((r) => this.mapMedia(r));
  }

  async upsertMedia(
    input: Partial<SiteMedia> & { code: string; url: string; updatedBy?: string | null },
  ): Promise<SiteMedia> {
    const rows = await this.q(
      `INSERT INTO edge_site_media (
         code, url, storage_key, mime_type, alt, product_slug, slot, verified, rights,
         publication_status, metadata, updated_by
       ) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9::jsonb,$10,$11::jsonb,$12)
       ON CONFLICT (code) DO UPDATE SET
         url = EXCLUDED.url,
         storage_key = COALESCE(EXCLUDED.storage_key, edge_site_media.storage_key),
         mime_type = EXCLUDED.mime_type,
         alt = EXCLUDED.alt,
         product_slug = EXCLUDED.product_slug,
         slot = EXCLUDED.slot,
         verified = EXCLUDED.verified,
         rights = EXCLUDED.rights,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [
        input.code,
        input.url,
        input.storageKey ?? null,
        input.mimeType ?? null,
        json(input.alt ?? {}),
        input.productSlug ?? null,
        input.slot ?? null,
        input.verified ?? false,
        json(input.rights ?? {}),
        input.publicationStatus ?? 'published',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapMedia(rows[0]);
  }

  async deleteMedia(id: string): Promise<void> {
    const result = await this.pool.query(`DELETE FROM edge_site_media WHERE id = $1`, [id]);
    if (result.rowCount === 0) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Media not found');
    }
  }

  async createLead(input: {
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
  }): Promise<SiteLead> {
    const rows = await this.q(
      `INSERT INTO edge_site_leads (
         intent, email, name, company, phone, message, product_slug, industry_slug,
         locale, source_path, consent, payload
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb)
       RETURNING *`,
      [
        input.intent ?? 'general',
        input.email,
        input.name ?? null,
        input.company ?? null,
        input.phone ?? null,
        input.message ?? null,
        input.productSlug ?? null,
        input.industrySlug ?? null,
        input.locale ?? 'en',
        input.sourcePath ?? null,
        json(input.consent ?? {}),
        json(input.payload ?? {}),
      ],
    );
    return this.mapLead(rows[0]);
  }

  async listLeads(opts?: { status?: string | string[] }): Promise<SiteLead[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (opts?.status != null) {
      if (Array.isArray(opts.status)) {
        params.push(opts.status);
        clauses.push(`status = ANY($${params.length})`);
      } else {
        params.push(opts.status);
        clauses.push(`status = $${params.length}`);
      }
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_leads ${where} ORDER BY created_at DESC`,
      params,
    );
    return rows.map((r) => this.mapLead(r));
  }

  async updateLeadStatus(id: string, status: string): Promise<SiteLead> {
    const rows = await this.q(
      `UPDATE edge_site_leads SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, status],
    );
    if (!rows[0]) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Lead not found');
    return this.mapLead(rows[0]);
  }

  async replaceSeedBundle(bundle: SiteSeedBundle): Promise<SitePublicBundle> {
    for (const item of bundle.settings ?? []) {
      await this.upsertSettings(item);
    }
    for (const item of bundle.navItems ?? []) {
      await this.upsertNavItem(item);
    }
    for (const item of bundle.pages ?? []) {
      await this.upsertPage(item);
    }
    for (const item of bundle.products ?? []) {
      await this.upsertProduct(item);
    }
    for (const item of bundle.industries ?? []) {
      await this.upsertIndustry(item);
    }
    for (const item of bundle.segments ?? []) {
      await this.upsertSegment(item);
    }
    for (const item of bundle.solutions ?? []) {
      await this.upsertSolution(item);
    }
    for (const item of bundle.capabilities ?? []) {
      await this.upsertCapability(item);
    }
    for (const item of bundle.resourceCategories ?? []) {
      await this.upsertResourceCategory(item);
    }
    for (const item of bundle.resources ?? []) {
      await this.upsertResource(item);
    }
    for (const item of bundle.planPresentations ?? []) {
      await this.upsertPlanPresentation(item);
    }
    for (const item of bundle.pricingCopy ?? []) {
      await this.upsertPricingCopy(item);
    }
    for (const item of bundle.media ?? []) {
      await this.upsertMedia(item);
    }
    return this.getPublicBundle(false);
  }

  private mapSubscriber(r: Record<string, unknown>): SiteNewsletterSubscriber {
    return {
      id: String(r.id),
      email: String(r.email),
      locale: String(r.locale),
      status: String(r.status),
      consent: asObj(r.consent),
      sourcePath: (r.source_path as string | null) ?? null,
      confirmedAt: r.confirmed_at ? new Date(String(r.confirmed_at)) : null,
      unsubscribedAt: r.unsubscribed_at ? new Date(String(r.unsubscribed_at)) : null,
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  private mapCampaign(r: Record<string, unknown>): SiteNewsletterCampaign {
    return {
      id: String(r.id),
      code: String(r.code),
      subject: String(r.subject),
      htmlBody: (r.html_body as string | null) ?? null,
      textBody: (r.text_body as string | null) ?? null,
      status: String(r.status),
      fromAddress: (r.from_address as string | null) ?? null,
      sentAt: r.sent_at ? new Date(String(r.sent_at)) : null,
      sentCount: Number(r.sent_count ?? 0),
      failCount: Number(r.fail_count ?? 0),
      metadata: asObj(r.metadata),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      createdBy: (r.created_by as string | null) ?? null,
    };
  }

  private mapSend(r: Record<string, unknown>): SiteNewsletterSend {
    return {
      id: String(r.id),
      campaignId: String(r.campaign_id),
      subscriberId: (r.subscriber_id as string | null) ?? null,
      email: String(r.email),
      status: String(r.status),
      resendMessageId: (r.resend_message_id as string | null) ?? null,
      error: (r.error as string | null) ?? null,
      sentAt: r.sent_at ? new Date(String(r.sent_at)) : null,
      createdAt: new Date(String(r.created_at)),
    };
  }

  private mapPartner(r: Record<string, unknown>): SitePartner {
    return {
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      summary: asObj(r.summary),
      websiteUrl: (r.website_url as string | null) ?? null,
      logoUrl: (r.logo_url as string | null) ?? null,
      logoStorageKey: (r.logo_storage_key as string | null) ?? null,
      partnerType: String(r.partner_type),
      sortOrder: Number(r.sort_order ?? 0),
      publicationStatus: String(r.publication_status),
      metadata: asObj(r.metadata),
      version: Number(r.version ?? 1),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      updatedBy: (r.updated_by as string | null) ?? null,
    };
  }

  async upsertNewsletterSubscriber(input: {
    email: string;
    locale?: string;
    status?: string;
    consent?: Record<string, unknown>;
    sourcePath?: string | null;
    confirmedAt?: Date | null;
    unsubscribedAt?: Date | null;
    metadata?: Record<string, unknown>;
  }): Promise<SiteNewsletterSubscriber> {
    const email = input.email.trim().toLowerCase();
    const rows = await this.q(
      `INSERT INTO edge_site_newsletter_subscribers (
         email, locale, status, consent, source_path, confirmed_at, unsubscribed_at, metadata
       ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8::jsonb)
       ON CONFLICT (email) DO UPDATE SET
         locale = COALESCE(EXCLUDED.locale, edge_site_newsletter_subscribers.locale),
         status = EXCLUDED.status,
         consent = CASE
           WHEN EXCLUDED.consent = '{}'::jsonb THEN edge_site_newsletter_subscribers.consent
           ELSE EXCLUDED.consent
         END,
         source_path = COALESCE(EXCLUDED.source_path, edge_site_newsletter_subscribers.source_path),
         confirmed_at = COALESCE(EXCLUDED.confirmed_at, edge_site_newsletter_subscribers.confirmed_at),
         unsubscribed_at = EXCLUDED.unsubscribed_at,
         metadata = CASE
           WHEN EXCLUDED.metadata = '{}'::jsonb THEN edge_site_newsletter_subscribers.metadata
           ELSE EXCLUDED.metadata
         END,
         updated_at = NOW()
       RETURNING *`,
      [
        email,
        input.locale ?? 'en',
        input.status ?? 'active',
        json(input.consent ?? {}),
        input.sourcePath ?? null,
        input.confirmedAt ?? null,
        input.unsubscribedAt ?? null,
        json(input.metadata ?? {}),
      ],
    );
    return this.mapSubscriber(rows[0]);
  }

  async getSubscriberByEmail(email: string): Promise<SiteNewsletterSubscriber | null> {
    const rows = await this.q(
      `SELECT * FROM edge_site_newsletter_subscribers WHERE email = $1`,
      [email.trim().toLowerCase()],
    );
    return rows[0] ? this.mapSubscriber(rows[0]) : null;
  }

  async getSubscriberById(id: string): Promise<SiteNewsletterSubscriber | null> {
    const rows = await this.q(
      `SELECT * FROM edge_site_newsletter_subscribers WHERE id = $1`,
      [id],
    );
    return rows[0] ? this.mapSubscriber(rows[0]) : null;
  }

  async listSubscribers(opts?: { status?: string | string[] }): Promise<SiteNewsletterSubscriber[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (opts?.status != null) {
      if (Array.isArray(opts.status)) {
        params.push(opts.status);
        clauses.push(`status = ANY($${params.length})`);
      } else {
        params.push(opts.status);
        clauses.push(`status = $${params.length}`);
      }
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_newsletter_subscribers ${where} ORDER BY created_at DESC`,
      params,
    );
    return rows.map((r) => this.mapSubscriber(r));
  }

  async updateSubscriberStatus(id: string, status: string): Promise<SiteNewsletterSubscriber> {
    const rows = await this.q(
      `UPDATE edge_site_newsletter_subscribers
       SET status = $2,
           unsubscribed_at = CASE WHEN $2 = 'unsubscribed' THEN COALESCE(unsubscribed_at, NOW()) ELSE unsubscribed_at END,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, status],
    );
    if (!rows[0]) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Newsletter subscriber not found');
    return this.mapSubscriber(rows[0]);
  }

  async listCampaigns(): Promise<SiteNewsletterCampaign[]> {
    const rows = await this.q(
      `SELECT * FROM edge_site_newsletter_campaigns ORDER BY created_at DESC`,
    );
    return rows.map((r) => this.mapCampaign(r));
  }

  async getCampaign(idOrCode: string): Promise<SiteNewsletterCampaign | null> {
    const rows = await this.q(
      `SELECT * FROM edge_site_newsletter_campaigns WHERE id::text = $1 OR code = $1 LIMIT 1`,
      [idOrCode],
    );
    return rows[0] ? this.mapCampaign(rows[0]) : null;
  }

  async createCampaign(input: {
    code: string;
    subject: string;
    htmlBody?: string | null;
    textBody?: string | null;
    fromAddress?: string | null;
    metadata?: Record<string, unknown>;
    createdBy?: string | null;
  }): Promise<SiteNewsletterCampaign> {
    const rows = await this.q(
      `INSERT INTO edge_site_newsletter_campaigns (
         code, subject, html_body, text_body, from_address, metadata, created_by
       ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)
       RETURNING *`,
      [
        input.code,
        input.subject,
        input.htmlBody ?? null,
        input.textBody ?? null,
        input.fromAddress ?? null,
        json(input.metadata ?? {}),
        input.createdBy ?? null,
      ],
    );
    return this.mapCampaign(rows[0]);
  }

  async updateCampaign(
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
  ): Promise<SiteNewsletterCampaign> {
    const current = await this.getCampaign(id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Newsletter campaign not found');
    const rows = await this.q(
      `UPDATE edge_site_newsletter_campaigns SET
         subject = $2,
         html_body = $3,
         text_body = $4,
         status = $5,
         from_address = $6,
         sent_at = $7,
         sent_count = $8,
         fail_count = $9,
         metadata = $10::jsonb,
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        current.id,
        input.subject ?? current.subject,
        input.htmlBody !== undefined ? input.htmlBody : current.htmlBody,
        input.textBody !== undefined ? input.textBody : current.textBody,
        input.status ?? current.status,
        input.fromAddress !== undefined ? input.fromAddress : current.fromAddress,
        input.sentAt !== undefined ? input.sentAt : current.sentAt,
        input.sentCount ?? current.sentCount,
        input.failCount ?? current.failCount,
        json(input.metadata ?? current.metadata),
      ],
    );
    return this.mapCampaign(rows[0]);
  }

  async insertSends(
    rowsInput: Array<{
      campaignId: string;
      subscriberId?: string | null;
      email: string;
      status?: string;
    }>,
  ): Promise<SiteNewsletterSend[]> {
    const out: SiteNewsletterSend[] = [];
    for (const row of rowsInput) {
      const rows = await this.q(
        `INSERT INTO edge_site_newsletter_sends (
           campaign_id, subscriber_id, email, status
         ) VALUES ($1,$2,$3,$4)
         RETURNING *`,
        [row.campaignId, row.subscriberId ?? null, row.email, row.status ?? 'queued'],
      );
      out.push(this.mapSend(rows[0]));
    }
    return out;
  }

  async markSendResult(
    id: string,
    input: {
      status: string;
      resendMessageId?: string | null;
      error?: string | null;
      sentAt?: Date | null;
    },
  ): Promise<SiteNewsletterSend> {
    const rows = await this.q(
      `UPDATE edge_site_newsletter_sends SET
         status = $2,
         resend_message_id = $3,
         error = $4,
         sent_at = $5
       WHERE id = $1
       RETURNING *`,
      [
        id,
        input.status,
        input.resendMessageId ?? null,
        input.error ?? null,
        input.sentAt ?? (input.status === 'sent' ? new Date() : null),
      ],
    );
    if (!rows[0]) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Newsletter send not found');
    return this.mapSend(rows[0]);
  }

  async listSends(campaignId: string): Promise<SiteNewsletterSend[]> {
    const rows = await this.q(
      `SELECT * FROM edge_site_newsletter_sends WHERE campaign_id = $1 ORDER BY created_at DESC`,
      [campaignId],
    );
    return rows.map((r) => this.mapSend(r));
  }

  async listPartners(opts?: SiteFilterOptions): Promise<SitePartner[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];
    this.pushStatusFilter(clauses, params, opts);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.q(
      `SELECT * FROM edge_site_partners ${where} ORDER BY sort_order, name`,
      params,
    );
    return rows.map((r) => this.mapPartner(r));
  }

  async getPartnerBySlug(slug: string): Promise<SitePartner | null> {
    const rows = await this.q(`SELECT * FROM edge_site_partners WHERE slug = $1`, [slug]);
    return rows[0] ? this.mapPartner(rows[0]) : null;
  }

  async getPartnerById(id: string): Promise<SitePartner | null> {
    const rows = await this.q(`SELECT * FROM edge_site_partners WHERE id = $1`, [id]);
    return rows[0] ? this.mapPartner(rows[0]) : null;
  }

  async upsertPartner(
    input: Partial<SitePartner> & { slug: string; name: string; updatedBy?: string | null },
  ): Promise<SitePartner> {
    const rows = await this.q(
      `INSERT INTO edge_site_partners (
         slug, name, summary, website_url, logo_url, logo_storage_key, partner_type,
         sort_order, publication_status, metadata, updated_by
       ) VALUES ($1,$2,$3::jsonb,$4,$5,$6,$7,$8,$9,$10::jsonb,$11)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         summary = EXCLUDED.summary,
         website_url = EXCLUDED.website_url,
         logo_url = COALESCE(EXCLUDED.logo_url, edge_site_partners.logo_url),
         logo_storage_key = COALESCE(EXCLUDED.logo_storage_key, edge_site_partners.logo_storage_key),
         partner_type = EXCLUDED.partner_type,
         sort_order = EXCLUDED.sort_order,
         publication_status = EXCLUDED.publication_status,
         metadata = EXCLUDED.metadata,
         updated_by = EXCLUDED.updated_by,
         version = edge_site_partners.version + 1,
         updated_at = NOW()
       RETURNING *`,
      [
        input.slug,
        input.name,
        json(input.summary ?? {}),
        input.websiteUrl ?? null,
        input.logoUrl ?? null,
        input.logoStorageKey ?? null,
        input.partnerType ?? 'other',
        input.sortOrder ?? 0,
        input.publicationStatus ?? 'draft',
        json(input.metadata ?? {}),
        input.updatedBy ?? null,
      ],
    );
    return this.mapPartner(rows[0]);
  }

  async deletePartner(id: string): Promise<void> {
    const result = await this.pool.query(`DELETE FROM edge_site_partners WHERE id = $1`, [id]);
    if (result.rowCount === 0) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Partner not found');
    }
  }
  async getPublicBundle(publishedOnly: boolean): Promise<SitePublicBundle> {
    const opts: SiteFilterOptions | undefined = publishedOnly
      ? { publicationStatus: 'published' }
      : undefined;
    const [settings, nav, pages, products, industries, segments, solutions, capabilities, resourceCategories, resources, planPresentations, pricingCopy, media, partners] =
      await Promise.all([
        this.getSettings('default'),
        this.listNavItems(opts),
        this.listPages(opts),
        this.listProducts(opts),
        this.listIndustries(opts),
        this.listSegments(opts),
        this.listSolutions(opts),
        this.listCapabilities(opts),
        this.listResourceCategories(opts),
        this.listResources(opts),
        this.listPlanPresentations(opts),
        this.q(
          publishedOnly
            ? `SELECT * FROM edge_site_pricing_copy WHERE publication_status = 'published' ORDER BY product_slug`
            : `SELECT * FROM edge_site_pricing_copy ORDER BY product_slug`,
        ).then((rows) => rows.map((r) => this.mapPricingCopy(r))),
        this.listMedia(opts),
        this.listPartners(opts),
      ]);

    const resolvedSettings =
      publishedOnly && settings && settings.publicationStatus !== 'published' ? null : settings;

    return {
      settings: resolvedSettings,
      nav,
      pages,
      products,
      industries,
      segments,
      solutions,
      capabilities,
      resourceCategories,
      resources,
      planPresentations,
      pricingCopy,
      media,
      partners,
    };
  }
}
