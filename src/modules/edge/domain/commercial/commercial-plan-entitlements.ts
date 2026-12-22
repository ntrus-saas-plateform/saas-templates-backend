/**
 * Catalogue commercial universel — Pharmacy / Restaurant / Café / Retail / Hospitality
 * (et futurs verticaux) : même mécanisme attach/publish. Seule la config
 * (caps plan/package + quotas) diffère — pas de chemin beachhead-only.
 */

import { EntitlementCapabilityKind, type EntitlementSource } from '../subscription/subscription.entity.js';
import {
  beachheadPlanEntitlementSnapshot,
  beachheadProfileCodeForFamily,
  entitlementSourcesForBeachheadPlan,
  extractBeachheadPlanCode,
} from './beachhead-plan-entitlements.js';
import { HOSPITALITY_CAPABILITIES, HOSPITALITY_PLANS } from './okapi-hospitality-catalog.seed.js';
import { RETAIL_CAPABILITIES, RETAIL_PLANS } from './okapi-retail-catalog.seed.js';
import {
  RESTAURANT_CAPABILITIES,
  RESTAURANT_CAFE_CONTROLLED_PACK,
  RESTAURANT_CAFE_CONTROLLED_PLAN,
  RESTAURANT_PLANS,
} from './okapi-restaurant-catalog.seed.js';
import {
  SYNTIX_CAPABILITIES,
  SYNTIX_PLANS,
} from './syntix-pharma-catalog.seed.js';
import {
  defaultProfileForVerticalCode,
  type EdgeVerticalFamily,
} from './vertical-family-bindings.js';

export type CommercialPlanEntitlementSnapshot = {
  planCode: string;
  verticalFamily: string;
  verticalCode: string;
  profileCode: string | null;
  capabilities: EntitlementSource[];
  roadmapStatus: 'BEACHHEAD' | 'PLANNED_STUB' | 'CONTROLLED_ROLLOUT';
  sellable: boolean;
};

export type CommercialPackageEntitlementSnapshot = {
  packageCode: string;
  verticalFamily: string;
  verticalCode: string;
  profileCode: string | null;
  capabilities: EntitlementSource[];
  sellable: boolean;
};

/**
 * Mirror of BB `FAMILY_BY_PROFILE` (ADR-055) for Edge-side assurance — doc 39 W4.
 * Keep in sync with `edge-business-backend/.../vertical-family.ts`.
 */
export const EDGE_FAMILY_BY_PROFILE: Readonly<Record<string, EdgeVerticalFamily>> = Object.freeze({
  PHARMACY: 'SYNTIX_PHARMA',
  WHOLESALE: 'SYNTIX_PHARMA',
  DISTRIBUTION: 'SYNTIX_PHARMA',
  RESTAURANT: 'OKAPI_RESTAURANT',
  CAFE: 'OKAPI_RESTAURANT',
  BAR: 'OKAPI_RESTAURANT',
  SUPERMARKET: 'OKAPI_RETAIL',
  BOUTIQUE: 'OKAPI_RETAIL',
  GROCERY: 'OKAPI_RETAIL',
  FOOD_RETAIL: 'OKAPI_RETAIL',
  ELECTRONICS_RETAIL: 'OKAPI_RETAIL',
  HARDWARE_BUILDING_SUPPLIES: 'OKAPI_RETAIL',
  AUTO_PARTS: 'OKAPI_RETAIL',
  TEXTILE_FABRIC_RETAIL: 'OKAPI_RETAIL',
  JEWELRY_RETAIL: 'OKAPI_RETAIL',
  OPTICAL_RETAIL: 'OKAPI_RETAIL',
  HOTEL: 'OKAPI_HOSPITALITY',
  HOSPITALITY: 'OKAPI_HOSPITALITY',
  HOTEL_HOSPITALITY: 'OKAPI_HOSPITALITY',
});

export function verticalFamilyForProfileCode(profileCode: string | null | undefined): EdgeVerticalFamily {
  const canonical = profileCode?.trim().toUpperCase() ?? '';
  return EDGE_FAMILY_BY_PROFILE[canonical] ?? 'OKAPI_OTHER';
}

