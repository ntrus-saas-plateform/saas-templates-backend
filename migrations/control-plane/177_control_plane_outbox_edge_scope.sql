-- Migration 177: control-plane outbox must accept Edge control-plane scoped events.
--
-- Edge domains (P5 commercial, P6 billing, P7 provisioning, sales, marketing) enqueue
-- with tenant scope 'edge-control-plane' (not a platform tenant UUID). Since 021 the
-- column was UUID + FK tenants(id), so EVERY Edge transactional write that emits an
-- integration event failed with 22P02 against a real database (unit tests mock the
-- outbox). Scope becomes an opaque key; platform tenant rows keep their UUID text.

ALTER TABLE control_plane_outbox_events
  DROP CONSTRAINT IF EXISTS control_plane_outbox_events_tenant_id_fkey;

ALTER TABLE control_plane_outbox_events
  ALTER COLUMN tenant_id TYPE VARCHAR(128) USING tenant_id::text;

ALTER TABLE control_plane_outbox_events
  DROP CONSTRAINT IF EXISTS control_plane_outbox_events_scope_format;
ALTER TABLE control_plane_outbox_events
  ADD CONSTRAINT control_plane_outbox_events_scope_format
  CHECK (tenant_id ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$');

