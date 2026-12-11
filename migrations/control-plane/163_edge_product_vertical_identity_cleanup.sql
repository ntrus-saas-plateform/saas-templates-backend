-- Products and verticals are distinct records with a many-products-to-one-
-- vertical relationship. Remove the abandoned 1:1 identity constraint on
-- databases that previously ran migration 160.
DROP TRIGGER IF EXISTS edge_products_vertical_identity ON edge_products;
DROP FUNCTION IF EXISTS enforce_edge_vertical_product_identity();
DROP INDEX IF EXISTS idx_edge_products_vertical_identity;