export type CommercialPlanCapabilityRow = {
  readonly planCode: string;
  readonly verticalFamily: string;
  readonly verticalCode: string;
  readonly profileCode: string;
  /** Commercial module keys → BB `capability_definitions` / ModuleGuard. */
  readonly moduleCapabilityCodes: readonly string[];
  readonly quotaCapabilityCodes: readonly string[];
  readonly roadmapStatus: CommercialPlanEntitlementSnapshot['roadmapStatus'];
  readonly sellable: boolean;
};

const QUOTA_CAPABILITY_CODES = new Set([
  'max_organizations',
  'max_users',
  'max_warehouses',
  'max_pos_terminals',
  'max_customers',
  'max_verticals',
]);

function splitModuleAndQuotaCodes(sources: readonly EntitlementSource[]): {
  modules: string[];
  quotas: string[];
} {
  const modules: string[] = [];
  const quotas: string[] = [];
  for (const row of sources) {
    const code = row.capabilityCode?.trim();
    if (!code) continue;
    if (row.kind === EntitlementCapabilityKind.QUOTA || QUOTA_CAPABILITY_CODES.has(code)) {
      quotas.push(code);
      continue;
    }
    if (row.kind === EntitlementCapabilityKind.FEATURE_FLAG) {
      modules.push(code);
    }
  }
  return { modules, quotas };
}

function capabilityCatalogIsPlanned(verticalFamily: string, code: string): boolean {
  switch (verticalFamily) {
    case 'SYNTIX_PHARMA': {
      const row = SYNTIX_CAPABILITIES.find((c) => c.code === code);
      return !row || row.technicalStatus === 'PLANNED';
    }
    case 'OKAPI_RESTAURANT': {
      const row = RESTAURANT_CAPABILITIES.find((c) => c.code === code);
      return !row || String(row.status) === 'PLANNED';
    }
    case 'OKAPI_RETAIL': {
      const row = RETAIL_CAPABILITIES.find((c) => c.code === code);
      return !row || row.status === 'PLANNED';
    }
    case 'OKAPI_HOSPITALITY': {
      const row = HOSPITALITY_CAPABILITIES.find((c) => c.code === code);
      return !row || row.status === 'PLANNED';
    }
    default:
      return true;
  }
}

function capabilityCatalogHasCode(verticalFamily: string, code: string): boolean {
  if (QUOTA_CAPABILITY_CODES.has(code)) {
    switch (verticalFamily) {
      case 'SYNTIX_PHARMA':
        return SYNTIX_CAPABILITIES.some((c) => c.code === code);
      case 'OKAPI_RESTAURANT':
        return RESTAURANT_CAPABILITIES.some((c) => c.code === code);
      case 'OKAPI_RETAIL':
        return RETAIL_CAPABILITIES.some((c) => c.code === code);
      case 'OKAPI_HOSPITALITY':
        return HOSPITALITY_CAPABILITIES.some((c) => c.code === code);
      default:
        return false;
    }
  }
  return !capabilityCatalogIsPlanned(verticalFamily, code);
}

/** Machine-readable plan → commercial cap codes (Pharma / Restaurant / Café / Retail / Hospitality). */
export function commercialPlanCapabilityMatrix(): readonly CommercialPlanCapabilityRow[] {
  const planCodes = [
    ...SYNTIX_PLANS.map((p) => p.code),
    ...RESTAURANT_PLANS.map((p) => p.code),
    RESTAURANT_CAFE_CONTROLLED_PLAN.code,
    ...RETAIL_PLANS.map((p) => p.code),
    ...HOSPITALITY_PLANS.map((p) => p.code),
  ];
  const rows: CommercialPlanCapabilityRow[] = [];
  for (const planCode of planCodes) {
    const snap = commercialPlanEntitlementSnapshot(planCode);
    if (!snap?.profileCode) continue;
    const { modules, quotas } = splitModuleAndQuotaCodes(snap.capabilities);
    rows.push({
      planCode: snap.planCode,
      verticalFamily: snap.verticalFamily,
      verticalCode: snap.verticalCode,
      profileCode: snap.profileCode,
      moduleCapabilityCodes: modules,
      quotaCapabilityCodes: quotas,
      roadmapStatus: snap.roadmapStatus,
      sellable: snap.sellable,
    });
  }
  return Object.freeze(rows);
}

