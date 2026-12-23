/**
 * PreferApi public business-profile projections (corporate site contract).
 * Unauthenticated catalog — never invent commercial claims.
 */

import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { BusinessProfileTemplate } from '../../domain/market/business-profile.entity.js';
import type {
  BusinessProfileCatalogEntry,
  ClassifiedVertical,
  ClassificationTranslations,
  IndustrySector,
  IndustryClassificationRepositoryPort,
} from '../../domain/classification/industry-classification.port.js';
import {
  extractArchitecture,
  type ProfileArchitecture,
} from '../../domain/market/profile-architecture.js';
import type { ProfileRepositoryPort } from '../../domain/ports/profile-repository.port.js';
import {
  isProfileCategoryId,
  PROFILE_CATEGORY_META,
  resolveProfileCategory,
  type ProfileCategoryId,
} from '../../domain/market/profile-category-map.js';

export type PublicBusinessProfileListQuery = {
  locale?: string;
  page?: number;
  pageSize?: number;
  publication?: 'publishable' | 'all';
  q?: string;
  category?: string;
  orientation?: string;
  sectorId?: string;
  profileId?: string;
};

export type PublicClassificationItem = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  iconRef: string | null;
  imageRef: string | null;
  isPrimary?: boolean;
};

export type PublicVerticalIdentity = {
  id: string;
  code: string;
  slug: string;
  displayName: string;
  description: string | null;
  iconRef: string | null;
  visualIdentityRef: string | null;
  imageRef: string | null;
  themeColors: Record<string, string>;
  sectors: PublicClassificationItem[];
  profiles: PublicClassificationItem[];
  applications: ClassifiedVertical['applications'];
};

export type NormalizedPublicBusinessProfile = {
  id: string;
  code: string;
  slug: string;
  category: ProfileCategoryId;
  name: string;
  shortDescription: string;
  headline: string;
  introduction: string;
  activityDescription: string;
  industrySlug: string | null;
  commercialAvailability: string;
  operatingModel: string | null;
  defaultScale: { sites: number; users: number; warehouses: number } | null;
  icp: {
    companySizeBand: string;
    buyerRoles: string[];
    triggers: string[];
  } | null;
  orientation: string | null;
  architectureStatus: string | null;
  architecture: ProfileArchitecture | null;
  relatedProfileSlugs: string[];
  keywords: string[];
  href: string;
  metadata: Record<string, string | boolean | number | null>;
  /** Console-managed editorial pack for the requested locale (EN fallback). */
  editorial: Record<string, unknown> | null;
  /** Locale actually served in `editorial` (differs from the request on fallback). */
  editorialLocale: string | null;
  vertical: PublicVerticalIdentity | null;
};

export type PaginatedPublicBusinessProfiles = {
  items: NormalizedPublicBusinessProfile[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
};

export type PaginatedPublicIndustryVerticals = {
  items: PublicVerticalIdentity[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
};

export type NormalizedPublicCategory = {
  id: ProfileCategoryId;
  label: string;
  description: string;
};

export type NormalizedPublicIndustrySector = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  iconRef: string | null;
  imageRef: string | null;
};

type PublicClassificationRepository = Pick<
  IndustryClassificationRepositoryPort,
  'listSectors' | 'listProfiles' | 'listClassifiedVerticals'
>;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function pickLocalized(
  value: unknown,
  locale: string,
  fallback = '',
): string {
  const key = locale.trim().toLowerCase().slice(0, 2);
  if (typeof value === 'string') return value.trim() || fallback;
  const rec = asRecord(value);
  if (key === 'fr' && typeof rec.fr === 'string' && rec.fr.trim()) return rec.fr.trim();
  if (key === 'sw' && typeof rec.sw === 'string' && rec.sw.trim()) return rec.sw.trim();
  if (typeof rec.en === 'string' && rec.en.trim()) return rec.en.trim();
  return fallback;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && Boolean(item.trim()));
}

