-- Preserve the review status in the schema, but do not insert sample presentations.
ALTER TABLE edge_p10_segment_presentations
  DROP CONSTRAINT IF EXISTS edge_p10_segment_presentations_status_check;
ALTER TABLE edge_p10_segment_presentations
  ADD CONSTRAINT edge_p10_segment_presentations_status_check
  CHECK (status IN ('DRAFT','REVIEW','PUBLISHED','DEPRECATED','ARCHIVED'));
INSERT INTO schema_migrations (version) VALUES ('139_edge_rgom_p10_presentations_review_gate') ON CONFLICT DO NOTHING;