/** Fail-closed alignment: plan module caps must exist in family `capability_definitions` seeds. */
export function assertPlanCapsAlignCapabilityCatalog(planCode: string): void {
  const snap = commercialPlanEntitlementSnapshot(planCode);
  if (!snap) {
    throw new Error(`COMMERCIAL_CAP_UNKNOWN_PLAN: ${planCode}`);
  }
  const family = verticalFamilyForProfileCode(snap.profileCode);
  if (family !== snap.verticalFamily) {
    throw new Error(
      `PROFILE_FAMILY_MISMATCH: ${snap.profileCode} → ${family}, expected ${snap.verticalFamily}`,
    );
  }
  const catalogFamily = snap.verticalFamily;
  const { modules, quotas } = splitModuleAndQuotaCodes(snap.capabilities);
  for (const code of modules) {
    if (!capabilityCatalogHasCode(catalogFamily, code)) {
      throw new Error(
        `COMMERCIAL_CAP_ORPHAN: plan ${planCode} references ${code} missing or PLANNED in ${catalogFamily} catalog`,
      );
    }
  }
  for (const code of quotas) {
    if (!capabilityCatalogHasCode(catalogFamily, code)) {
      throw new Error(
        `COMMERCIAL_QUOTA_ORPHAN: plan ${planCode} references quota ${code} outside ${catalogFamily} catalog`,
      );
    }
  }
}

function catalogSources(
  sourceType: EntitlementSource['sourceType'],
  sourceRef: string,
  caps: readonly string[],
  quotas: Record<string, number>,
): EntitlementSource[] {
  const sources: EntitlementSource[] = caps.map((capabilityCode) => ({
    sourceType,
    sourceRef,
    capabilityCode,
    kind: EntitlementCapabilityKind.FEATURE_FLAG,
    enabled: true,
  }));
  for (const [capabilityCode, numericLimit] of Object.entries(quotas)) {
    sources.push({
      sourceType,
      sourceRef,
      capabilityCode,
      kind: EntitlementCapabilityKind.QUOTA,
      enabled: true,
      numericLimit,
    });
  }
  return sources;
}

function stubSources(
  planCode: string,
  caps: readonly string[],
  quotas: Record<string, number>,
): EntitlementSource[] {
  return catalogSources('PLAN', planCode, caps, quotas);
}

export function commercialPlanEntitlementSnapshot(
  planCode: string | null | undefined,
): CommercialPlanEntitlementSnapshot | null {
  const code = planCode?.trim();
  if (!code) return null;

  // Café contrôlé — plan réel, même forme que beachhead/stubs (pas de chemin spécial).
  if (code === RESTAURANT_CAFE_CONTROLLED_PLAN.code) {
    return {
      planCode: RESTAURANT_CAFE_CONTROLLED_PLAN.code,
      verticalFamily: 'OKAPI_RESTAURANT',
      verticalCode: 'OKAPI_RESTAURANT',
      profileCode: RESTAURANT_CAFE_CONTROLLED_PLAN.bbProfileCode,
      capabilities: stubSources(
        RESTAURANT_CAFE_CONTROLLED_PLAN.code,
        RESTAURANT_CAFE_CONTROLLED_PLAN.caps,
        RESTAURANT_CAFE_CONTROLLED_PLAN.quotas,
      ),
      roadmapStatus: 'CONTROLLED_ROLLOUT',
      sellable: false,
    };
  }

  const beachhead = beachheadPlanEntitlementSnapshot(code);
  if (beachhead) {
    const verticalCode =
      beachhead.verticalFamily === 'SYNTIX_PHARMA' ? 'SYNTIX_PHARMA' : 'OKAPI_RESTAURANT';
    return {
      planCode: beachhead.planCode,
      verticalFamily: beachhead.verticalFamily,
      verticalCode,
      profileCode:
        defaultProfileForVerticalCode(verticalCode) ??
        beachheadProfileCodeForFamily(beachhead.verticalFamily),
      capabilities: beachhead.capabilities,
      roadmapStatus: 'BEACHHEAD',
      sellable: true,
    };
  }

  const retail = RETAIL_PLANS.find((p) => p.code === code);
  if (retail) {
    return {
      planCode: retail.code,
      verticalFamily: 'OKAPI_RETAIL',
      verticalCode: 'OKAPI_RETAIL',
      profileCode: retail.bbProfileCode,
      capabilities: stubSources(retail.code, retail.caps, retail.quotas),
      roadmapStatus: 'PLANNED_STUB',
      sellable: false,
    };
  }

  const hosp = HOSPITALITY_PLANS.find((p) => p.code === code);
  if (hosp) {
    return {
      planCode: hosp.code,
      verticalFamily: 'OKAPI_HOSPITALITY',
      verticalCode: 'OKAPI_HOSPITALITY',
      profileCode: hosp.bbProfileCode,
      capabilities: stubSources(hosp.code, hosp.caps, hosp.quotas),
      roadmapStatus: 'PLANNED_STUB',
      sellable: false,
    };
  }

  return null;
}