function localizedClassificationValue(
  translations: ClassificationTranslations | undefined,
  field: 'name' | 'description',
  locale: string,
  fallback: string | null,
): string | null {
  const rawKey = locale.trim().toLowerCase().slice(0, 2);
  const key: keyof ClassificationTranslations =
    rawKey === 'fr' || rawKey === 'sw' ? rawKey : 'en';
  const localized = translations?.[key]?.[field];
  if (typeof localized === 'string' && localized.trim()) return localized.trim();
  const english = translations?.en?.[field];
  return typeof english === 'string' && english.trim()
    ? english.trim()
    : fallback;
}

function publicClassificationItem(
  source: IndustrySector | BusinessProfileCatalogEntry,
  locale: string,
  isPrimary?: boolean,
): PublicClassificationItem {
  const item: PublicClassificationItem = {
    id: source.id,
    code: source.code,
    name:
      localizedClassificationValue(source.translations, 'name', locale, null) ??
      source.name,
    description: localizedClassificationValue(
      source.translations,
      'description',
      locale,
      source.description,
    ),
    iconRef: source.iconRef,
    imageRef: source.imageRef,
  };
  if (isPrimary !== undefined) item.isPrimary = isPrimary;
  return item;
}

function publicVerticalIdentity(
  vertical: ClassifiedVertical,
  sectors: Map<string, IndustrySector>,
  profiles: Map<string, BusinessProfileCatalogEntry>,
  locale: string,
): PublicVerticalIdentity {
  const translations = vertical.translations as Record<
    string,
    { displayName?: string; description?: string | null }
  >;
  const key = locale.trim().toLowerCase().slice(0, 2);
  const translated = translations?.[key] ?? translations?.en;
  return {
    id: vertical.id,
    code: vertical.code,
    slug: vertical.slug,
    displayName:
      (typeof translated?.displayName === 'string' &&
      translated.displayName.trim()
        ? translated.displayName.trim()
        : vertical.displayName) || vertical.code,
    description:
      (typeof translated?.description === 'string' &&
      translated.description.trim()
        ? translated.description.trim()
        : vertical.description) ?? null,
    iconRef: vertical.iconRef,
    visualIdentityRef: vertical.visualIdentityRef,
    imageRef: vertical.imageRef,
    themeColors: vertical.themeColors,
    sectors: vertical.sectors.flatMap((assignment) => {
      const sector = sectors.get(assignment.id);
      return sector
        ? [publicClassificationItem(sector, locale, assignment.isPrimary)]
        : [];
    }),
    profiles: vertical.profiles.flatMap((assignment) => {
      const profile = profiles.get(assignment.id);
      return profile
        ? [publicClassificationItem(profile, locale, assignment.isPrimary)]
        : [];
    }),
    applications: vertical.applications,
  };
}

async function getActiveVerticals(
  classifications: PublicClassificationRepository,
  rows: readonly BusinessProfileTemplate[],
  locale: string,
): Promise<Map<string, PublicVerticalIdentity>> {
  const verticalIds = [...new Set(rows.map((row) => row.verticalId))];
  if (verticalIds.length === 0) return new Map();
  const [verticalResult, sectorRows, profileRows] = await Promise.all([
    classifications.listClassifiedVerticals({
      page: 1,
      limit: verticalIds.length,
      verticalIds,
      status: 'ACTIVE',
    }),
    classifications.listSectors({ status: 'ACTIVE' }),
    classifications.listProfiles({ status: 'ACTIVE' }),
  ]);
  const sectors = new Map(sectorRows.map((sector) => [sector.id, sector]));
  const profiles = new Map(profileRows.map((profile) => [profile.id, profile]));
  return new Map(
    verticalResult.items.map((vertical) => [
      vertical.id,
      publicVerticalIdentity(vertical, sectors, profiles, locale),
    ]),
  );
}

function profileSlugOf(profile: BusinessProfileTemplate): string {
  const meta = asRecord(profile.metadata);
  if (typeof meta.slug === 'string' && meta.slug.trim()) return meta.slug.trim();
  return profile.code
    .trim()
    .toLowerCase()
    .replace(/_/g, '-')
    .replace(/\s+/g, '-');
}

function isPublishable(profile: BusinessProfileTemplate): boolean {
  const status = profile.status.trim().toUpperCase();
  if (status === 'ACTIVE' || status === 'PUBLISHED' || status === 'AVAILABLE' || status === 'PILOT') {
    return true;
  }
  const meta = asRecord(profile.metadata);
  const publication = asRecord(meta.publication);
  if (publication.status === 'published' || publication.publishable === true) return true;
  if (meta.publishable === true || meta.publicationStatus === 'published') return true;
  return false;
}

