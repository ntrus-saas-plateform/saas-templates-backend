-- UX-05-AUDIT ops follow-on: document dual-mode semantics for edge_p9_operational_exceptions.vertical_id.
-- Legacy rows with vertical_id IS NULL remain platform-wide (Global Console only in Work Hub).
-- Safe no-op backfill: do NOT invent vertical ownership from free-text scope.

COMMENT ON COLUMN edge_p9_operational_exceptions.vertical_id IS
  'Vertical/Product Workspace scope. NULL = platform-wide / legacy (excluded from workspace-scoped lists).';

-- Ensure index from migration 150 exists even if applied out-of-order.
CREATE INDEX IF NOT EXISTS idx_edge_p9_operational_exceptions_vertical
  ON edge_p9_operational_exceptions (vertical_id, status, expires_at)
  WHERE vertical_id IS NOT NULL;
