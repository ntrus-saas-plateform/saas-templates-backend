-- Migration 149: dual-mode vertical scope for P11 business alerts / reports
-- NULL = platform-wide; set = workspace (vertical) scoped.
-- FE already passes verticalId on list; repo previously ignored it (no column).

ALTER TABLE edge_revenue_business_alert_policies
  ADD COLUMN IF NOT EXISTS vertical_id UUID REFERENCES edge_verticals(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_edge_revenue_alert_policies_vertical
  ON edge_revenue_business_alert_policies (vertical_id);

ALTER TABLE edge_revenue_business_alerts
  ADD COLUMN IF NOT EXISTS vertical_id UUID REFERENCES edge_verticals(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_edge_revenue_business_alerts_vertical
  ON edge_revenue_business_alerts (vertical_id, status, created_at DESC);

ALTER TABLE edge_revenue_business_reports
  ADD COLUMN IF NOT EXISTS vertical_id UUID REFERENCES edge_verticals(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_edge_revenue_business_reports_vertical
  ON edge_revenue_business_reports (vertical_id, status, created_at DESC);

INSERT INTO schema_migrations (version)
VALUES ('149_edge_p11_business_alerts_reports_vertical')
ON CONFLICT DO NOTHING;