function pickEditorial(
  value: unknown,
  locale: string,
): { editorial: Record<string, unknown> | null; editorialLocale: string | null } {
  const packs = asRecord(value);
  const key = locale.trim().toLowerCase().slice(0, 2);
  for (const candidate of [key, 'en']) {
    const pack = asRecord(packs[candidate]);
    if (Object.keys(pack).length > 0) {
      return { editorial: pack, editorialLocale: candidate };
    }
  }
  return { editorial: null, editorialLocale: null };
}

function flattenPublicMetadata(
  meta: Record<string, unknown>,
): Record<string, string | boolean | number | null> {
  const out: Record<string, string | boolean | number | null> = {
    source: 'api',
    replaceableByApi: true,
  };
  for (const [key, value] of Object.entries(meta)) {
    if (key === 'architecture') continue;
    if (
      typeof value === 'string' ||
      typeof value === 'boolean' ||
      typeof value === 'number' ||
      value === null
    ) {
      out[key] = value;
    }
  }
  return out;
}

export function projectPublicBusinessProfile(
  profile: BusinessProfileTemplate,
  locale = 'en',
  vertical: PublicVerticalIdentity | null = null,
): NormalizedPublicBusinessProfile {
  const meta = asRecord(profile.metadata);
  const slug = profileSlugOf(profile);
  const architecture = extractArchitecture(meta);
  const labels = asRecord(meta.labels);
  const headlineRaw = meta.headline;
  const introductionRaw = meta.introduction ?? meta.shortDescription;
  const activityRaw = meta.activityDescription ?? meta.description;
  const name =
    pickLocalized(labels, locale, '') ||
    pickLocalized(meta.name, locale, '') ||
    profile.name ||
    profile.code;
  const shortDescription =
    pickLocalized(meta.shortDescription, locale, '') ||
    pickLocalized(labels, locale, '') ||
    profile.description ||
    '';
  const headline =
    pickLocalized(headlineRaw, locale, '') ||
    pickLocalized(introductionRaw, locale, '') ||
    shortDescription;
  const introduction =
    pickLocalized(introductionRaw, locale, '') || shortDescription;
  const activityDescription =
    pickLocalized(activityRaw, locale, '') || profile.description || '';

  const scaleRaw = asRecord(meta.defaultScale);
  const icpRaw = asRecord(meta.icp);
  const related = stringArray(meta.relatedProfileSlugs);
  const keywordsRaw = meta.keywords;
  const keywords = Array.isArray(keywordsRaw)
    ? stringArray(keywordsRaw)
    : stringArray(asRecord(keywordsRaw)[locale] ?? asRecord(keywordsRaw).en);

  return {
    id: profile.id,
    code: profile.code,
    slug,
    category: resolveProfileCategory(profile.code, meta),
    name,
    shortDescription,
    headline,
    introduction,
    activityDescription,
    industrySlug:
      typeof meta.industrySlug === 'string' && meta.industrySlug.trim()
        ? meta.industrySlug.trim()
        : null,
    commercialAvailability:
      typeof meta.commercialAvailability === 'string' && meta.commercialAvailability.trim()
        ? meta.commercialAvailability.trim()
        : 'planned',
    operatingModel:
      typeof meta.operatingModel === 'string' && meta.operatingModel.trim()
        ? meta.operatingModel.trim()
        : null,
    defaultScale:
      Object.keys(scaleRaw).length > 0
        ? {
            sites: Number(scaleRaw.sites) || 1,
            users: Number(scaleRaw.users) || 1,
            warehouses: Number(scaleRaw.warehouses) || 0,
          }
        : null,
    icp:
      Object.keys(icpRaw).length > 0
        ? {
            companySizeBand:
              typeof icpRaw.companySizeBand === 'string'
                ? icpRaw.companySizeBand
                : 'smb',
            buyerRoles: stringArray(icpRaw.buyerRoles),
            triggers: stringArray(icpRaw.triggers),
          }
        : null,
    orientation: architecture?.orientation ?? null,
    architectureStatus: architecture?.status ?? null,
    architecture,
    relatedProfileSlugs: related,
    keywords,
    href: `/industries/profiles/${slug}`,
    metadata: flattenPublicMetadata(meta),
    ...pickEditorial(meta.editorial, locale),
    vertical,
  };
}

