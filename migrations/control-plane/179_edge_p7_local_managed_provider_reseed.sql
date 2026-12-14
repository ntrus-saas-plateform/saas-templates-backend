-- Migration 179: re-seed the local-managed infrastructure provider (idempotent).
-- 101 seeded it, but databases where the row was removed left P7.6 without any
-- provider: every resource plan failed with provider-not-found. Admin connections
-- are NOT stored here — they come from the secret manager (Vault) at runtime.

INSERT INTO edge_p7_infrastructure_providers (
  code, name, provider_version, provider_kind, operational_status,
  capabilities, supported_regions, supported_resource_types, supported_database_engines
) VALUES (
  'local-managed-v1',
  'Local Managed Infrastructure Provider',
  '1.0.0',
  'LOCAL_MANAGED',
  'ACTIVE',
  '{
    "encryption": true,
    "backup": true,
    "restore": true,
    "highAvailability": false,
    "privateNetworking": true,
    "tlsRequired": true,
    "operations": [
      "validate_plan","provision_network","provision_storage",
      "provision_database","configure_security","create_credentials",
      "verify_connectivity","verify_isolation","configure_backup",
      "verify_backup_policy","reconcile","deprovision"
    ]
  }'::jsonb,
  '["local","lab"]'::jsonb,
  '["NETWORK","STORAGE","DATABASE","COMPUTE"]'::jsonb,
  '["POSTGRESQL","MONGODB","SURREALDB"]'::jsonb
)
ON CONFLICT (code) DO NOTHING;
