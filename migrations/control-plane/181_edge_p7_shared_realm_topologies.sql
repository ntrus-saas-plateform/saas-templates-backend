-- Migration 181: several tenant topologies may share one Keycloak realm
-- (SHARED_REALM_ORGANIZATIONS). They then share its issuer, so issuer is no longer
-- unique per topology. Realm names stay unique (edge_p7_keycloak_realms_name_key) and
-- each topology still has one OIDC configuration (edge_p7_keycloak_oidc_topology_key).
ALTER TABLE edge_p7_keycloak_oidc_configurations
  DROP CONSTRAINT IF EXISTS edge_p7_keycloak_oidc_issuer_key;
CREATE INDEX IF NOT EXISTS idx_edge_p7_keycloak_oidc_issuer
  ON edge_p7_keycloak_oidc_configurations (issuer);
