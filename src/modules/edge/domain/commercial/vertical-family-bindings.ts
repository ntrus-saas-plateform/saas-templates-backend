/**
 * ADR-021 / ADR-055 — Edge vertical code ↔ BB vertical family ↔ default profile.
 * Source for provision payload.profile_code and EDGE_VERTICAL_PROFILE_BINDINGS_JSON.
 */

export type EdgeVerticalFamily =
  | 'SYNTIX_PHARMA'
  | 'OKAPI_RESTAURANT'
  | 'OKAPI_RETAIL'
  | 'OKAPI_HOSPITALITY'
  | 'OKAPI_OTHER';

export type VerticalFamilyBinding = {
  readonly verticalCode: string;
  readonly verticalFamily: EdgeVerticalFamily;
  readonly defaultProfileCode: string;
  readonly profiles: readonly string[];
  readonly roadmapStatus: 'BEACHHEAD_AVAILABLE' | 'PLANNED' | 'CONTROLLED' | 'BLOCKED';
  readonly commercialAvailability: 'AVAILABLE' | 'INTERNAL_ONLY' | 'CONTROLLED_ROLLOUT' | 'UNAVAILABLE';
};

export const EDGE_VERTICAL_FAMILY_BINDINGS: readonly VerticalFamilyBinding[] = Object.freeze([
  {
    verticalCode: 'SYNTIX_PHARMA',
    verticalFamily: 'SYNTIX_PHARMA',
    defaultProfileCode: 'PHARMACY',
    profiles: ['PHARMACY', 'WHOLESALE', 'DISTRIBUTION'],
    roadmapStatus: 'BEACHHEAD_AVAILABLE',
    commercialAvailability: 'AVAILABLE',
  },
  {
    verticalCode: 'OKAPI_RESTAURANT',
    verticalFamily: 'OKAPI_RESTAURANT',
    defaultProfileCode: 'RESTAURANT',
    profiles: ['RESTAURANT', 'CAFE'],
    roadmapStatus: 'BEACHHEAD_AVAILABLE',
    commercialAvailability: 'AVAILABLE',
  },
  {
    verticalCode: 'OKAPI_RETAIL',
    verticalFamily: 'OKAPI_RETAIL',
    defaultProfileCode: 'SUPERMARKET',
    profiles: [
      'SUPERMARKET',
      'GROCERY',
      'FOOD_RETAIL',
      'BOUTIQUE',
      'ELECTRONICS_RETAIL',
      'HARDWARE_BUILDING_SUPPLIES',
      'AUTO_PARTS',
      'OPTICAL_RETAIL',
      'JEWELRY_RETAIL',
      'TEXTILE_FABRIC_RETAIL',
    ],
    roadmapStatus: 'PLANNED',
    commercialAvailability: 'INTERNAL_ONLY',
  },
  {
    verticalCode: 'OKAPI_HOSPITALITY',
    verticalFamily: 'OKAPI_HOSPITALITY',
    defaultProfileCode: 'HOTEL_HOSPITALITY',
    profiles: ['HOTEL_HOSPITALITY'],
    roadmapStatus: 'PLANNED',
    commercialAvailability: 'INTERNAL_ONLY',
  },
  {
    verticalCode: 'OKAPI_MANUFACTURING',
    verticalFamily: 'OKAPI_OTHER',
    defaultProfileCode: 'MANUFACTURING',
    profiles: ['MANUFACTURING'],
    roadmapStatus: 'PLANNED',
    commercialAvailability: 'INTERNAL_ONLY',
  },
  {
    verticalCode: 'OKAPI_EQUIPMENT_RENTAL',
    verticalFamily: 'OKAPI_OTHER',
    defaultProfileCode: 'EQUIPMENT_RENTAL',
    profiles: ['EQUIPMENT_RENTAL'],
    roadmapStatus: 'PLANNED',
    commercialAvailability: 'INTERNAL_ONLY',
  },
]);

export function bindingForVerticalCode(verticalCode: string | null | undefined): VerticalFamilyBinding | null {
  const code = verticalCode?.trim().toUpperCase();
  if (!code) return null;
  return (
    EDGE_VERTICAL_FAMILY_BINDINGS.find((b) => b.verticalCode.toUpperCase() === code) ?? null
  );
}

export function defaultProfileForVerticalCode(verticalCode: string | null | undefined): string | null {
  return bindingForVerticalCode(verticalCode)?.defaultProfileCode ?? null;
}

/** JSON for BB env EDGE_VERTICAL_PROFILE_BINDINGS_JSON */
export function toBbVerticalProfileBindingsJson(
  bindings: readonly VerticalFamilyBinding[] = EDGE_VERTICAL_FAMILY_BINDINGS,
): string {
  return JSON.stringify(
    bindings.map((b) => ({
      verticalCode: b.verticalCode,
      profileCode: b.defaultProfileCode,
      platformId: b.verticalFamily,
    })),
  );
}

export function assertSellableOrThrow(binding: VerticalFamilyBinding): void {
  if (binding.commercialAvailability === 'AVAILABLE') return;
  if (binding.commercialAvailability === 'CONTROLLED_ROLLOUT') return;
  throw new Error(
    `VERTICAL_NOT_SELLABLE: ${binding.verticalCode} is ${binding.commercialAvailability} (roadmap=${binding.roadmapStatus}). G11 required (doc 39).`,
  );
}
