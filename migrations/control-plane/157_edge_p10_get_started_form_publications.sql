-- Demo acquisition form publications removed; retain migration version only.
INSERT INTO schema_migrations (version) VALUES ('157_edge_p10_get_started_form_publications') ON CONFLICT DO NOTHING;