/** Snapshot package — même EntitlementSource[] que les plans (ex. PKG_REST_CAFE_CONTROLLED). */
export function commercialPackageEntitlementSnapshot(
  packageCode: string | null | undefined,
): CommercialPackageEntitlementSnapshot | null {
  const code = packageCode?.trim();
  if (!code) return null;

  if (code === RESTAURANT_CAFE_CONTROLLED_PACK.code) {
    return {
      packageCode: code,
      verticalFamily: 'OKAPI_RESTAURANT',
      verticalCode: 'OKAPI_RESTAURANT',
      profileCode: RESTAURANT_CAFE_CONTROLLED_PACK.bbProfileCode,
      capabilities: catalogSources(
        'PACKAGE',
        code,
        RESTAURANT_CAFE_CONTROLLED_PACK.caps,
        RESTAURANT_CAFE_CONTROLLED_PACK.quotas,
      ),
      sellable: false,
    };
  }

  return null;
}

export function entitlementSourcesForCommercialPlan(planCode: string): EntitlementSource[] {
  const snap = commercialPlanEntitlementSnapshot(planCode);
  if (snap) return snap.capabilities;
  return entitlementSourcesForBeachheadPlan(planCode);
}

/**
 * Extrait un code plan commercial (beachhead + stubs Retail/Hosp + Café contrôlé).
 * Enveloppe extractBeachheadPlanCode puis accepte tout code connu de commercialPlanEntitlementSnapshot.
 */
export function extractCommercialPlanCode(
  ...blobs: Array<Record<string, unknown> | null | undefined>
): string | null {
  const beachhead = extractBeachheadPlanCode(...blobs);
  if (beachhead) return beachhead;
  for (const blob of blobs) {
    if (!blob) continue;
    for (const key of ['planCode', 'plan_code', 'offerRef', 'commercialPlanCode'] as const) {
      const v = blob[key];
      if (typeof v === 'string' && v.trim() && commercialPlanEntitlementSnapshot(v.trim())) {
        return v.trim();
      }
    }
    const nested = blob.offerConfiguration;
    if (nested && typeof nested === 'object') {
      const found = extractCommercialPlanCode(nested as Record<string, unknown>);
      if (found) return found;
    }
  }
  return null;
}

/** Fail-closed: roadmap stubs / controlled must not be sold publicly. */
export function assertCommercialPlanSellableOrThrow(planCode: string): void {
  const snap = commercialPlanEntitlementSnapshot(planCode);
  if (!snap) {
    throw new Error(`VERTICAL_NOT_SELLABLE: unknown plan ${planCode}`);
  }
  if (!snap.sellable) {
    throw new Error(
      `VERTICAL_NOT_SELLABLE: ${planCode} is ${snap.roadmapStatus} (INTERNAL_ONLY / CONTROLLED until G11 PASS, doc 39).`,
    );
  }
}

export function profileCodeForVerticalOrFamily(
  verticalOrFamily: string | null | undefined,
): string | null {
  return (
    defaultProfileForVerticalCode(verticalOrFamily) ??
    beachheadProfileCodeForFamily(verticalOrFamily)
  );
}
