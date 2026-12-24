/**
 * Public ecosystem + get-started catalog projections for the marketing site.
 * Composes P1 profiles/verticals/compatibilities + P7 experience applications.
 * Never invents commercial prices; empty enrichment is valid when catalog is sparse.
 */

import { publicEstablishmentTypes } from '../../domain/market/establishment-types.js';
import {
  CompatibilityStatus,
  CompatibilityTargetType,
} from '../../domain/vertical/vertical-compatibility.entity.js';
import { CatalogLifecycleStatus } from '../../domain/vertical/vertical-catalog.entity.js';
import type { CompatibilityRepositoryPort } from '../../domain/ports/compatibility-repository.port.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import type { CommercialRepositoryPort } from '../../domain/ports/commercial-repository.port.js';
import type { ProfileRepositoryPort } from '../../domain/ports/profile-repository.port.js';
import type { ExperienceRepositoryPort } from '../../domain/vertical-experience/experience-repository.port.js';
import { ApplicationStatus } from '../../domain/vertical-experience/experience.types.js';
import type { BusinessProfileTemplate } from '../../domain/market/business-profile.entity.js';
import type { VerticalCatalog } from '../../domain/vertical/vertical-catalog.entity.js';
import {
  extractArchitecture,
  type ProfileArchitecture,
} from '../../domain/market/profile-architecture.js';

export type PublicLocalizedLabels = {
  en: string;
  fr?: string;
  sw?: string;
};

export type PublicEcosystemProfile = {
  id: string;
  code: string;
  slug: string;
  name: string;
  description: string | null;
  verticalId: string;
  segmentId: string | null;
  status: string;
  commercialAvailability: string | null;
  labels: PublicLocalizedLabels;
  headline: PublicLocalizedLabels | null;
  orientation: string | null;
  architectureStatus: string | null;
  architecture?: ProfileArchitecture | null;
  metadata: Record<string, unknown>;
};

export type PublicEcosystemApplication = {
  id: string;
  code: string;
  slug: string;
  name: string;
  description: string | null;
  family: string;
  verticalId: string | null;
  verticalSlug: string | null;
  status: string;
  metadata: Record<string, unknown>;
};

export type PublicEcosystemRelationship = {
  type: 'profile_vertical' | 'vertical_application' | 'profile_application';
  fromId: string;
  fromSlug: string;
  toId: string;
  toSlug: string;
  status?: string;
  fitment?: string;
};

export type PublicEcosystemBundle = {
  profiles: PublicEcosystemProfile[];
  applications: PublicEcosystemApplication[];
  relationships: PublicEcosystemRelationship[];
  verticals: Array<{
    id: string;
    code: string;
    slug: string;
    name: string;
    shortDescription: string | null;
    commercialAvailability: string;
    hasPricing: boolean;
    configurable: boolean;
    family: PublicGetStartedVerticalFamily;
    /** Localized name / short description from vertical metadata.copy. */
    copy?: Partial<Record<'en' | 'fr' | 'sw', PublicVerticalCopy>>;
  }>;
};

export type PublicVerticalCopy = { name?: string; shortDescription?: string };

function verticalCopyOf(
  meta: Record<string, unknown>,
): Partial<Record<'en' | 'fr' | 'sw', PublicVerticalCopy>> {
  const copy = asRecord(meta.copy);
  const out: Partial<Record<'en' | 'fr' | 'sw', PublicVerticalCopy>> = {};
  for (const locale of ['en', 'fr', 'sw'] as const) {
    const row = asRecord(copy[locale]);
    const entry: PublicVerticalCopy = {};
    if (typeof row.name === 'string' && row.name.trim()) entry.name = row.name.trim();
    if (typeof row.shortDescription === 'string' && row.shortDescription.trim()) {
      entry.shortDescription = row.shortDescription.trim();
    }
    if (entry.name || entry.shortDescription) out[locale] = entry;
  }
  return out;
}

export type PublicGetStartedVerticalFamily =
  | 'pos'
  | 'operations'
  | 'specialized'
  | 'other';

