-- Default product publication readiness profile (require PRIMARY backend binding).
-- Unblocks profile-driven evaluateProductReadiness without inventing PASS results.

INSERT INTO edge_readiness_profiles (
  id, code, name, product_type, deployment_mode, release_type, rules, version, status
)
SELECT
  gen_random_uuid(),
  'DEFAULT_PRODUCT_PUBLICATION',
  'Default product publication readiness',
  NULL,
  NULL,
  NULL,
  '{"requirePrimaryBackend": true}'::jsonb,
  1,
  'ACTIVE'
WHERE NOT EXISTS (
  SELECT 1 FROM edge_readiness_profiles WHERE code = 'DEFAULT_PRODUCT_PUBLICATION'
);

INSERT INTO schema_migrations (version)
VALUES ('153_edge_readiness_profile_default')
ON CONFLICT DO NOTHING;
