-- PreferApi / corporate site: business profile architecture assessment contract.
-- Stored under edge_business_profile_templates.metadata->'architecture'.
-- Shape:
-- {
--   "orientation": "pos_first|operations_first|hybrid|business_suite|specialized_workflow",
--   "status": "target_to_validate|partially_validated|validated",
--   "essentialDomains": { "en": string[], "fr"?: string[], "sw"?: string[] },
--   "applications": [{ "applicationSlug": string, "fitment": "required|recommended|optional|not_required", "note"?: Localized }],
--   "boundaryNotes"?: Localized,
--   "provenance"?: { "evidence": string, "source"?: string, "note"?: string }
-- }
-- Also ensure metadata.slug exists for public PreferApi projection.

COMMENT ON COLUMN edge_business_profile_templates.metadata IS
  'JSON metadata. PreferApi architecture assessment lives at metadata.architecture; public slug at metadata.slug. Target architecture to validate — not an implementation claim.';

-- Expression index helpers for orientation filtering / slug lookup (optional, safe if already present).
CREATE INDEX IF NOT EXISTS idx_edge_bp_metadata_architecture_orientation
  ON edge_business_profile_templates ((metadata #>> '{architecture,orientation}'))
  WHERE metadata ? 'architecture';

CREATE INDEX IF NOT EXISTS idx_edge_bp_metadata_slug
  ON edge_business_profile_templates ((metadata->>'slug'))
  WHERE metadata ? 'slug';
