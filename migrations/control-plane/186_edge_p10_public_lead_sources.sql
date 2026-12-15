-- Migration 186: the public application, checkout and get-started journeys record their own
-- source, which the original constraint refused: every public request ended in an error.
ALTER TABLE edge_p10_acquisition_leads DROP CONSTRAINT IF EXISTS edge_p10_acquisition_leads_source_type_check;
ALTER TABLE edge_p10_acquisition_leads ADD CONSTRAINT edge_p10_acquisition_leads_source_type_check
  CHECK (source_type IN ('FORM','PUBLIC_LANDING','MARKETING_SIGNAL','MANUAL','API','PARTNER','OTHER',
    'PUBLIC_APPLICATION','PUBLIC_CHECKOUT','GET_STARTED_BUSINESS'));
