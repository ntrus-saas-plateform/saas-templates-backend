-- Demo commercial catalog rows removed. Preserve the billing policy schema extension.
ALTER TABLE edge_billing_policies
  DROP CONSTRAINT IF EXISTS edge_billing_policies_policy_type_check;
ALTER TABLE edge_billing_policies
  ADD CONSTRAINT edge_billing_policies_policy_type_check
  CHECK (policy_type IN ('DUNNING','ISSUE','PAYMENT','TAX','OTHER','PRICING'));
INSERT INTO schema_migrations (version) VALUES ('132_edge_rgom_okapi_restaurant_commercial_seed') ON CONFLICT DO NOTHING;
