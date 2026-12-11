CREATE INDEX IF NOT EXISTS idx_edge_audit_subject_created
  ON edge_audit_events (subject_type, subject_id, created_at DESC)
  WHERE subject_id IS NOT NULL;
