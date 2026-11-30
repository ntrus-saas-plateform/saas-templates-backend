-- Migration 156: Get-started marketing catalog metadata + profile↔product compatibilities.
-- Idempotent. No invented prices. Enables GET /edge/acquisition/public/get-started-catalog enrichment.

-- ---------------------------------------------------------------------------
-- 1) Marketing slug aliases on beachhead products (site uses restaurant, not okapi-restaurant)
-- ---------------------------------------------------------------------------
UPDATE edge_products
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'marketingSlug', 'restaurant',
  'hasPricing', true,
  'configurable', true
),
updated_at = NOW()
WHERE upper(code) = 'OKAPI_RESTAURANT';

UPDATE edge_products
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'hasPricing', true,
  'configurable', true
),
updated_at = NOW()
WHERE upper(code) = 'SYNTIX_PHARMA';

-- ---------------------------------------------------------------------------
-- 2) Get-started activity metadata on representative profiles
--    metadata.slug must match site activity-seeds profileSlug values.
-- ---------------------------------------------------------------------------
UPDATE edge_business_profile_templates
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "slug": "pharmacy",
  "getStarted": true,
  "commercialAvailability": "pilot",
  "labels": {"en": "Pharmacy", "fr": "Pharmacie", "sw": "Duka la dawa"},
  "headline": {
    "en": "Run your pharmacy with Syntix",
    "fr": "Gérez votre pharmacie avec Syntix",
    "sw": "Endesha duka la dawa na Syntix"
  },
  "getStartedActivity": {
    "enabled": true,
    "id": "pharmacy",
    "sortOrder": 10,
    "labels": {"en": "Pharmacy", "fr": "Pharmacie", "sw": "Duka la dawa"}
  }
}'::jsonb,
updated_at = NOW()
WHERE code = 'INDEPENDENT_RETAIL_PHARMACY';

UPDATE edge_business_profile_templates
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "slug": "restaurant",
  "getStarted": true,
  "commercialAvailability": "planned",
  "labels": {
    "en": "Restaurant / Restaurant bar",
    "fr": "Restaurant / Restaurant bar",
    "sw": "Mgahawa / Mgahawa-baa"
  },
  "headline": {
    "en": "Run your restaurant operations",
    "fr": "Pilotez les opérations de votre restaurant",
    "sw": "Endesha shughuli za mgahawa"
  },
  "getStartedActivity": {
    "enabled": true,
    "id": "restaurant",
    "sortOrder": 20,
    "labels": {
      "en": "Restaurant / Restaurant bar",
      "fr": "Restaurant / Restaurant bar",
      "sw": "Mgahawa / Mgahawa-baa"
    }
  }
}'::jsonb,
updated_at = NOW()
WHERE code = 'INDEPENDENT_RESTAURANT';

UPDATE edge_business_profile_templates
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "slug": "supermarket",
  "getStarted": true,
  "commercialAvailability": "planned",
  "labels": {
    "en": "Supermarket / Grocery",
    "fr": "Supermarché / Épicerie",
    "sw": "Supermarket / Duka la vyakula"
  },
  "headline": {
    "en": "Retail grocery operations",
    "fr": "Opérations supermarché / épicerie",
    "sw": "Shughuli za supermarket"
  },
  "getStartedActivity": {
    "enabled": true,
    "id": "supermarket",
    "sortOrder": 40,
    "labels": {
      "en": "Supermarket / Grocery",
      "fr": "Supermarché / Épicerie",
      "sw": "Supermarket / Duka la vyakula"
    }
  }
}'::jsonb,
updated_at = NOW()
WHERE code = 'SUPERMARKET';