export type PublicGetStartedVerticalCard = {
  slug: string;
  name: string;
  shortDescription: string;
  family: PublicGetStartedVerticalFamily;
  hasPricing: boolean;
  configurable: boolean;
};

export type PublicGetStartedAppCard = {
  slug: string;
  name: string;
  description: string;
  family: string;
};

export type PublicGetStartedActivityCard = {
  id: string;
  profileSlug: string;
  label: string;
  headline: string;
  orientation: string | null;
  /** Kinds of establishment written in the console for this activity. */
  establishmentTypes: { code: string; label: string }[];
  verticals: PublicGetStartedVerticalCard[];
  applications: PublicGetStartedAppCard[];
};

/** Verticals whose configurator page exists on the site; a price is never assumed from it. */
const CONFIGURABLE_VERTICAL_SLUGS = new Set(['okapi-pharmacy', 'okapi-restaurant']);

const COMPATIBLE_STATUSES = new Set<string>([
  CompatibilityStatus.COMPATIBLE,
  CompatibilityStatus.COMPATIBLE_WITH_RESTRICTIONS,
]);

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function pickLocale(
  labels: PublicLocalizedLabels | Required<PublicLocalizedLabels>,
  locale: string,
  fallback: string,
): string {
  const key = locale.trim().toLowerCase().slice(0, 2);
  if (key === 'fr' && labels.fr?.trim()) return labels.fr.trim();
  if (key === 'sw' && labels.sw?.trim()) return labels.sw.trim();
  if (labels.en?.trim()) return labels.en.trim();
  return fallback;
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

function profileLabelsOf(
  profile: BusinessProfileTemplate,
): PublicLocalizedLabels {
  const meta = asRecord(profile.metadata);
  const labels = asRecord(meta.labels);
  const en =
    (typeof labels.en === 'string' && labels.en.trim()) ||
    profile.name ||
    profile.code;
  return {
    en,
    fr: typeof labels.fr === 'string' ? labels.fr : undefined,
    sw: typeof labels.sw === 'string' ? labels.sw : undefined,
  };
}

function profileHeadlineOf(
  profile: BusinessProfileTemplate,
): PublicLocalizedLabels | null {
  const meta = asRecord(profile.metadata);
  const headline = asRecord(meta.headline);
  const en =
    (typeof headline.en === 'string' && headline.en.trim()) ||
    (typeof meta.headline === 'string' && meta.headline.trim()) ||
    null;
  if (!en) return null;
  return {
    en,
    fr: typeof headline.fr === 'string' ? headline.fr : undefined,
    sw: typeof headline.sw === 'string' ? headline.sw : undefined,
  };
}

function verticalFamily(slug: string): PublicGetStartedVerticalFamily {
  if (slug === 'okapi-pos') return 'pos';
  if (slug === 'okapi-restaurant') return 'operations';
  if (slug === 'okapi-pharmacy' || slug === 'okapi-edu') return 'specialized';
  return 'other';
}

function appSlugOf(code: string, metadata: Record<string, unknown>): string {
  if (typeof metadata.slug === 'string' && metadata.slug.trim()) {
    return metadata.slug.trim();
  }
  return code
    .trim()
    .toLowerCase()
    .replace(/_/g, '-')
    .replace(/\s+/g, '-');
}

function appFamilyOf(
  kind: string,
  metadata: Record<string, unknown>,
): string {
  if (typeof metadata.family === 'string' && metadata.family.trim()) {
    return metadata.family.trim();
  }
  const normalized = kind.trim().toUpperCase();
  if (normalized === 'POS') return 'sales_pos';
  if (normalized === 'OPERATIONS') return 'operations';
  if (normalized === 'DEVICE' || normalized === 'KIOSK') return 'device_specialized';
  if (normalized === 'CUSTOMER') return 'customer';
  return 'other';
}

function isActiveProfile(status: string): boolean {
  const s = status.trim().toUpperCase();
  return s === 'ACTIVE' || s === 'PUBLISHED' || s === 'AVAILABLE' || s === 'PILOT';
}

async function loadPublishedVerticals(
  verticals: VerticalCatalogRepositoryPort,
): Promise<VerticalCatalog[]> {
  const listed = await verticals.list({
    page: 1,
    limit: 200,
    status: CatalogLifecycleStatus.PUBLISHED,
  });
  return [...listed.items];
}

export class GetPublicEcosystemBundleUseCase {
  constructor(
    private readonly profiles: ProfileRepositoryPort,
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly compatibilities: CompatibilityRepositoryPort,
    private readonly experience: ExperienceRepositoryPort,
    private readonly commercial: Pick<CommercialRepositoryPort, 'listPublishedPlanPrices'>,
  ) {}

  async execute(input?: { verticalId?: string }): Promise<PublicEcosystemBundle> {
    const [profileRows, verticalRows, appListed, prices] = await Promise.all([
      this.profiles.list(
        input?.verticalId ? { verticalId: input.verticalId } : undefined,
      ),
      loadPublishedVerticals(this.verticals),
      this.experience.listApplications({
        status: ApplicationStatus.PUBLISHED,
        limit: 200,
        offset: 0,
      }),
      this.commercial.listPublishedPlanPrices(input?.verticalId),
    ]);
    const pricedVerticalIds = new Set(prices.map((price) => price.verticalId));

    const activeProfiles = profileRows.filter((p) => isActiveProfile(p.status));
    const verticalById = new Map(verticalRows.map((p) => [p.id, p]));

    const publicProfiles: PublicEcosystemProfile[] = activeProfiles.map((p) => {
      const meta = asRecord(p.metadata);
      const availability =
        typeof meta.commercialAvailability === 'string'
          ? meta.commercialAvailability
          : null;
      const architecture = extractArchitecture(meta);
      return {
        id: p.id,
        code: p.code,
        slug: profileSlugOf(p),
        name: p.name,
        description: p.description,
        verticalId: p.verticalId,
        segmentId: p.segmentId,
        status: p.status,
        commercialAvailability: availability,
        labels: profileLabelsOf(p),
        headline: profileHeadlineOf(p),
        orientation: architecture?.orientation ?? null,
        architectureStatus: architecture?.status ?? null,
        architecture: architecture,
        metadata: meta,
      };
    });

    const profileById = new Map(publicProfiles.map((p) => [p.id, p]));

    const publicVerticals = verticalRows.map((p) => {
      const meta = asRecord(p.metadata);
      const slug = p.slug;
      const configurable =
        meta.configurable === true || CONFIGURABLE_VERTICAL_SLUGS.has(slug);
      // True only when a visitor can really read an amount.
      const hasPricing = pricedVerticalIds.has(p.id);
      return {
        id: p.id,
        code: p.code,
        slug,
        name: p.name,
        shortDescription: p.shortDescription,
        commercialAvailability: String(p.commercialAvailability),
        hasPricing,
        configurable,
        family: verticalFamily(slug),
        copy: verticalCopyOf(meta),
      };
    });

    const publicVerticalById = new Map(publicVerticals.map((p) => [p.id, p]));

    const publicApps: PublicEcosystemApplication[] = appListed.items.map((app) => {
      const meta = asRecord(app.metadata);
      const publicVertical = app.verticalId
        ? publicVerticalById.get(app.verticalId)
        : undefined;
      const vertical = app.verticalId ? verticalById.get(app.verticalId) : undefined;
      return {
        id: app.id,
        code: app.code,
        slug: appSlugOf(app.code, meta),
        name: app.name,
        description: app.description,
        family: appFamilyOf(String(app.applicationKind), meta),
        verticalId: app.verticalId,
        verticalSlug: publicVertical?.slug ?? vertical?.slug ?? null,
        status: String(app.applicationStatus),
        metadata: meta,
      };
    });

    const relationships: PublicEcosystemRelationship[] = [];

    const compatibilities = await Promise.all(
      verticalRows.map((vertical) => this.compatibilities.listByVertical(vertical.id)),
    );
    for (const [index, vertical] of verticalRows.entries()) {
      const publicVertical = publicVerticalById.get(vertical.id);
      const verticalSlug = publicVertical?.slug ?? vertical.slug;
      const comps = compatibilities[index];
      // Compatibility rows are history: only the latest decision per profile counts.
      const seenTargets = new Set<string>();
      for (const comp of [...comps].sort(
        (x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime(),
      )) {
        if (comp.targetType !== CompatibilityTargetType.PROFILE) continue;
        if (seenTargets.has(comp.targetId)) continue;
        seenTargets.add(comp.targetId);
        if (!COMPATIBLE_STATUSES.has(comp.status)) continue;
        const profile = profileById.get(comp.targetId);
        if (!profile) continue;
        relationships.push({
          type: 'profile_vertical',
          fromId: profile.id,
          fromSlug: profile.slug,
          toId: vertical.id,
          toSlug: verticalSlug,
          status: String(comp.status),
        });
      }
    }

    for (const app of publicApps) {
      if (!app.verticalId || !app.verticalSlug) continue;
      relationships.push({
        type: 'vertical_application',
        fromId: app.verticalId,
        fromSlug: app.verticalSlug,
        toId: app.id,
        toSlug: app.slug,
      });
    }

    // Derive profile→application via shared verticals
    const verticalsByProfile = new Map<string, Set<string>>();
    for (const rel of relationships) {
      if (rel.type !== 'profile_vertical') continue;
      const set = verticalsByProfile.get(rel.fromSlug) ?? new Set<string>();
      set.add(rel.toSlug);
      verticalsByProfile.set(rel.fromSlug, set);
    }
    for (const [profileSlug, verticalSlugs] of verticalsByProfile) {
      const profile = publicProfiles.find((p) => p.slug === profileSlug);
      if (!profile) continue;
      const fitmentByAppSlug = new Map(
        (profile.architecture?.applications ?? []).map((row) => [
          row.applicationSlug,
          row.fitment,
        ]),
      );
      for (const app of publicApps) {
        if (!app.verticalSlug || !verticalSlugs.has(app.verticalSlug)) continue;
        const fitment = fitmentByAppSlug.get(app.slug);
        relationships.push({
          type: 'profile_application',
          fromId: profile.id,
          fromSlug: profile.slug,
          toId: app.id,
          toSlug: app.slug,
          ...(fitment ? { fitment } : {}),
        });
      }
    }

    for (const profile of publicProfiles) {
      const declared = profile.architecture?.applications ?? [];
      if (!declared.length) continue;
      for (const target of declared) {
        const app = publicApps.find((a) => a.slug === target.applicationSlug);
        if (!app) continue;
        const exists = relationships.some(
          (rel) =>
            rel.type === 'profile_application' &&
            rel.fromSlug === profile.slug &&
            rel.toSlug === app.slug,
        );
        if (exists) continue;
        relationships.push({
          type: 'profile_application',
          fromId: profile.id,
          fromSlug: profile.slug,
          toId: app.id,
          toSlug: app.slug,
          fitment: target.fitment,
        });
      }
    }

    return {
      profiles: publicProfiles,
      applications: publicApps,
      relationships,
      verticals: publicVerticals,
    };
  }
}

export class GetPublicGetStartedCatalogUseCase {
  constructor(private readonly ecosystem: GetPublicEcosystemBundleUseCase) {}

  async execute(input?: {
    locale?: string;
    verticalId?: string;
  }): Promise<{
    locale: string;
    activities: PublicGetStartedActivityCard[];
    source: 'composed';
  }> {
    const locale = (input?.locale ?? 'en').trim() || 'en';
    const bundle = await this.ecosystem.execute({
      verticalId: input?.verticalId,
    });

    const profileBySlug = new Map(bundle.profiles.map((p) => [p.slug, p]));
    // Also index by code variants
    for (const p of bundle.profiles) {
      profileBySlug.set(p.code.toLowerCase(), p);
      profileBySlug.set(p.code.toLowerCase().replace(/_/g, '-'), p);
    }

    const verticalsByProfile = new Map<string, PublicGetStartedVerticalCard[]>();
    const appsByProfile = new Map<string, PublicGetStartedAppCard[]>();

    for (const rel of bundle.relationships) {
      if (rel.type === 'profile_vertical') {
        const vertical = bundle.verticals.find((p) => p.slug === rel.toSlug);
        if (!vertical) continue;
        const list = verticalsByProfile.get(rel.fromSlug) ?? [];
        if (!list.some((x) => x.slug === vertical.slug)) {
          const key = locale.trim().toLowerCase().slice(0, 2) as 'en' | 'fr' | 'sw';
          const localized = vertical.copy?.[key];
          list.push({
            slug: vertical.slug,
            name: localized?.name ?? vertical.name,
            shortDescription:
              localized?.shortDescription ?? vertical.shortDescription ?? '',
            family: vertical.family,
            hasPricing: vertical.hasPricing,
            configurable: vertical.configurable,
          });
          verticalsByProfile.set(rel.fromSlug, list);
        }
      }
      if (rel.type === 'profile_application') {
        const app = bundle.applications.find((a) => a.slug === rel.toSlug);
        if (!app) continue;
        const list = appsByProfile.get(rel.fromSlug) ?? [];
        if (!list.some((x) => x.slug === app.slug)) {
          list.push({
            slug: app.slug,
            name: app.name,
            description: app.description ?? '',
            family: app.family,
          });
          appsByProfile.set(rel.fromSlug, list);
        }
      }
    }

    // Merge curated defaults with profile metadata overlays (partial seed safe).
    const fromMeta = bundle.profiles
      .map((profile) => {
        const meta = asRecord(profile.metadata);
        const activity = asRecord(meta.getStartedActivity);
        if (meta.getStarted !== true && activity.enabled !== true) return null;
        const id =
          (typeof activity.id === 'string' && activity.id.trim()) ||
          profile.slug;
        const labelsRaw = asRecord(activity.labels);
        const labels: Required<PublicLocalizedLabels> = {
          en:
            (typeof labelsRaw.en === 'string' && labelsRaw.en) ||
            profile.labels.en ||
            profile.name,
          fr:
            (typeof labelsRaw.fr === 'string' && labelsRaw.fr) ||
            profile.labels.fr ||
            profile.name,
          sw:
            (typeof labelsRaw.sw === 'string' && labelsRaw.sw) ||
            profile.labels.sw ||
            profile.name,
        };
        const sortOrder =
          typeof activity.sortOrder === 'number'
            ? activity.sortOrder
            : typeof meta.sortOrder === 'number'
              ? meta.sortOrder
              : 1000;
        return { id, profileSlug: profile.slug, labels, sortOrder };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row));

    // No profile flagged for the wizard yet: every active business profile is
    // offered as an activity, so the public wizard never starts empty.
    const fallback =
      fromMeta.length > 0
        ? []
        : bundle.profiles
            .filter((profile) => isActiveProfile(profile.status))
            .map((profile) => {
              const meta = asRecord(profile.metadata);
              return {
                id: profile.slug,
                profileSlug: profile.slug,
                labels: {
                  en: profile.labels.en || profile.name,
                  fr: profile.labels.fr || profile.name,
                  sw: profile.labels.sw || profile.name,
                },
                sortOrder: typeof meta.sortOrder === 'number' ? meta.sortOrder : 1000,
              };
            });

    const entries = [...fromMeta, ...fallback].sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        pickLocale(a.labels, locale, a.labels.en).localeCompare(
          pickLocale(b.labels, locale, b.labels.en),
          locale,
        ),
    );

    const activities: PublicGetStartedActivityCard[] = entries.map((seed) => {
      const profile = profileBySlug.get(seed.profileSlug);
      const label = pickLocale(seed.labels, locale, seed.labels.en);
      const headline = profile?.headline
        ? pickLocale(profile.headline, locale, label)
        : label;
      return {
        id: seed.id,
        profileSlug: seed.profileSlug,
        label,
        headline,
        orientation: profile?.orientation ?? null,
        establishmentTypes: publicEstablishmentTypes(profile?.metadata, locale),
        verticals: verticalsByProfile.get(seed.profileSlug) ?? [],
        applications: appsByProfile.get(seed.profileSlug) ?? [],
      };
    });

    return { locale, activities, source: 'composed' };
  }
}
