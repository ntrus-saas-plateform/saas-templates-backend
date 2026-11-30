-- Migration 158: PUBLISHED experience applications for get-started marketing catalog.
-- Appears under pharmacy / restaurant activities via product↔profile compat (156).
-- Idempotent. Minimal manifests — no invented prices/secrets.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Pharmacy apps (SYNTIX_PHARMA)
WITH products AS (
  SELECT id, upper(code) AS code FROM edge_products
  WHERE upper(code) IN ('SYNTIX_PHARMA', 'OKAPI_RESTAURANT')
),
apps(code, name, description, product_code, application_kind, metadata) AS (
  VALUES
  (
    'syntix-pos',
    'Syntix POS',
    'Point of sale application for pharmacy retail counters',
    'SYNTIX_PHARMA',
    'POS',
    '{"slug":"syntix-pos","family":"sales_pos","source":"migration-158"}'::jsonb
  ),
  (
    'syntix-ops',
    'Syntix Operations',
    'Back-office operations for pharmacy inventory and purchasing',
    'SYNTIX_PHARMA',
    'OPERATIONS',
    '{"slug":"syntix-ops","family":"operations","source":"migration-158"}'::jsonb
  ),
  (
    'okapi-restaurant-pos',
    'Okapi Restaurant POS',
    'Front-of-house POS for restaurants and bars',
    'OKAPI_RESTAURANT',
    'POS',
    '{"slug":"okapi-restaurant-pos","family":"sales_pos","source":"migration-158"}'::jsonb
  ),
  (
    'okapi-restaurant-ops',
    'Okapi Restaurant Operations',
    'Kitchen and operations application for restaurants',
    'OKAPI_RESTAURANT',
    'OPERATIONS',
    '{"slug":"okapi-restaurant-ops","family":"operations","source":"migration-158"}'::jsonb
  ),
  (
    'okapi-restaurant-kitchen',
    'Okapi Kitchen Display',
    'Kitchen service display for restaurant operations',
    'OKAPI_RESTAURANT',
    'DISPLAY',
    '{"slug":"okapi-restaurant-kitchen","family":"kitchen_service","source":"migration-158"}'::jsonb
  )
),
ins_apps AS (
  INSERT INTO edge_p7_experience_applications (
    code, name, description, product_id, application_kind, experience_profile_id,
    application_status, latest_version, metadata, created_by, updated_by, version
  )
  SELECT
    a.code,
    a.name,
    a.description,
    p.id,
    a.application_kind,
    NULL,
    'PUBLISHED',
    1,
    a.metadata,
    'migration-158',
    'migration-158',
    1
  FROM apps a
  JOIN products p ON p.code = a.product_code
  WHERE NOT EXISTS (
    SELECT 1 FROM edge_p7_experience_applications x WHERE x.code = a.code
  )
  RETURNING id, code
),
all_apps AS (
  SELECT id, code FROM ins_apps
  UNION ALL
  SELECT x.id, x.code
  FROM edge_p7_experience_applications x
  JOIN apps a ON a.code = x.code
),
upd_existing AS (
  UPDATE edge_p7_experience_applications x
  SET
    name = a.name,
    description = a.description,
    product_id = p.id,
    application_kind = a.application_kind,
    application_status = 'PUBLISHED',
    latest_version = GREATEST(x.latest_version, 1),
    metadata = COALESCE(x.metadata, '{}'::jsonb) || a.metadata,
    updated_by = 'migration-158',
    updated_at = NOW()
  FROM apps a
  JOIN products p ON p.code = a.product_code
  WHERE x.code = a.code
  RETURNING x.id
)
INSERT INTO edge_p7_experience_application_versions (
  application_id, version_number, product_version, runtime_version,
  api_compatibility_version, deployment_profile_code, configuration_bundle_code,
  entitlement_snapshot_version, manifest, checksum, status, published_at, created_by
)
SELECT
  aa.id,
  1,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  '{"channels":[],"modules":[],"source":"migration-158"}'::jsonb,
  encode(digest(aa.code || ':get-started-v1', 'sha256'), 'hex'),
  'PUBLISHED',
  NOW(),
  'migration-158'
FROM all_apps aa
WHERE NOT EXISTS (
  SELECT 1
  FROM edge_p7_experience_application_versions v
  WHERE v.application_id = aa.id AND v.version_number = 1
);