UPDATE edge_business_profile_templates
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "slug": "hotel-hospitality",
  "getStarted": true,
  "commercialAvailability": "planned",
  "labels": {
    "en": "Hotel / Hospitality",
    "fr": "Hôtel / Hébergement",
    "sw": "Hoteli / Ukarimu"
  },
  "headline": {
    "en": "Hospitality operations",
    "fr": "Opérations hôtelières",
    "sw": "Shughuli za hoteli"
  },
  "getStartedActivity": {
    "enabled": true,
    "id": "hotel",
    "sortOrder": 60,
    "labels": {
      "en": "Hotel / Hospitality",
      "fr": "Hôtel / Hébergement",
      "sw": "Hoteli / Ukarimu"
    }
  }
}'::jsonb,
updated_at = NOW()
WHERE code IN ('HOTEL_HOSPITALITY', 'HOTEL');

-- Wholesale chip → pharmaceutical wholesaler (beachhead exists)
UPDATE edge_business_profile_templates
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "slug": "wholesale",
  "getStarted": true,
  "commercialAvailability": "pilot",
  "labels": {
    "en": "Wholesale / Distribution",
    "fr": "Grossiste / Distribution",
    "sw": "Jumla / Usambazaji"
  },
  "headline": {
    "en": "Wholesale and distribution control",
    "fr": "Pilotage grossiste et distribution",
    "sw": "Udhibiti wa jumla na usambazaji"
  },
  "getStartedActivity": {
    "enabled": true,
    "id": "wholesale",
    "sortOrder": 50,
    "labels": {
      "en": "Wholesale / Distribution",
      "fr": "Grossiste / Distribution",
      "sw": "Jumla / Usambazaji"
    }
  }
}'::jsonb,
updated_at = NOW()
WHERE code = 'PHARMACEUTICAL_WHOLESALER';

-- Retail store chip → BOUTIQUE when present, else FOOD_RETAIL
UPDATE edge_business_profile_templates
SET metadata = COALESCE(metadata, '{}'::jsonb) || '{
  "slug": "retail-store",
  "getStarted": true,
  "commercialAvailability": "planned",
  "labels": {
    "en": "Retail store",
    "fr": "Commerce de détail",
    "sw": "Duka la rejareja"
  },
  "headline": {
    "en": "Retail store operations",
    "fr": "Opérations commerce de détail",
    "sw": "Shughuli za duka"
  },
  "getStartedActivity": {
    "enabled": true,
    "id": "retail",
    "sortOrder": 30,
    "labels": {
      "en": "Retail store",
      "fr": "Commerce de détail",
      "sw": "Duka la rejareja"
    }
  }
}'::jsonb,
updated_at = NOW()
WHERE code = 'BOUTIQUE'
   OR (code = 'FOOD_RETAIL' AND NOT EXISTS (
        SELECT 1 FROM edge_business_profile_templates WHERE code = 'BOUTIQUE'
      ));

-- ---------------------------------------------------------------------------
-- 3) Lightweight get-started profiles for chips without RGOM templates yet
-- ---------------------------------------------------------------------------
INSERT INTO edge_verticals (code, slug, display_name, status)
SELECT v.code, v.slug, v.name, 'ACTIVE'
FROM (VALUES
  ('GENERAL', 'general', 'General')
) AS v(code, slug, name)
WHERE NOT EXISTS (SELECT 1 FROM edge_verticals x WHERE x.code = v.code);

INSERT INTO edge_business_profile_templates (
  code, name, description, vertical_id, status, metadata
)
SELECT
  p.code,
  p.name,
  p.description,
  v.id,
  'ACTIVE',
  p.metadata::jsonb
