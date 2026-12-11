ALTER TABLE edge_service_identities
  ADD COLUMN IF NOT EXISTS resource_scopes JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE edge_service_identities
  ADD CONSTRAINT edge_service_identities_resource_scopes_array
  CHECK (jsonb_typeof(resource_scopes) = 'array');
