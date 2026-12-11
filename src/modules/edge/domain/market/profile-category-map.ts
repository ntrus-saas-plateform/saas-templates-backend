/**
 * Editorial category map by business profile CODE (adge-site editorial groups).
 * Used when metadata.category is absent.
 */

export const PROFILE_CATEGORY_IDS = [
  'pharmaceutical',
  'retail_commerce',
  'food_hospitality',
  'industry_operations',
  'professional_services',
  'specialized',
] as const;

export type ProfileCategoryId = (typeof PROFILE_CATEGORY_IDS)[number];

/** Static map matching adge-site editorial category assignments. */
export const PROFILE_CATEGORY_BY_CODE: Readonly<Record<string, ProfileCategoryId>> = {
  PHARMACY: 'pharmaceutical',
  WHOLESALE: 'pharmaceutical',
  DISTRIBUTION: 'pharmaceutical',
  COLD_CHAIN_DISTRIBUTION: 'pharmaceutical',

  GENERAL_COMMERCE: 'retail_commerce',
  RETAIL_STORE: 'retail_commerce',
  STATIONERY_BOOKSTORE: 'retail_commerce',
  COSMETICS_RETAIL: 'retail_commerce',
  BOUTIQUE: 'retail_commerce',
  GROCERY: 'retail_commerce',
  SUPERMARKET: 'retail_commerce',
  HARDWARE_BUILDING_SUPPLIES: 'retail_commerce',
  FOOD_RETAIL: 'retail_commerce',
  ELECTRONICS_RETAIL: 'retail_commerce',
  AUTO_PARTS: 'retail_commerce',
  OPTICAL_RETAIL: 'retail_commerce',
  JEWELRY_RETAIL: 'retail_commerce',
  TEXTILE_FABRIC_RETAIL: 'retail_commerce',
  FURNITURE_HOME_INTERIOR: 'retail_commerce',
  VEHICLE_DEALERSHIP: 'retail_commerce',

  CAFE: 'food_hospitality',
  RESTAURANT: 'food_hospitality',
  RESTAURANT_BAR: 'food_hospitality',
  HOTEL_HOSPITALITY: 'food_hospitality',
  LAUNDRY_DRY_CLEANING: 'food_hospitality',
  SALON_SPA_WELLNESS: 'food_hospitality',
  TRAVEL_AGENCY_TOUR_OPERATOR: 'food_hospitality',
  EVENT_VENUE_MANAGEMENT: 'food_hospitality',

  MANUFACTURING: 'industry_operations',
  CONSTRUCTION_PROJECTS: 'industry_operations',
  EQUIPMENT_RENTAL: 'industry_operations',
  AGRICULTURE_FARMING: 'industry_operations',
  AGRICULTURAL_COOPERATIVE: 'industry_operations',
  FIELD_SERVICE_MAINTENANCE: 'industry_operations',
  PRINTING_PACKAGING: 'industry_operations',
  IMPORT_EXPORT_TRADING: 'industry_operations',
  AUTO_SERVICE_CENTER: 'industry_operations',
  CAR_RENTAL: 'industry_operations',
  PROPERTY_MANAGEMENT: 'industry_operations',

  PROFESSIONAL_SERVICES: 'professional_services',
  PET_SERVICES: 'professional_services',

  FITNESS_GYM_CLUB: 'specialized',
  HEALTHCARE_CLINIC: 'specialized',
  DENTAL_CLINIC: 'specialized',
  MEDICAL_LABORATORY: 'specialized',
  VETERINARY_CLINIC: 'specialized',
  FUEL_STATION: 'specialized',
};

export type CategoryMetaPublic = {
  id: ProfileCategoryId;
  label: { en: string; fr: string; sw?: string };
  description: { en: string; fr: string; sw?: string };
};

export const PROFILE_CATEGORY_META: CategoryMetaPublic[] = [
  {
    id: 'pharmaceutical',
    label: {
      en: 'Pharmaceutical & distribution',
      fr: 'Pharmaceutique et distribution',
    },
    description: {
      en: 'Pharmacy, wholesale, and temperature-sensitive distribution activities.',
      fr: 'Pharmacie, commerce de gros et distribution sous contraintes de température.',
    },
  },
  {
    id: 'retail_commerce',
    label: {
      en: 'Retail & commerce',
      fr: 'Commerce de détail',
    },
    description: {
      en: 'Storefronts, specialty shops, and merchandise-led retail operations.',
      fr: 'Points de vente, commerces spécialisés et opérations axées sur la marchandise.',
    },
  },
  {
    id: 'food_hospitality',
    label: {
      en: 'Food & hospitality',
      fr: 'Restauration et hospitalité',
    },
    description: {
      en: 'Food service, lodging, personal care, travel, and venue activities.',
      fr: 'Restauration, hébergement, soins personnels, voyages et salles événementielles.',
    },
  },
  {
    id: 'industry_operations',
    label: {
      en: 'Industry & operations',
      fr: 'Industrie et opérations',
    },
    description: {
      en: 'Production, projects, field work, logistics trading, and asset operations.',
      fr: 'Production, chantiers, interventions terrain, négoce logistique et gestion d\'actifs.',
    },
  },
  {
    id: 'professional_services',
    label: {
      en: 'Professional services',
      fr: 'Services professionnels',
    },
    description: {
      en: 'Advisory practices and specialised client-service businesses.',
      fr: 'Cabinets de conseil et activités de service client spécialisées.',
    },
  },
  {
    id: 'specialized',
    label: {
      en: 'Specialised activities',
      fr: 'Activités spécialisées',
    },
    description: {
      en: 'Fitness, clinic administration, laboratory intake, and fuel retail.',
      fr: 'Fitness, administration de cliniques, accueil laboratoire et stations-service.',
    },
  },
];

const CATEGORY_SET = new Set<string>(PROFILE_CATEGORY_IDS);

export function isProfileCategoryId(value: string): value is ProfileCategoryId {
  return CATEGORY_SET.has(value);
}

export function resolveProfileCategory(
  code: string,
  metadata: Record<string, unknown>,
): ProfileCategoryId {
  if (typeof metadata.category === 'string' && isProfileCategoryId(metadata.category)) {
    return metadata.category;
  }
  const mapped = PROFILE_CATEGORY_BY_CODE[code.trim().toUpperCase()];
  if (mapped) return mapped;

  // Heuristics from code / vertical-ish tokens (fallback only).
  const needle = `${code} ${typeof metadata.vertical === 'string' ? metadata.vertical : ''} ${
    typeof metadata.industrySlug === 'string' ? metadata.industrySlug : ''
  }`.toLowerCase();
  if (/pharma|pharmacy|wholesale|distribution|cold.?chain/.test(needle)) {
    return 'pharmaceutical';
  }
  if (/restaurant|hotel|cafe|hospitality|salon|laundry|travel|venue/.test(needle)) {
    return 'food_hospitality';
  }
  if (
    /manufactur|construction|agricultur|field.?service|rental|import|export|property|print/.test(
      needle,
    )
  ) {
    return 'industry_operations';
  }
  if (/professional|pet.?service|advisory|consult/.test(needle)) {
    return 'professional_services';
  }
  if (/clinic|dental|lab|veterinary|fitness|gym|fuel/.test(needle)) {
    return 'specialized';
  }
  if (/retail|commerce|store|grocery|supermarket|boutique/.test(needle)) {
    return 'retail_commerce';
  }
  return 'specialized';
}