FROM edge_verticals v
CROSS JOIN (VALUES
  (
    'GS_CONSTRUCTION_PROJECTS',
    'Construction / Works',
    'Get-started marketing profile — construction projects',
    '{
      "slug": "construction-projects",
      "getStarted": true,
      "commercialAvailability": "planned",
      "labels": {"en": "Construction / Works", "fr": "Construction / Travaux", "sw": "Ujenzi / Kazi"},
      "headline": {"en": "Construction project operations", "fr": "Opérations chantiers", "sw": "Shughuli za ujenzi"},
      "getStartedActivity": {
        "enabled": true,
        "id": "construction",
        "sortOrder": 70,
        "labels": {"en": "Construction / Works", "fr": "Construction / Travaux", "sw": "Ujenzi / Kazi"}
      }
    }'
  ),
  (
    'GS_AGRICULTURE_FARMING',
    'Agriculture',
    'Get-started marketing profile — agriculture',
    '{
      "slug": "agriculture-farming",
      "getStarted": true,
      "commercialAvailability": "planned",
      "labels": {"en": "Agriculture", "fr": "Agriculture", "sw": "Kilimo"},
      "headline": {"en": "Agriculture operations", "fr": "Opérations agricoles", "sw": "Shughuli za kilimo"},
      "getStartedActivity": {
        "enabled": true,
        "id": "agriculture",
        "sortOrder": 80,
        "labels": {"en": "Agriculture", "fr": "Agriculture", "sw": "Kilimo"}
      }
    }'
  ),
  (
    'GS_PROFESSIONAL_SERVICES',
    'Professional services',
    'Get-started marketing profile — professional services',
    '{
      "slug": "professional-services",
      "getStarted": true,
      "commercialAvailability": "planned",
      "labels": {"en": "Professional services", "fr": "Services professionnels", "sw": "Huduma za kitaalamu"},
      "headline": {"en": "Professional services operations", "fr": "Opérations services professionnels", "sw": "Huduma za kitaalamu"},
      "getStartedActivity": {
        "enabled": true,
        "id": "professional",
        "sortOrder": 90,
        "labels": {"en": "Professional services", "fr": "Services professionnels", "sw": "Huduma za kitaalamu"}
      }
    }'
  )
) AS p(code, name, description, metadata)
WHERE v.code = 'GENERAL'
  AND NOT EXISTS (
    SELECT 1 FROM edge_business_profile_templates t WHERE t.code = p.code
  );

-- ---------------------------------------------------------------------------
-- 4) Product ↔ profile compatibilities (required for wizard product cards)
-- ---------------------------------------------------------------------------
INSERT INTO edge_product_compatibilities (
  product_id, product_version_id, target_type, target_id, status, justification, restrictions, evidence
)
SELECT
  p.id,
  NULL,
  'PROFILE',
  t.id,
  'COMPATIBLE',
  'Get-started beachhead compatibility',
  '{}'::jsonb,
  '{"source":"migration-156"}'::jsonb
FROM edge_products p
JOIN edge_business_profile_templates t ON t.code = ANY (ARRAY[
  'INDEPENDENT_RETAIL_PHARMACY',
  'MULTI_BRANCH_PHARMACY_GROUP',
  'PHARMACEUTICAL_WHOLESALER',
  'PHARMACEUTICAL_DISTRIBUTOR'
])
WHERE upper(p.code) = 'SYNTIX_PHARMA'
  AND NOT EXISTS (
    SELECT 1
    FROM edge_product_compatibilities c
    WHERE c.product_id = p.id
      AND c.target_type = 'PROFILE'
      AND c.target_id = t.id
  );

INSERT INTO edge_product_compatibilities (
  product_id, product_version_id, target_type, target_id, status, justification, restrictions, evidence
)
SELECT
  p.id,
  NULL,
  'PROFILE',
  t.id,
  'COMPATIBLE',
  'Get-started beachhead compatibility',
  '{}'::jsonb,
  '{"source":"migration-156"}'::jsonb
FROM edge_products p
JOIN edge_business_profile_templates t ON t.code = ANY (ARRAY[
  'INDEPENDENT_RESTAURANT',
  'MULTI_SITE_RESTAURANT',
  'QSR_RESTAURANT'
])
WHERE upper(p.code) = 'OKAPI_RESTAURANT'
  AND NOT EXISTS (
    SELECT 1
    FROM edge_product_compatibilities c
    WHERE c.product_id = p.id
      AND c.target_type = 'PROFILE'
      AND c.target_id = t.id
  );