/**
 * A profile belongs to a sector through its own classification
 * (`metadata.sectorCode`, or `metadata.sectorGroupCode` for a sub-sector).
 * Only profiles without their own sector fall back to their vertical's sectors.
 */
function matchesSector(
  item: NormalizedPublicBusinessProfile,
  sectorId: string,
  sectorCode: string | null,
): boolean {
  const own = item.metadata.sectorCode;
  if (sectorCode && typeof own === 'string' && own.trim()) {
    return own === sectorCode || item.metadata.sectorGroupCode === sectorCode;
  }
  return Boolean(item.vertical?.sectors.some((sector) => sector.id === sectorId));
}

function matchesQuery(
  item: NormalizedPublicBusinessProfile,
  query: PublicBusinessProfileListQuery,
  sectorCode: string | null = null,
): boolean {
  if (query.category && query.category !== 'all') {
    if (!isProfileCategoryId(query.category) || item.category !== query.category) {
      return false;
    }
  }
  if (query.orientation && item.orientation !== query.orientation) {
    return false;
  }
  if (query.sectorId && !matchesSector(item, query.sectorId, sectorCode)) {
    return false;
  }
  if (
    query.profileId &&
    !item.vertical?.profiles.some((profile) => profile.id === query.profileId)
  ) {
    return false;
  }
  if (!query.q?.trim()) return true;
  const needle = query.q.trim().toLowerCase();
  const haystack = [
    item.name,
    item.shortDescription,
    item.headline,
    item.introduction,
    item.code,
    item.slug,
    ...item.keywords,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

function paginate(
  items: NormalizedPublicBusinessProfile[],
  page: number,
  pageSize: number,
): PaginatedPublicBusinessProfiles {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(pageSize, 100));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    pageSize: safeSize,
    total,
    totalPages,
    hasMore: safePage < totalPages,
  };
}

export class ListPublicBusinessProfilesUseCase {
  constructor(
    private readonly profiles: ProfileRepositoryPort,
    private readonly classifications: PublicClassificationRepository,
  ) {}

  async execute(
    query: PublicBusinessProfileListQuery = {},
  ): Promise<PaginatedPublicBusinessProfiles> {
    const locale = (query.locale ?? 'en').trim() || 'en';
    const publication = query.publication ?? 'publishable';
    const rows = await this.profiles.list({ locale });
    const filteredRows =
      publication === 'all' ? [...rows] : rows.filter((p) => isPublishable(p));
    const [verticals, sectorCode] = await Promise.all([
      getActiveVerticals(this.classifications, filteredRows, locale),
      query.sectorId
        ? this.classifications
            .listSectors({ status: 'ACTIVE' })
            .then((rows) => rows.find((row) => row.id === query.sectorId)?.code ?? null)
        : Promise.resolve(null),
    ]);
    const projected = filteredRows
      .filter((profile) => publication === 'all' || verticals.has(profile.verticalId))
      .map((profile) =>
        projectPublicBusinessProfile(
          profile,
          locale,
          verticals.get(profile.verticalId) ?? null,
        ),
      )
      .filter((item) => matchesQuery(item, query, sectorCode));
    return paginate(projected, query.page ?? 1, query.pageSize ?? 24);
  }
}

export class GetPublicBusinessProfileBySlugUseCase {
  constructor(
    private readonly profiles: ProfileRepositoryPort,
    private readonly classifications: PublicClassificationRepository,
  ) {}

  async execute(input: {
    slug: string;
    locale?: string;
    publication?: 'publishable' | 'all';
  }): Promise<NormalizedPublicBusinessProfile> {
    const locale = (input.locale ?? 'en').trim() || 'en';
    const publication = input.publication ?? 'publishable';
    const needle = input.slug.trim().toLowerCase();
    const rows = await this.profiles.list({ locale });
    const match = rows.find((p) => {
      if (publication !== 'all' && !isPublishable(p)) return false;
      return profileSlugOf(p).toLowerCase() === needle;
    });
    if (!match) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Business profile not found');
    }
    const verticals = await getActiveVerticals(
      this.classifications,
      [match],
      locale,
    );
    const vertical = verticals.get(match.verticalId) ?? null;
    if (publication !== 'all' && !vertical) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Business profile not found');
    }
    return projectPublicBusinessProfile(match, locale, vertical);
  }
}

