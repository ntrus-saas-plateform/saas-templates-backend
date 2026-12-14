-- Migration 182: a tenant owns 1..N Keycloak organizations in the shared realm
-- (bounded by its plan: entitlements.quotas.max_organizations). Exactly one is primary,
-- and a Keycloak organization can never be registered for two tenants.
ALTER TABLE edge_p7_keycloak_organizations
  ADD COLUMN IF NOT EXISTS is_primary BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE edge_p7_keycloak_organizations SET is_primary = TRUE WHERE is_primary = FALSE;
ALTER TABLE edge_p7_keycloak_organizations
  DROP CONSTRAINT IF EXISTS edge_p7_keycloak_orgs_topology_key;
CREATE UNIQUE INDEX IF NOT EXISTS edge_p7_keycloak_orgs_primary_key
  ON edge_p7_keycloak_organizations (topology_id) WHERE is_primary;
CREATE INDEX IF NOT EXISTS idx_edge_p7_keycloak_orgs_topology
  ON edge_p7_keycloak_organizations (topology_id);
CREATE UNIQUE INDEX IF NOT EXISTS edge_p7_keycloak_orgs_external_key
  ON edge_p7_keycloak_organizations (realm_id, external_organization_id)
  WHERE external_organization_id IS NOT NULL;
