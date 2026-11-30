-- UX-05-AUDIT P0: workspace-scope operational exceptions (Vertical = Product = Workspace).
-- Nullable for legacy rows; workspace list filters require vertical_id = :verticalId.

ALTER TABLE edge_p9_operational_exceptions
  ADD COLUMN IF NOT EXISTS vertical_id UUID;

CREATE INDEX IF NOT EXISTS idx_edge_p9_operational_exceptions_vertical
  ON edge_p9_operational_exceptions (vertical_id, status, expires_at)
  WHERE vertical_id IS NOT NULL;

COMMENT ON COLUMN edge_p9_operational_exceptions.vertical_id IS
  'Optional Vertical/Product Workspace scope. NULL = platform-wide / legacy.';
