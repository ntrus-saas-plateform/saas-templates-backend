-- Vertical = product = profile: the product table disappears into edge_verticals.
--
-- 1. The catalogue fields of a product (brand name, public slug, publication
--    lifecycle, commercial availability, default version…) become columns of
--    its vertical. A vertical and its catalogue entry share one id.
-- 2. Every reference to a product id is rewritten to the id of its vertical,
--    then product_* columns become vertical_* columns. Where a table already
--    had both, the two merge into vertical_id.
-- 3. Tables, constraints, indexes, triggers, check values, permission codes and
--    code-like values (event types, resource types, JSON keys) are renamed
--    product -> vertical. Words such as "production" are untouched.
-- 4. edge_products is dropped.
--
-- Only edge_* tables are touched: plans.max_products and other tenant
-- inventory "products" are a different concept.

-- Case-preserving token rename, identical to the code rename.
CREATE OR REPLACE FUNCTION pg_temp.v_tok(s text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $f$
BEGIN
  IF s IS NULL THEN RETURN NULL; END IF;
  s := regexp_replace(s, 'product(?!ion|ive|ivity)', 'vertical', 'g');
  s := regexp_replace(s, 'Product(?!ion|ive|ivity)', 'Vertical', 'g');
  s := regexp_replace(s, 'PRODUCT(?!ION|IVE|IVITY)', 'VERTICAL', 'g');
  s := regexp_replace(s, 'vertical([-_]?)vertical', 'vertical', 'g');
  s := regexp_replace(s, 'Vertical([-_]?)Vertical', 'Vertical', 'g');
  s := regexp_replace(s, 'VERTICAL([-_]?)VERTICAL', 'VERTICAL', 'g');
  s := regexp_replace(s, 'vertical([-_]?)Vertical', 'vertical', 'g');
  RETURN s;
END $f$;

-- Code-like value: no whitespace, no slash (free text and URLs are left alone).
CREATE OR REPLACE FUNCTION pg_temp.v_val(s text) RETURNS text LANGUAGE sql IMMUTABLE AS $f$
  SELECT CASE WHEN s ~ '[pP]roduct|PRODUCT' AND s !~ '[[:space:]/]' THEN pg_temp.v_tok(s) ELSE s END
$f$;

CREATE OR REPLACE FUNCTION pg_temp.v_json(j jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE AS $f$
DECLARE k text; v jsonb; out jsonb;
BEGIN
  IF j IS NULL THEN RETURN NULL; END IF;
  CASE jsonb_typeof(j)
    WHEN 'object' THEN
      out := '{}'::jsonb;
      FOR k, v IN SELECT * FROM jsonb_each(j) LOOP
        out := out || jsonb_build_object(pg_temp.v_val(k), pg_temp.v_json(v));
      END LOOP;
      RETURN out;
    WHEN 'array' THEN
      SELECT COALESCE(jsonb_agg(pg_temp.v_json(e) ORDER BY o), '[]'::jsonb) INTO out
        FROM jsonb_array_elements(j) WITH ORDINALITY AS t(e, o);
      RETURN out;
    WHEN 'string' THEN
      RETURN to_jsonb(pg_temp.v_val(j #>> '{}'));
    ELSE RETURN j;
  END CASE;
END $f$;

DO $m$
DECLARE
  r record; c record; t text; sql text; ids text;
BEGIN
  IF to_regclass('public.edge_products') IS NULL THEN
    RAISE NOTICE 'edge_products already merged';
    RETURN;
  END IF;

  -- The published-version immutability guard would block the id rewrite.
  ALTER TABLE edge_product_workspace_versions DISABLE TRIGGER USER;

  ---------------------------------------------------------------- 1. columns
  ALTER TABLE edge_verticals
    ADD COLUMN IF NOT EXISTS brand_code varchar(120),
    ADD COLUMN IF NOT EXISTS name varchar(255),
    ADD COLUMN IF NOT EXISTS short_description text,
    ADD COLUMN IF NOT EXISTS vertical_type varchar(64),
    ADD COLUMN IF NOT EXISTS lifecycle_status varchar(40) NOT NULL DEFAULT 'DRAFT',
    ADD COLUMN IF NOT EXISTS technical_status varchar(64),
    ADD COLUMN IF NOT EXISTS commercial_availability varchar(40) NOT NULL DEFAULT 'UNAVAILABLE',
    ADD COLUMN IF NOT EXISTS default_version_id uuid,
    ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS row_version integer NOT NULL DEFAULT 1;

  CREATE TEMP TABLE v_map ON COMMIT DROP AS
    SELECT DISTINCT ON (p.vertical_id) p.id AS product_id, p.vertical_id
      FROM edge_products p WHERE p.vertical_id IS NOT NULL
      ORDER BY p.vertical_id, (p.lifecycle_status = 'PUBLISHED') DESC, p.created_at;
  -- Products of a vertical that has another product fold into the same vertical.
  INSERT INTO v_map SELECT p.id, p.vertical_id FROM edge_products p
    WHERE p.vertical_id IS NOT NULL AND p.id NOT IN (SELECT product_id FROM v_map);

  UPDATE edge_verticals v SET
    brand_code = p.code, name = p.name, slug = p.slug,
    short_description = p.short_description,
    description = COALESCE(v.description, p.description),
    vertical_type = p.product_type, lifecycle_status = p.lifecycle_status,
    technical_status = p.technical_status, commercial_availability = p.commercial_availability,
    default_version_id = p.default_version_id, icon_ref = COALESCE(v.icon_ref, p.icon_ref),
    metadata = COALESCE(p.metadata, '{}'::jsonb), row_version = p.row_version
  FROM edge_products p
  WHERE v.id = p.vertical_id
    AND p.id IN (SELECT DISTINCT ON (vertical_id) id FROM edge_products
                  WHERE vertical_id IS NOT NULL
                  ORDER BY vertical_id, (lifecycle_status = 'PUBLISHED') DESC, created_at)
    AND NOT EXISTS (SELECT 1 FROM edge_verticals o WHERE o.slug = p.slug AND o.id <> v.id);

  ------------------------------------------------- 2. FKs to edge_products
  CREATE TEMP TABLE v_fk ON COMMIT DROP AS
    SELECT k.conrelid::regclass::text AS tbl, k.conname, pg_get_constraintdef(k.oid) AS def
      FROM pg_constraint k WHERE k.contype = 'f' AND k.confrelid = 'edge_products'::regclass;
  FOR r IN SELECT * FROM v_fk LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
  END LOOP;

  ------------------------------------- 3. product ids -> vertical ids (values)
  ids := (SELECT string_agg(product_id::text, '|') FROM v_map);
  FOR c IN
    SELECT x.table_name, x.column_name, x.data_type, x.udt_name
      FROM information_schema.columns x
      JOIN information_schema.tables tb ON tb.table_schema = x.table_schema AND tb.table_name = x.table_name
     WHERE x.table_schema = 'public' AND tb.table_type = 'BASE TABLE'
       AND x.table_name LIKE 'edge\_%' AND x.table_name <> 'edge_products'
  LOOP
    IF c.column_name IN ('product_id', 'primary_product_id', 'edge_product_id', 'product_ref_id')
       AND c.udt_name = 'uuid' THEN
      EXECUTE format('UPDATE %I t SET %I = m.vertical_id FROM v_map m WHERE t.%I = m.product_id',
                     c.table_name, c.column_name, c.column_name);
    ELSIF c.column_name IN ('allowed_product_ids', 'compatible_product_ids') THEN
      EXECUTE format($q$UPDATE %I SET %I = ARRAY(
          SELECT DISTINCT COALESCE(m.vertical_id, e) FROM unnest(%I) e LEFT JOIN v_map m ON m.product_id = e)
        WHERE %I && (SELECT array_agg(product_id) FROM v_map)$q$,
        c.table_name, c.column_name, c.column_name, c.column_name);
    ELSIF ids IS NOT NULL AND c.udt_name = 'jsonb' THEN
      FOR r IN SELECT product_id, vertical_id FROM v_map LOOP
        EXECUTE format('UPDATE %I SET %I = replace(%I::text, %L, %L)::jsonb WHERE %I::text LIKE %L',
          c.table_name, c.column_name, c.column_name, r.product_id::text, r.vertical_id::text,
          c.column_name, '%' || r.product_id::text || '%');
      END LOOP;
    END IF;
  END LOOP;

  -- Tables that held both a product_id and a vertical_id: keep one vertical_id.
  FOR r IN
    SELECT a.table_name FROM information_schema.columns a
      JOIN information_schema.columns b ON b.table_schema = a.table_schema AND b.table_name = a.table_name
     WHERE a.table_schema = 'public' AND a.column_name = 'product_id' AND b.column_name = 'vertical_id'
       AND a.table_name LIKE 'edge\_%'
  LOOP
    EXECUTE format('UPDATE %I SET vertical_id = COALESCE(vertical_id, product_id) WHERE vertical_id IS NULL', r.table_name);
    EXECUTE format('ALTER TABLE %I DROP COLUMN product_id CASCADE', r.table_name);
  END LOOP;

  ------------------------------------------------ 4. check constraints (drop)
  CREATE TEMP TABLE v_ck ON COMMIT DROP AS
    SELECT k.conrelid::regclass::text AS tbl, k.conname, pg_get_constraintdef(k.oid) AS def
      FROM pg_constraint k JOIN pg_class cl ON cl.oid = k.conrelid
     WHERE k.contype = 'c' AND cl.relname LIKE 'edge\_%' AND cl.relname <> 'edge_products'
       AND (pg_get_constraintdef(k.oid) ~ '[pP]roduct(?!ion)|PRODUCT(?!ION)' OR k.conname ~ 'product(?!ion)');
  FOR r IN SELECT * FROM v_ck LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
  END LOOP;

  -- Permission codes: platform:products:* becomes platform:verticals:*; where
  -- the vertical permission already exists, its roles keep it once.
  FOR r IN SELECT p.id, p.code, pg_temp.v_tok(p.code) AS target FROM edge_permissions p
            WHERE p.code ~ 'product(?!ion)' LOOP
    IF EXISTS (SELECT 1 FROM edge_permissions WHERE code = r.target) THEN
      INSERT INTO edge_role_permissions (role_id, permission_id)
        SELECT rp.role_id, (SELECT id FROM edge_permissions WHERE code = r.target)
          FROM edge_role_permissions rp WHERE rp.permission_id = r.id
        ON CONFLICT DO NOTHING;
      DELETE FROM edge_permissions WHERE id = r.id;
    ELSE
      UPDATE edge_permissions SET code = r.target WHERE id = r.id;
    END IF;
  END LOOP;

  ------------------------------------------- 5. code-like values and JSON keys
  FOR c IN
    SELECT x.table_name, x.column_name, x.udt_name
      FROM information_schema.columns x
      JOIN information_schema.tables tb ON tb.table_schema = x.table_schema AND tb.table_name = x.table_name
     WHERE x.table_schema = 'public' AND tb.table_type = 'BASE TABLE'
       AND x.table_name LIKE 'edge\_%' AND x.table_name <> 'edge_products'
       AND x.udt_name IN ('varchar', 'text', 'jsonb')
       AND x.column_name NOT IN ('name', 'display_name', 'description', 'short_description', 'title')
  LOOP
    IF c.udt_name = 'jsonb' THEN
      EXECUTE format($q$UPDATE %I SET %I = pg_temp.v_json(%I) WHERE %I::text ~ '[pP]roduct|PRODUCT'$q$,
        c.table_name, c.column_name, c.column_name, c.column_name);
    ELSE
      EXECUTE format($q$UPDATE %I SET %I = pg_temp.v_val(%I)
        WHERE %I ~ '[pP]roduct|PRODUCT' AND %I !~ '[[:space:]/]' AND pg_temp.v_val(%I) <> %I$q$,
        c.table_name, c.column_name, c.column_name, c.column_name, c.column_name, c.column_name, c.column_name);
    END IF;
  END LOOP;

  ----------------------------------------------------------- 6. drop products
  DROP TABLE edge_products CASCADE;

  -------------------------------------------------------- 7. rename columns
  FOR c IN
    SELECT x.table_name, x.column_name
      FROM information_schema.columns x
      JOIN information_schema.tables tb ON tb.table_schema = x.table_schema AND tb.table_name = x.table_name
     WHERE x.table_schema = 'public' AND tb.table_type = 'BASE TABLE'
       AND x.table_name LIKE 'edge\_%' AND x.column_name ~ 'product(?!ion)'
  LOOP
    EXECUTE format('ALTER TABLE %I RENAME COLUMN %I TO %I', c.table_name, c.column_name, pg_temp.v_tok(c.column_name));
  END LOOP;

  --------------------------------------------------------- 8. rename tables
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public'
            AND tablename LIKE 'edge\_%' AND tablename ~ 'product(?!ion)' LOOP
    EXECUTE format('ALTER TABLE %I RENAME TO %I', r.tablename, pg_temp.v_tok(r.tablename));
  END LOOP;
  FOR r IN SELECT sequencename FROM pg_sequences WHERE schemaname = 'public'
            AND sequencename LIKE 'edge\_%' AND sequencename ~ 'product(?!ion)' LOOP
    EXECUTE format('ALTER SEQUENCE %I RENAME TO %I', r.sequencename, pg_temp.v_tok(r.sequencename));
  END LOOP;

  --------------------------------- 9. foreign keys now point at edge_verticals
  FOR r IN SELECT * FROM v_fk LOOP
    t := pg_temp.v_tok(r.tbl);
    -- the referenced table was edge_products: v_tok turns it into edge_verticals
    sql := pg_temp.v_tok(r.def);
    BEGIN
      IF to_regclass(t) IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = to_regclass(t) AND conname = pg_temp.v_tok(r.conname)) THEN
        -- a merged column (product_id dropped) has no FK to restore
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = t
                   AND column_name = substring(sql from 'FOREIGN KEY \(([a-z_]+)\)')) THEN
          EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s NOT VALID', t, pg_temp.v_tok(r.conname), sql);
          EXECUTE format('ALTER TABLE %s VALIDATE CONSTRAINT %I', t, pg_temp.v_tok(r.conname));
        END IF;
      END IF;
    END;
  END LOOP;

  ------------------------------------------------- 10. check constraints back
  FOR r IN SELECT * FROM v_ck LOOP
    t := pg_temp.v_tok(r.tbl);
    IF to_regclass(t) IS NOT NULL THEN
      BEGIN
        EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', t, pg_temp.v_tok(r.conname), pg_temp.v_tok(r.def));
      EXCEPTION WHEN undefined_column THEN
        NULL; -- the constraint was on a merged product_id column
      END;
    END IF;
  END LOOP;

  ------------------------------- 11. names of constraints, indexes, triggers
  FOR r IN SELECT k.conrelid::regclass::text AS tbl, k.conname FROM pg_constraint k
            JOIN pg_class cl ON cl.oid = k.conrelid
           WHERE cl.relname LIKE 'edge\_%' AND k.conname ~ 'product(?!ion)' LOOP
    t := pg_temp.v_tok(r.conname);
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = t) OR to_regclass(t) IS NOT NULL THEN t := t || '_m'; END IF;
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', r.tbl, r.conname, t);
  END LOOP;
  FOR r IN SELECT indexname FROM pg_indexes WHERE schemaname = 'public'
            AND tablename LIKE 'edge\_%' AND indexname ~ 'product(?!ion)' LOOP
    t := pg_temp.v_tok(r.indexname);
    IF to_regclass(t) IS NOT NULL THEN t := t || '_m'; END IF;
    EXECUTE format('ALTER INDEX %I RENAME TO %I', r.indexname, t);
  END LOOP;
  FOR r IN SELECT tg.tgname, tg.tgrelid::regclass::text AS tbl FROM pg_trigger tg
            WHERE NOT tg.tgisinternal AND tg.tgname ~ 'product(?!ion)' LOOP
    EXECUTE format('ALTER TRIGGER %I ON %s RENAME TO %I', r.tgname, r.tbl, pg_temp.v_tok(r.tgname));
  END LOOP;

  CREATE UNIQUE INDEX IF NOT EXISTS edge_verticals_brand_code_key ON edge_verticals (brand_code)
    WHERE brand_code IS NOT NULL;

  ALTER TABLE edge_vertical_workspace_versions ENABLE TRIGGER USER;
END $m$;

-- Published versions stay immutable under the new name.
CREATE OR REPLACE FUNCTION edge_vertical_workspace_version_immutable() RETURNS trigger
LANGUAGE plpgsql AS $f$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'A published vertical version is immutable';
  END IF;
  IF ROW(NEW.document_id, NEW.version_number, NEW.source_revision, NEW.content, NEW.effective_from, NEW.published_by)
     IS DISTINCT FROM ROW(OLD.document_id, OLD.version_number, OLD.source_revision, OLD.content, OLD.effective_from, OLD.published_by) THEN
    RAISE EXCEPTION 'A published vertical version is immutable';
  END IF;
  RETURN NEW;
END $f$;

DO $m$
BEGIN
  IF to_regclass('public.edge_vertical_workspace_versions') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS trg_edge_vertical_workspace_version_immutable ON edge_vertical_workspace_versions;
    CREATE TRIGGER trg_edge_vertical_workspace_version_immutable
      BEFORE UPDATE OR DELETE ON edge_vertical_workspace_versions
      FOR EACH ROW EXECUTE FUNCTION edge_vertical_workspace_version_immutable();
  END IF;
END $m$;

DROP FUNCTION IF EXISTS edge_product_workspace_version_immutable();
