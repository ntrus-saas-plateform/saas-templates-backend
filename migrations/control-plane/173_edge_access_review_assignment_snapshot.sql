ALTER TABLE edge_access_review_items
  ADD COLUMN IF NOT EXISTS assignment_ids JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE edge_access_review_items i
SET assignment_ids = COALESCE((
  SELECT jsonb_agg(a.id::text ORDER BY a.id)
  FROM edge_role_assignments a
  JOIN edge_roles r ON r.id = a.role_id AND r.is_active = true
  WHERE a.administrator_id = i.administrator_id
    AND a.role_id::text IN (
      SELECT jsonb_array_elements_text(i.role_ids)
    )
    AND a.revoked_at IS NULL
    AND (a.expires_at IS NULL OR a.expires_at > NOW())
), '[]'::jsonb)
WHERE i.decision = 'PENDING'
  AND i.assignment_ids = '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_edge_role_assignments_active_admin_role
  ON edge_role_assignments (administrator_id, role_id, expires_at)
  WHERE revoked_at IS NULL;
