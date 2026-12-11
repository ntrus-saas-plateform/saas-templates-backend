-- A catalog product has its own identity and belongs to exactly one vertical.
-- Remove the abandoned identity-equals-vertical constraint before applying the
-- remaining catalog migrations. Existing product references stay intact.
DROP TRIGGER IF EXISTS edge_products_vertical_identity ON edge_products;
DROP FUNCTION IF EXISTS enforce_edge_vertical_product_identity();
DROP INDEX IF EXISTS idx_edge_products_vertical_identity;