-- ---------------------------------------------------------------------------
-- 5) Package metadata for marketing PreferApi (profileSlugs + tiers)
-- ---------------------------------------------------------------------------
UPDATE edge_solution_packages
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'slug', 'retail-pharmacy',
  'marketingCode', 'SYNTIX_RETAIL_PHARMACY',
  'recommendedPlanTier', 'professional',
  'profileSlugs', jsonb_build_array('pharmacy'),
  'suggestedAddOnCodes', jsonb_build_array('ADDON_ADVANCED_ANALYTICS', 'ADDON_EXTRA_WAREHOUSE')
),
updated_at = NOW()
WHERE code = 'PKG_RETAIL_PHARMACY';

UPDATE edge_solution_packages
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'slug', 'pharmacy-chain',
  'marketingCode', 'SYNTIX_PHARMACY_CHAIN',
  'recommendedPlanTier', 'business',
  'profileSlugs', jsonb_build_array('pharmacy'),
  'suggestedAddOnCodes', jsonb_build_array('ADDON_ADVANCED_ANALYTICS', 'ADDON_API_CAPACITY', 'ADDON_EXTRA_WAREHOUSE')
),
updated_at = NOW()
WHERE code = 'PKG_PHARMACY_CHAIN';

UPDATE edge_solution_packages
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'slug', 'wholesale',
  'marketingCode', 'SYNTIX_WHOLESALE',
  'recommendedPlanTier', 'business',
  'profileSlugs', jsonb_build_array('wholesale'),
  'suggestedAddOnCodes', jsonb_build_array('ADDON_EXTRA_WAREHOUSE', 'ADDON_API_CAPACITY')
),
updated_at = NOW()
WHERE code = 'PKG_WHOLESALE';

UPDATE edge_solution_packages
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'slug', 'distribution',
  'marketingCode', 'SYNTIX_DISTRIBUTION',
  'recommendedPlanTier', 'enterprise',
  'profileSlugs', jsonb_build_array('wholesale'),
  'suggestedAddOnCodes', jsonb_build_array('ADDON_API_CAPACITY', 'ADDON_ADVANCED_ANALYTICS')
),
updated_at = NOW()
WHERE code = 'PKG_DISTRIBUTION';

-- Restaurant packages (codes from 132)
UPDATE edge_solution_packages pkg
SET metadata = COALESCE(pkg.metadata, '{}'::jsonb) || jsonb_build_object(
  'slug', lower(replace(pkg.code, 'PKG_', '')),
  'recommendedPlanTier', 'professional',
  'profileSlugs', jsonb_build_array('restaurant'),
  'suggestedAddOnCodes', jsonb_build_array()
),
updated_at = NOW()
WHERE pkg.product_id IN (SELECT id FROM edge_products WHERE upper(code) = 'OKAPI_RESTAURANT')
  AND (pkg.metadata->>'profileSlugs') IS NULL;

-- Addon marketing codes aligned with site commercial-addons
UPDATE edge_commercial_addons
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'marketingCode', 'ADDITIONAL_WAREHOUSE',
  'pricingMethod', 'per_unit'
),
updated_at = NOW()
WHERE code = 'ADDON_EXTRA_WAREHOUSE';

UPDATE edge_commercial_addons
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'marketingCode', 'API_CAPACITY',
  'pricingMethod', 'quote'
),
updated_at = NOW()
WHERE code = 'ADDON_API_CAPACITY';

UPDATE edge_commercial_addons
SET metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object(
  'marketingCode', 'ADVANCED_ANALYTICS',
  'pricingMethod', 'quote'
),
updated_at = NOW()
WHERE code = 'ADDON_ADVANCED_ANALYTICS';
