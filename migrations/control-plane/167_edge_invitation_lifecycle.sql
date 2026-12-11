WITH expired AS (
  UPDATE edge_invitations
  SET status = 'EXPIRED',
      workflow_state = 'EXPIRED',
      updated_at = NOW()
  WHERE status = 'PENDING'
    AND expires_at <= NOW()
  RETURNING id, invited_by
)
INSERT INTO edge_audit_events (
  event_type, actor_id, subject_type, subject_id, details
)
SELECT
  'edge.invitation.expired',
  invited_by,
  'invitation',
  id,
  '{"reason":"expired-at-migration"}'::jsonb
FROM expired;

WITH ranked_pending AS (
  SELECT
    id,
    invited_by,
    ROW_NUMBER() OVER (
      PARTITION BY lower(email)
      ORDER BY created_at DESC, id DESC
    ) AS position
  FROM edge_invitations
  WHERE status = 'PENDING'
),
superseded AS (
  UPDATE edge_invitations invitation
  SET status = 'EXPIRED',
      workflow_state = 'SUPERSEDED',
      updated_at = NOW()
  FROM ranked_pending
  WHERE invitation.id = ranked_pending.id
    AND ranked_pending.position > 1
  RETURNING invitation.id, ranked_pending.invited_by
)
INSERT INTO edge_audit_events (
  event_type, actor_id, subject_type, subject_id, details
)
SELECT
  'edge.invitation.superseded',
  invited_by,
  'invitation',
  id,
  '{"reason":"duplicate-pending-invitation"}'::jsonb
FROM superseded;

CREATE UNIQUE INDEX IF NOT EXISTS idx_edge_invitations_one_pending_email
  ON edge_invitations (lower(email))
  WHERE status = 'PENDING';