export class ListPublicRelatedBusinessProfilesUseCase {
  constructor(
    private readonly getBySlug: GetPublicBusinessProfileBySlugUseCase,
    private readonly list: ListPublicBusinessProfilesUseCase,
  ) {}

  async execute(input: {
    slug: string;
    locale?: string;
  }): Promise<NormalizedPublicBusinessProfile[]> {
    const locale = (input.locale ?? 'en').trim() || 'en';
    const profile = await this.getBySlug.execute({
      slug: input.slug,
      locale,
      publication: 'publishable',
    });
    if (profile.relatedProfileSlugs.length === 0) return [];
    const catalog = await this.list.execute({
      locale,
      publication: 'publishable',
      page: 1,
      pageSize: 100,
    });
    const bySlug = new Map(catalog.items.map((item) => [item.slug, item]));
    // Related may be beyond first page — reload full list if needed.
    if (catalog.total > catalog.items.length) {
      const full = await this.list.execute({
        locale,
        publication: 'publishable',
        page: 1,
        pageSize: Math.min(100, Math.max(catalog.total, 1)),
      });
      for (const item of full.items) bySlug.set(item.slug, item);
    }
    return profile.relatedProfileSlugs
      .map((slug) => bySlug.get(slug))
      .filter((item): item is NormalizedPublicBusinessProfile => Boolean(item));
  }
}

export class ListPublicBusinessProfileCategoriesUseCase {
  execute(locale = 'en'): NormalizedPublicCategory[] {
    const key = locale.trim().toLowerCase().slice(0, 2);
    return PROFILE_CATEGORY_META.map((meta) => ({
      id: meta.id,
      label:
        key === 'fr' && meta.label.fr
          ? meta.label.fr
          : key === 'sw' && meta.label.sw
            ? meta.label.sw
            : meta.label.en,
      description:
        key === 'fr' && meta.description.fr
          ? meta.description.fr
          : key === 'sw' && meta.description.sw
            ? meta.description.sw
            : meta.description.en,
    }));
  }
}

export class ListPublicIndustrySectorsUseCase {
  constructor(private readonly classifications: PublicClassificationRepository) {}

  async execute(locale = 'en'): Promise<NormalizedPublicIndustrySector[]> {
    const sectors = await this.classifications.listSectors({ status: 'ACTIVE' });
    return sectors.map((sector) => ({
      ...publicClassificationItem(sector, locale),
    }));
  }
}

export class ListPublicIndustryVerticalsUseCase {
  constructor(private readonly classifications: PublicClassificationRepository) {}

  async execute(query: {
    locale?: string;
    page?: number;
    pageSize?: number;
  } = {}): Promise<PaginatedPublicIndustryVerticals> {
    const locale = (query.locale ?? 'en').trim() || 'en';
    const page = Math.max(1, Math.floor(query.page ?? 1));
    const pageSize = Math.max(1, Math.min(100, Math.floor(query.pageSize ?? 100)));
    const [verticals, sectorRows, profileRows] = await Promise.all([
      this.classifications.listClassifiedVerticals({
        page,
        limit: pageSize,
        status: 'ACTIVE',
      }),
      this.classifications.listSectors({ status: 'ACTIVE' }),
      this.classifications.listProfiles({ status: 'ACTIVE' }),
    ]);
    const sectors = new Map(sectorRows.map((sector) => [sector.id, sector]));
    const profiles = new Map(profileRows.map((profile) => [profile.id, profile]));
    const totalPages = Math.max(1, Math.ceil(verticals.total / pageSize));
    return {
      items: verticals.items.map((vertical) =>
        publicVerticalIdentity(vertical, sectors, profiles, locale),
      ),
      page,
      pageSize,
      total: verticals.total,
      totalPages,
      hasMore: page < totalPages,
    };
  }
}
