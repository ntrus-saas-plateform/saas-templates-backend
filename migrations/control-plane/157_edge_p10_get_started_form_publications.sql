-- Migration 157: Public P10 acquisition form publications for get-started PreferApi.
-- Slugs align with adge-site lib/acquisition/form-slugs.ts.
-- Idempotent. Minimal schema definitions (full contracts remain available via from-contract API).

-- Shared minimal field set for get-started commercial requests
-- (email / company / contact / message + required consents).

WITH forms(code, name, public_slug, product_code, contract_code, schema_json) AS (
  VALUES
  (
    'pharmacy-retail',
    'Pharmacy retail get-started',
    'pharmacy-retail',
    'SYNTIX_PHARMA',
    'pharmacy.retail.v1',
    '{
      "fields": [
        {"key":"email","type":"email","required":true},
        {"key":"displayName","type":"string","required":true},
        {"key":"companyName","type":"string","required":true},
        {"key":"phone","type":"string","required":false},
        {"key":"sitesCount","type":"number","required":false},
        {"key":"message","type":"string","required":false}
      ],
      "requiredConsents": [
        {"purpose":"acquisition_processing","channel":"WEB","textVersion":"pharmacy.retail.v1.processing.2026-01","mandatory":true}
      ]
    }'::jsonb
  ),
  (
    'restaurant-hospitality',
    'Restaurant hospitality get-started',
    'restaurant-hospitality',
    'OKAPI_RESTAURANT',
    'restaurant.hospitality.v1',
    '{
      "fields": [
        {"key":"email","type":"email","required":true},
        {"key":"displayName","type":"string","required":true},
        {"key":"companyName","type":"string","required":true},
        {"key":"phone","type":"string","required":false},
        {"key":"sitesCount","type":"number","required":false},
        {"key":"message","type":"string","required":false}
      ],
      "requiredConsents": [
        {"purpose":"acquisition_processing","channel":"WEB","textVersion":"restaurant.hospitality.v1.processing.2026-01","mandatory":true}
      ]
    }'::jsonb
  ),
  (
    'retail-commerce',
    'Retail commerce get-started',
    'retail-commerce',
    NULL,
    'retail.commerce.v1',
    '{
      "fields": [
        {"key":"email","type":"email","required":true},
        {"key":"displayName","type":"string","required":true},
        {"key":"companyName","type":"string","required":true},
        {"key":"phone","type":"string","required":false},
        {"key":"sitesCount","type":"number","required":false},
        {"key":"message","type":"string","required":false}
      ],
      "requiredConsents": [
        {"purpose":"acquisition_processing","channel":"WEB","textVersion":"retail.commerce.v1.processing.2026-01","mandatory":true}
      ]
    }'::jsonb
  ),
  (
    'enterprise-deployment',
    'Enterprise deployment get-started',
    'enterprise-deployment',
    NULL,
    'enterprise.deployment.v1',
    '{
      "fields": [
        {"key":"email","type":"email","required":true},
        {"key":"displayName","type":"string","required":true},
        {"key":"companyName","type":"string","required":true},
        {"key":"phone","type":"string","required":false},
        {"key":"sitesCount","type":"number","required":false},
        {"key":"message","type":"string","required":false}
      ],
      "requiredConsents": [
        {"purpose":"acquisition_processing","channel":"WEB","textVersion":"enterprise.deployment.v1.processing.2026-01","mandatory":true}
      ]
    }'::jsonb
  ),
  (
    'get-started-business',
    'Get-started business default',
    'get-started-business',
    NULL,
    'get-started.business.v1',
    '{
      "fields": [
        {"key":"email","type":"email","required":true},
        {"key":"displayName","type":"string","required":true},
        {"key":"companyName","type":"string","required":true},
        {"key":"phone","type":"string","required":false},
        {"key":"activityId","type":"string","required":false},
        {"key":"profileSlug","type":"string","required":false},
        {"key":"selectedProducts","type":"string","required":false},
        {"key":"message","type":"string","required":false}
      ],
      "requiredConsents": [
        {"purpose":"acquisition_processing","channel":"WEB","textVersion":"get-started.business.v1.processing.2026-01","mandatory":true}
      ]
    }'::jsonb
  )
),
ins_schemas AS (
  INSERT INTO edge_p10_form_schemas (
    code, name, description, status, product_id, metadata, created_by, updated_by
  )
  SELECT
    f.code,
    f.name,
    'Get-started PUBLIC_WEB form — PreferApi for adge-site',
    'ACTIVE',
    p.id,
    jsonb_build_object(
      'contractCode', f.contract_code,
      'source', 'migration-157',
      'channel', 'PUBLIC_WEB'
    ),
    'migration-157',
    'migration-157'
  FROM forms f
  LEFT JOIN edge_products p ON f.product_code IS NOT NULL AND upper(p.code) = f.product_code
  WHERE NOT EXISTS (
    SELECT 1 FROM edge_p10_form_schemas s WHERE s.code = f.code
  )
  RETURNING id, code
),
all_schemas AS (
  SELECT id, code FROM ins_schemas
  UNION ALL
  SELECT s.id, s.code
  FROM edge_p10_form_schemas s
  JOIN forms f ON f.code = s.code
),
ins_versions AS (
  INSERT INTO edge_p10_form_versions (
    form_schema_id, version_number, schema_definition, condition_rules,
    status, published_at, published_by, immutable_after_publish, metadata, created_by
  )
  SELECT
    a.id,
    1,
    f.schema_json,
    '[]'::jsonb,
    'PUBLISHED',
    NOW(),
    'migration-157',
    TRUE,
    jsonb_build_object('contractCode', f.contract_code, 'source', 'migration-157'),
    'migration-157'
  FROM all_schemas a
  JOIN forms f ON f.code = a.code
  WHERE NOT EXISTS (
    SELECT 1
    FROM edge_p10_form_versions v
    WHERE v.form_schema_id = a.id AND v.version_number = 1
  )
  RETURNING id, form_schema_id
),
all_versions AS (
  SELECT id, form_schema_id FROM ins_versions
  UNION ALL
  SELECT v.id, v.form_schema_id
  FROM edge_p10_form_versions v
  JOIN all_schemas a ON a.id = v.form_schema_id
  WHERE v.version_number = 1
),
link_current AS (
  UPDATE edge_p10_form_schemas s
  SET current_published_version_id = v.id,
      updated_at = NOW(),
      updated_by = 'migration-157'
  FROM all_versions v
  WHERE s.id = v.form_schema_id
    AND (s.current_published_version_id IS DISTINCT FROM v.id)
  RETURNING s.id
)
INSERT INTO edge_p10_form_publications (
  form_schema_id, form_version_id, channel, public_slug, status,
  published_at, published_by, metadata
)
SELECT
  a.id,
  v.id,
  'PUBLIC_WEB',
  f.public_slug,
  'ACTIVE',
  NOW(),
  'migration-157',
  jsonb_build_object('contractCode', f.contract_code, 'source', 'migration-157')
FROM forms f
JOIN all_schemas a ON a.code = f.code
JOIN all_versions v ON v.form_schema_id = a.id
WHERE NOT EXISTS (
  SELECT 1
  FROM edge_p10_form_publications p
  WHERE p.public_slug = f.public_slug
);
