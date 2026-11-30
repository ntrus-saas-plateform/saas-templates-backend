/**
 * Idempotent lab seed covering Edge global ecosystems:
 *  - Ecosystem (command-center aggregates)
 *  - Product & Market (markets, backends, readiness)
 *  - Commercial Ecosystem (sales, subscriptions, billing, marketing, acquisition)
 *  - Tenant Ecosystem (platform tenants + P8 governance tenants)
 *  - Platform Operations (P9 services / incidents / changes)
 *
 * Usage: pnpm seed:ecosystem:complete
 */
import pg from 'pg';
import { loadEnvFile } from './load-env.js';
import { controlPlaneClientConfig, controlPlanePool } from './control-plane-pg.js';
import { TENANT_DATABASE_CREDENTIALS_REF } from '../src/shared/database/database.constants.js';

loadEnvFile();

const SEED_ADMIN_EXT = 'eeeeeeee-eeee-4eee-8eee-eeeeeeee0001';
const SEED_ADMIN_EMAIL = 'edge-e2e@okapi.local';
const ACTOR = 'ecosystem-seed';

const TENANT_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const TENANT_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const ORG_A1 = '11111111-1111-4111-8111-111111111111';
const ORG_A2 = '22222222-2222-4222-8222-222222222222';
const ORG_B1 = '33333333-3333-4333-8333-333333333333';
const USER_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaa0001';
const ADMIN_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaa0002';

async function ensureDatabase(name: string): Promise<void> {
  if (!/^[a-z][a-z0-9_]*$/i.test(name)) throw new Error(`Unsafe db name: ${name}`);
  const admin = new pg.Client(controlPlaneClientConfig('postgres'));
  await admin.connect();
  try {
    const exists = await admin.query(
      `SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname = $1) AS exists`,
      [name],
    );
    if (!exists.rows[0]?.exists) {
      await admin.query(`CREATE DATABASE ${name}`);
      console.log(`  created database ${name}`);
    } else {
      console.log(`  database ${name} exists`);
    }
  } finally {
    await admin.end();
  }
}

async function upsertAdmin(client: pg.PoolClient): Promise<string> {
  const existing = await client.query<{ id: string }>(
    `SELECT id FROM edge_administrators
     WHERE external_identity_id = $1 OR lower(email) = lower($2) LIMIT 1`,
    [SEED_ADMIN_EXT, SEED_ADMIN_EMAIL],
  );
  let adminId: string;
  if (existing.rows[0]) {
    adminId = existing.rows[0].id;
    await client.query(
      `UPDATE edge_administrators SET
         external_identity_id = $2, email = $3, display_name = 'Edge Lab Admin',
         status = 'ACTIVE', email_verified = TRUE, updated_at = NOW()
       WHERE id = $1`,
      [adminId, SEED_ADMIN_EXT, SEED_ADMIN_EMAIL],
    );
  } else {
    const ins = await client.query<{ id: string }>(
      `INSERT INTO edge_administrators (
         external_identity_id, email, display_name, preferred_language, timezone,
         status, email_verified, mfa_enrolled
       ) VALUES ($1,$2,'Edge Lab Admin','en','UTC','ACTIVE',TRUE,FALSE)
       RETURNING id`,
      [SEED_ADMIN_EXT, SEED_ADMIN_EMAIL],
    );
    adminId = ins.rows[0].id;
  }

  const role = await client.query<{ id: string }>(
    `SELECT id FROM edge_roles WHERE code = 'EDGE_PLATFORM_SUPER_ADMIN' LIMIT 1`,
  );
  if (role.rows[0]) {
    await client.query(
      `INSERT INTO edge_role_assignments (administrator_id, role_id, assigned_by)
       SELECT $1, $2, $1
       WHERE NOT EXISTS (
         SELECT 1 FROM edge_role_assignments
         WHERE administrator_id = $1 AND role_id = $2 AND revoked_at IS NULL
           AND membership_id IS NULL
       )`,
      [adminId, role.rows[0].id],
    );
  }
  return adminId;
}

async function seedPlatformTenants(client: pg.PoolClient): Promise<void> {
  const host = process.env.CONTROL_PLANE_DB_HOST ?? '127.0.0.1';
  const port = Number(process.env.CONTROL_PLANE_DB_PORT ?? 5432);
  const user = process.env.CONTROL_PLANE_DB_USER ?? 'postgres';

  await client.query(
    `INSERT INTO tenants (id, slug, status, database_host, database_port, database_name,
      database_username, database_credentials_ref, region, environment)
     VALUES
       ($1, 'tenant-a', 'ACTIVE', $3, $4, 'tenant_a', $6, $5, 'eu-central-1', 'development'),
       ($2, 'tenant-b', 'ACTIVE', $3, $4, 'tenant_b', $6, $5, 'eu-central-1', 'development')
     ON CONFLICT (slug) DO UPDATE SET
       status = 'ACTIVE',
       database_host = EXCLUDED.database_host,
       database_port = EXCLUDED.database_port,
       database_name = EXCLUDED.database_name,
       database_username = EXCLUDED.database_username,
       database_credentials_ref = EXCLUDED.database_credentials_ref`,
    [TENANT_A, TENANT_B, host, port, TENANT_DATABASE_CREDENTIALS_REF, user],
  );

  await client.query(
    `INSERT INTO organizations (id, tenant_id, keycloak_organization_id, name, slug, status)
     VALUES
       ($1, $4, 'kc-org-a1', 'Organization A1', 'org-a1', 'ACTIVE'),
       ($2, $4, 'kc-org-a2', 'Organization A2', 'org-a2', 'ACTIVE'),
       ($3, $5, 'kc-org-b1', 'Organization B1', 'org-b1', 'ACTIVE')
     ON CONFLICT (tenant_id, slug) DO UPDATE SET status = 'ACTIVE', name = EXCLUDED.name`,
    [ORG_A1, ORG_A2, ORG_B1, TENANT_A, TENANT_B],
  );

  for (const userId of [USER_A, ADMIN_A]) {
    await client.query(
      `INSERT INTO user_tenant_memberships (user_id, tenant_id, status)
       VALUES ($1, $2, 'ACTIVE')
       ON CONFLICT (user_id, tenant_id) DO UPDATE SET status = 'ACTIVE'`,
      [userId, TENANT_A],
    );
  }
  console.log('  platform tenants/orgs/memberships');
}

async function seedProductMarket(
  client: pg.PoolClient,
  adminId: string,
): Promise<{ markets: Map<string, string>; products: Map<string, string>; verticals: Map<string, string> }> {
  const verticals = new Map<string, string>();
  const products = new Map<string, string>();
  const markets = new Map<string, string>();

  const vRows = await client.query<{ id: string; code: string }>(
    `SELECT id, code FROM edge_verticals`,
  );
  for (const r of vRows.rows) verticals.set(r.code, r.id);

  const pRows = await client.query<{ id: string; code: string }>(
    `SELECT id, code FROM edge_products`,
  );
  for (const r of pRows.rows) products.set(r.code, r.id);

  // Ensure core backends
  const backends = [
    ['BB_PHARMACY', 'Pharmacy Business Backend', 'PRODUCT'],
    ['BB_RESTAURANT', 'Restaurant Business Backend', 'PRODUCT'],
    ['BB_RETAIL', 'Retail Business Backend', 'PRODUCT'],
    ['BB_PLATFORM', 'Shared Platform Backend', 'PLATFORM'],
  ] as const;
  const backendIds = new Map<string, string>();
  for (const [code, name, backendType] of backends) {
    const r = await client.query<{ id: string }>(
      `INSERT INTO edge_business_backends (code, name, backend_type, lifecycle_status, metadata)
       VALUES ($1, $2, $3, 'ACTIVE', '{"seed":"ecosystem-complete"}'::jsonb)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name, lifecycle_status = 'ACTIVE', updated_at = NOW()
       RETURNING id`,
      [code, name, backendType],
    );
    backendIds.set(code, r.rows[0].id);
  }

  const productBackend: Array<[string, string]> = [
    ['SYNTIX_PHARMA', 'BB_PHARMACY'],
    ['PHARMACY_LIVE', 'BB_PHARMACY'],
    ['OKAPI_RESTAURANT', 'BB_RESTAURANT'],
    ['OKAPI_RETAIL', 'BB_RETAIL'],
  ];
  for (const [productCode, backendCode] of productBackend) {
    const productId = products.get(productCode);
    const backendId = backendIds.get(backendCode);
    if (!productId || !backendId) continue;
    await client.query(
      `INSERT INTO edge_product_backend_bindings (product_id, backend_id, binding_type, deployment_mode, compatibility_status, metadata)
       SELECT $1, $2, 'PRIMARY', 'CLOUD', 'COMPATIBLE', '{"seed":true}'::jsonb
       WHERE NOT EXISTS (
         SELECT 1 FROM edge_product_backend_bindings
         WHERE product_id = $1 AND backend_id = $2 AND binding_type = 'PRIMARY'
       )`,
      [productId, backendId],
    );
  }

  // Markets per vertical
  const marketSpecs: Array<[string, string, string, string, string]> = [
    ['MKT_PHARMA_CI', 'Côte d’Ivoire Pharmacy', 'PHARMACY', 'CI', 'ACTIVE'],
    ['MKT_PHARMA_SN', 'Sénégal Pharmacy', 'PHARMACY', 'SN', 'RESEARCHING'],
    ['MKT_REST_CI', 'Côte d’Ivoire Restaurant', 'RESTAURANT', 'CI', 'ACTIVE'],
    ['MKT_REST_FR', 'France Restaurant', 'RESTAURANT', 'FR', 'DRAFT'],
    ['MKT_RETAIL_CI', 'Côte d’Ivoire Retail', 'RETAIL', 'CI', 'RESEARCHING'],
    ['MKT_HOSP_CI', 'Côte d’Ivoire Hospitality', 'HOSPITALITY', 'CI', 'DRAFT'],
  ];

  for (const [code, name, vertCode, geo, status] of marketSpecs) {
    const verticalId =
      verticals.get(vertCode) ??
      verticals.get(`OKAPI_${vertCode}`) ??
      [...verticals.entries()].find(([c]) => c.includes(vertCode))?.[1];
    if (!verticalId) {
      // create vertical if missing
      const slug = vertCode.toLowerCase();
      const v = await client.query<{ id: string }>(
        `INSERT INTO edge_verticals (code, slug, display_name, status)
         VALUES ($1, $2, $3, 'ACTIVE')
         ON CONFLICT (code) DO UPDATE SET status = 'ACTIVE', display_name = EXCLUDED.display_name
         RETURNING id`,
        [vertCode, slug, vertCode.charAt(0) + vertCode.slice(1).toLowerCase()],
      );
      verticals.set(vertCode, v.rows[0].id);
    }
    const vid = verticals.get(vertCode)!;
    const research = status === 'ACTIVE' ? 'COMPLETE' : 'IN_PROGRESS';
    const m = await client.query<{ id: string }>(
      `INSERT INTO edge_commercial_markets (
         code, name, description, vertical_id, geographic_scope,
         market_status, market_category, research_status, owner_ref, metadata, created_by
       ) VALUES (
         $1, $2, $3, $4::uuid, $5, $6, 'BEACHHEAD', $7,
         $8, '{"seed":"ecosystem-complete"}'::jsonb, $9::uuid
       )
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name,
         market_status = EXCLUDED.market_status,
         research_status = EXCLUDED.research_status,
         updated_at = NOW()
       RETURNING id`,
      [
        code,
        name,
        `${name} — lab market for Edge console coverage`,
        vid,
        geo,
        status,
        research,
        ACTOR,
        adminId,
      ],
    );
    markets.set(code, m.rows[0].id);
  }

  // Product × market targets + assessments
  const targetPairs: Array<[string, string, string]> = [
    ['SYNTIX_PHARMA', 'MKT_PHARMA_CI', 'ACTIVE'],
    ['SYNTIX_PHARMA', 'MKT_PHARMA_SN', 'TARGETED'],
    ['PHARMACY_LIVE', 'MKT_PHARMA_CI', 'ACTIVE'],
    ['OKAPI_RESTAURANT', 'MKT_REST_CI', 'ACTIVE'],
    ['OKAPI_RESTAURANT', 'MKT_REST_FR', 'TARGETED'],
    ['OKAPI_RETAIL', 'MKT_RETAIL_CI', 'TARGETED'],
  ];
  for (const [pCode, mCode, status] of targetPairs) {
    const productId = products.get(pCode);
    const marketId = markets.get(mCode);
    if (!productId || !marketId) continue;
    const t = await client.query<{ id: string }>(
      `INSERT INTO edge_product_market_targets (product_id, market_id, status, notes, metadata, created_by)
       VALUES ($1, $2, $3, 'Ecosystem complete seed target', '{"seed":true}'::jsonb, $4::uuid)
       ON CONFLICT (product_id, market_id) DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()
       RETURNING id`,
      [productId, marketId, status, adminId],
    );
    await client.query(
      `INSERT INTO edge_product_market_readiness_assessments (
         product_id, market_id, target_id, assessment_version, status, metadata, created_by
       )
       SELECT $1, $2, $3, 1,
         CASE WHEN $4 = 'ACTIVE' THEN 'APPROVED' ELSE 'IN_PROGRESS' END,
         '{"seed":true,"dimensions":{"commercial":"PASS","ops":"PASS","legal":"IN_PROGRESS"}}'::jsonb,
         $5::uuid
       WHERE NOT EXISTS (
         SELECT 1 FROM edge_product_market_readiness_assessments
         WHERE product_id = $1 AND market_id = $2 AND assessment_version = 1
       )`,
      [productId, marketId, t.rows[0].id, status, adminId],
    );
  }

  console.log(`  product & market: backends=${backendIds.size} markets=${markets.size}`);
  return { markets, products, verticals };
}

async function seedCommercial(
  client: pg.PoolClient,
  adminId: string,
  ctx: {
    markets: Map<string, string>;
    products: Map<string, string>;
    verticals: Map<string, string>;
  },
): Promise<{ accountIds: string[]; subscriptionIds: string[] }> {
  const team = await client.query<{ id: string }>(
    `INSERT INTO edge_sales_teams (code, name, description, manager_administrator_id, status, metadata, created_by)
     VALUES ('TEAM_BEACHHEAD', 'Beachhead Sales', 'CI/SN beachhead team', $1::uuid, 'ACTIVE',
             '{"seed":true}'::jsonb, $1::uuid)
     ON CONFLICT (code) DO UPDATE SET status = 'ACTIVE', manager_administrator_id = EXCLUDED.manager_administrator_id
     RETURNING id`,
    [adminId],
  );
  const teamId = team.rows[0].id;

  await client.query(
    `INSERT INTO edge_sales_team_members (team_id, administrator_id, member_role, active)
     VALUES ($1, $2::uuid, 'MANAGER', TRUE)
     ON CONFLICT (team_id, administrator_id) DO UPDATE SET active = TRUE, member_role = 'MANAGER'`,
    [teamId, adminId],
  );

  const territory = await client.query<{ id: string }>(
    `INSERT INTO edge_sales_territories (code, name, territory_type, country, region, status, metadata)
     VALUES ('TERR_CI', 'Côte d’Ivoire', 'GEOGRAPHIC', 'CI', 'WAEMU', 'ACTIVE', '{"seed":true}'::jsonb)
     ON CONFLICT (code) DO UPDATE SET status = 'ACTIVE'
     RETURNING id`,
  );

  const pipeline = await client.query<{ id: string }>(
    `INSERT INTO edge_sales_pipelines (code, name, scope_type, status, is_default, metadata, created_by)
     VALUES ('PIPE_GLOBAL', 'Global New Logo', 'GLOBAL', 'ACTIVE', TRUE, '{"seed":true}'::jsonb, $1::uuid)
     ON CONFLICT (code) DO UPDATE SET status = 'ACTIVE', is_default = TRUE
     RETURNING id`,
    [adminId],
  );
  const pipelineId = pipeline.rows[0].id;

  const stages = [
    ['QUALIFY', 'Qualify', 1, 'OPEN', 0.15],
    ['DISCOVER', 'Discover', 2, 'OPEN', 0.35],
    ['PROPOSE', 'Propose', 3, 'OPEN', 0.55],
    ['NEGOTIATE', 'Negotiate', 4, 'OPEN', 0.75],
    ['CLOSED_WON', 'Closed Won', 5, 'WON', 1],
    ['CLOSED_LOST', 'Closed Lost', 6, 'LOST', 0],
  ] as const;
  const stageIds = new Map<string, string>();
  for (const [code, name, position, kind, prob] of stages) {
    const s = await client.query<{ id: string }>(
      `INSERT INTO edge_sales_pipeline_stages (
         pipeline_id, code, name, position, stage_kind, reference_probability
       ) VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (pipeline_id, code) DO UPDATE SET name = EXCLUDED.name, position = EXCLUDED.position
       RETURNING id`,
      [pipelineId, code, name, position, kind, prob],
    );
    stageIds.set(code, s.rows[0].id);
  }

  const accounts = [
    ['ACC-1001', 'Pharmacie du Plateau SA', 'ACTIVE_CUSTOMER', 'CI', 'PHARMACY', 'SYNTIX_PHARMA'],
    ['ACC-1002', 'Pharmacie Cocody Express', 'QUALIFIED', 'CI', 'PHARMACY', 'SYNTIX_PHARMA'],
    ['ACC-1003', 'Le Baobab Restaurant', 'ACTIVE_CUSTOMER', 'CI', 'RESTAURANT', 'OKAPI_RESTAURANT'],
    ['ACC-1004', 'Grillade Riviera', 'PROSPECT', 'CI', 'RESTAURANT', 'OKAPI_RESTAURANT'],
    ['ACC-1005', 'Marché Moderne Retail', 'QUALIFIED', 'CI', 'RETAIL', 'OKAPI_RETAIL'],
    ['ACC-1006', 'Hôtel Lagune Bleue', 'PROSPECT', 'CI', 'HOSPITALITY', 'OKAPI_HOSPITALITY'],
  ] as const;

  const accountIds: string[] = [];
  for (const [num, name, status, country, vert, product] of accounts) {
    const r = await client.query<{ id: string }>(
      `INSERT INTO edge_sales_commercial_accounts (
         account_number, legal_name, trade_name, account_type, status, country, region, city,
         industry, company_size, website, name_normalized, owner_administrator_id, team_id,
         primary_product_id, vertical_id, metadata, created_by
       ) VALUES (
         $1, $2::text, $2::text, 'BUSINESS_ORGANIZATION', $3, $4, 'WAEMU', 'Abidjan',
         $5, 'SMB', $6, lower($2::text), $7::uuid, $8::uuid,
         $9::uuid, $10::uuid, '{"seed":"ecosystem-complete"}'::jsonb, $7::uuid
       )
       ON CONFLICT (account_number) DO UPDATE SET
         status = EXCLUDED.status, legal_name = EXCLUDED.legal_name, updated_at = NOW()
       RETURNING id`,
      [
        num,
        name,
        status,
        country,
        vert,
        `https://example.local/${num.toLowerCase()}`,
        adminId,
        teamId,
        ctx.products.get(product) ?? null,
        ctx.verticals.get(vert) ?? null,
      ],
    );
    accountIds.push(r.rows[0].id);
  }

  // Opportunities (sales leads require marketing_lead FK — skip for lab density)
  for (let i = 0; i < accountIds.length; i++) {
    const accountId = accountIds[i]!;
    const stageCode =
      i % 5 === 0 ? 'CLOSED_WON' : i % 4 === 0 ? 'NEGOTIATE' : i % 3 === 0 ? 'PROPOSE' : 'DISCOVER';
    const marketId =
      ctx.markets.get('MKT_PHARMA_CI') ??
      ctx.markets.get('MKT_REST_CI') ??
      [...ctx.markets.values()][0] ??
      null;
    await client.query(
      `INSERT INTO edge_sales_opportunities (
         opportunity_number, name, account_id, pipeline_id, stage_id, status,
         owner_administrator_id, team_id, product_id, vertical_id, market_id,
         estimated_value, currency, probability, expected_close_date, source, metadata, created_by
       )
       SELECT
         'OPP-' || lpad(($1 + 1)::text, 4, '0'),
         a.legal_name || ' — New logo',
         a.id, $2::uuid, $3::uuid, $4::text,
         $5::uuid, $6::uuid, a.primary_product_id, a.vertical_id, $7::uuid,
         (500000 + $1 * 125000)::numeric, 'XOF',
         (SELECT reference_probability FROM edge_sales_pipeline_stages WHERE id = $3::uuid),
         (CURRENT_DATE + ($1 + 14)),
         'SEED', '{"seed":true}'::jsonb, $5::uuid
       FROM edge_sales_commercial_accounts a
       WHERE a.id = $8::uuid
       ON CONFLICT (opportunity_number) DO UPDATE SET
         stage_id = EXCLUDED.stage_id, status = EXCLUDED.status, updated_at = NOW()`,
      [
        i,
        pipelineId,
        stageIds.get(stageCode),
        stageCode === 'CLOSED_WON' ? 'WON' : 'OPEN',
        adminId,
        teamId,
        marketId,
        accountId,
      ],
    );
  }
  void territory;

  // Subscriptions for active customers
  const subscriptionIds: string[] = [];
  const subSpecs: Array<[number, string, string, string]> = [
    [0, 'SUB-1001', 'SYNTIX_PHARMA', 'ACTIVE'],
    [2, 'SUB-1002', 'OKAPI_RESTAURANT', 'ACTIVE'],
    [1, 'SUB-1003', 'SYNTIX_PHARMA', 'TRIALING'],
    [4, 'SUB-1004', 'OKAPI_RETAIL', 'PENDING_ACTIVATION'],
  ];
  for (const [idx, subNum, productCode, status] of subSpecs) {
    const accountId = accountIds[idx];
    const productId = ctx.products.get(productCode);
    if (!accountId || !productId) continue;
    const plan = await client.query<{ id: string }>(
      `SELECT id FROM edge_commercial_plans WHERE product_id = $1 ORDER BY created_at LIMIT 1`,
      [productId],
    );
    const sub = await client.query<{ id: string }>(
      `INSERT INTO edge_subscriptions (
         subscription_number, account_id, product_id, vertical_id, market_id, plan_id,
         status, subscription_type, billing_frequency, currency,
         start_at, current_period_start, current_period_end, renewal_at,
         commercial_validated, provisioning_required, provisioning_confirmed,
         billing_required, billing_confirmed, metadata, created_by
       ) VALUES (
         $1, $2::uuid, $3::uuid,
         (SELECT vertical_id FROM edge_products WHERE id = $3::uuid),
         $4::uuid, $5::uuid, $6::text, 'STANDARD', 'MONTHLY', 'XOF',
         NOW() - interval '20 days', NOW() - interval '20 days', NOW() + interval '10 days',
         NOW() + interval '10 days',
         TRUE, TRUE, $7::boolean, TRUE, $8::boolean,
         '{"seed":true}'::jsonb, $9::uuid
       )
       ON CONFLICT (subscription_number) DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()
       RETURNING id`,
      [
        subNum,
        accountId,
        productId,
        ctx.markets.get(productCode.includes('REST') ? 'MKT_REST_CI' : productCode.includes('RETAIL') ? 'MKT_RETAIL_CI' : 'MKT_PHARMA_CI') ?? null,
        plan.rows[0]?.id ?? null,
        status,
        status === 'ACTIVE',
        status === 'ACTIVE',
        adminId,
      ],
    );
    subscriptionIds.push(sub.rows[0].id);

    await client.query(
      `INSERT INTO edge_subscription_items (subscription_id, item_type, product_id, quantity, metadata)
       SELECT $1::uuid, 'PLAN', $2::uuid, 1, jsonb_build_object('seed', true, 'planId', $3::text)
       WHERE NOT EXISTS (
         SELECT 1 FROM edge_subscription_items WHERE subscription_id = $1::uuid AND item_type = 'PLAN'
       )`,
      [sub.rows[0].id, productId, plan.rows[0]?.id ?? null],
    );
  }

  // Billing accounts + invoices
  for (let i = 0; i < Math.min(3, accountIds.length); i++) {
    const ba = await client.query<{ id: string }>(
      `INSERT INTO edge_billing_accounts (
         account_number, commercial_account_id, status, currency, payment_terms_days, metadata, created_by
       ) VALUES (
         'BA-' || lpad(($1 + 1)::text, 4, '0'), $2::uuid, 'ACTIVE', 'XOF', 30,
         '{"seed":true}'::jsonb, $3::uuid
       )
       ON CONFLICT (account_number) DO UPDATE SET status = 'ACTIVE'
       RETURNING id`,
      [i, accountIds[i], adminId],
    );
    await client.query(
      `INSERT INTO edge_billing_parties (
         billing_account_id, party_role, legal_name, country, email, status
       )
       SELECT $1::uuid, 'BILL_TO', a.legal_name, a.country, 'billing+' || $2 || '@example.local', 'ACTIVE'
       FROM edge_sales_commercial_accounts a WHERE a.id = $3::uuid
       AND NOT EXISTS (
         SELECT 1 FROM edge_billing_parties p
         WHERE p.billing_account_id = $1::uuid AND p.party_role = 'BILL_TO'
       )`,
      [ba.rows[0].id, i + 1, accountIds[i]],
    );
    if (subscriptionIds[i]) {
      await client.query(
        `INSERT INTO edge_billing_account_subscriptions (billing_account_id, subscription_id, status)
         VALUES ($1::uuid, $2::uuid, 'ACTIVE')
         ON CONFLICT (subscription_id) DO UPDATE SET status = 'ACTIVE', billing_account_id = EXCLUDED.billing_account_id`,
        [ba.rows[0].id, subscriptionIds[i]],
      );
    }
    await client.query(
      `INSERT INTO edge_invoices (
         invoice_number, billing_account_id, subscription_id, status, currency,
         issue_at, due_at, subtotal, tax_total, total, amount_due, amount_paid, metadata, created_by
       ) VALUES (
         'INV-2026-' || lpad(($1 + 1)::text, 4, '0'),
         $2::uuid, $3::uuid,
         CASE WHEN $1 = 0 THEN 'PAID' WHEN $1 = 1 THEN 'ISSUED' ELSE 'OVERDUE' END,
         'XOF', NOW() - interval '15 days', NOW() + interval '15 days',
         450000, 81000, 531000,
         CASE WHEN $1 = 0 THEN 0 ELSE 531000 END,
         CASE WHEN $1 = 0 THEN 531000 ELSE 0 END,
         '{"seed":true}'::jsonb, $4::uuid
       )
       ON CONFLICT (invoice_number) DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
      [i, ba.rows[0].id, subscriptionIds[i] ?? null, adminId],
    );
  }

  // Marketing campaigns
  const campaignSpecs: Array<[string, string, string, string, string]> = [
    ['CAMP_SYNTIX_LAUNCH', 'Syntix Pharma Beachhead Launch', 'PRODUCT_LAUNCH', 'ACTIVE', 'SYNTIX_PHARMA'],
    ['CAMP_OKAPI_REST', 'Okapi Restaurant Pilot', 'LEAD_GENERATION', 'ACTIVE', 'OKAPI_RESTAURANT'],
    ['CAMP_RETAIL_AWARE', 'Retail Awareness', 'BRAND_AWARENESS', 'DRAFT', 'OKAPI_RETAIL'],
  ];
  for (const [code, name, ctype, status, productCode] of campaignSpecs) {
    const productId = ctx.products.get(productCode);
    if (!productId) continue;
    await client.query(
      `INSERT INTO edge_marketing_campaigns (
         code, name, campaign_type, objective, product_id, status, metadata, owner_administrator_id
       ) VALUES (
         $1, $2::text, $3, $4::text, $5::uuid, $6, '{"seed":true}'::jsonb, $7::uuid
       )
       ON CONFLICT (code) DO UPDATE SET status = EXCLUDED.status, name = EXCLUDED.name`,
      [code, name, ctype, name, productId, status, adminId],
    );
  }

  console.log(`  commercial: accounts=${accountIds.length} subscriptions=${subscriptionIds.length}`);
  return { accountIds, subscriptionIds };
}

async function seedTenantEcosystem(
  client: pg.PoolClient,
  products: Map<string, string>,
  accountIds: string[],
  subscriptionIds: string[],
): Promise<void> {
  const specs = [
    {
      code: 'P8-SYNTIX-001',
      slug: 'pharmacie-plateau',
      name: 'Pharmacie du Plateau',
      product: 'SYNTIX_PHARMA',
      accountIdx: 0,
      subIdx: 0,
      admin: 'ACTIVE',
      tech: 'ACTIVE',
      health: 'HEALTHY',
    },
    {
      code: 'P8-SYNTIX-002',
      slug: 'pharmacie-cocody',
      name: 'Pharmacie Cocody Express',
      product: 'SYNTIX_PHARMA',
      accountIdx: 1,
      subIdx: 2,
      admin: 'ACTIVE',
      tech: 'READY',
      health: 'HEALTHY',
    },
    {
      code: 'P8-OKAPI-REST-001',
      slug: 'baobab-restaurant',
      name: 'Le Baobab Restaurant',
      product: 'OKAPI_RESTAURANT',
      accountIdx: 2,
      subIdx: 1,
      admin: 'ACTIVE',
      tech: 'ACTIVE',
      health: 'DEGRADED',
    },
    {
      code: 'P8-OKAPI-RETAIL-001',
      slug: 'marche-moderne',
      name: 'Marché Moderne Retail',
      product: 'OKAPI_RETAIL',
      accountIdx: 4,
      subIdx: 3,
      admin: 'PENDING_REVIEW',
      tech: 'PROVISIONING',
      health: 'UNKNOWN',
    },
    {
      code: 'P8-OKAPI-HOSP-001',
      slug: 'hotel-lagune',
      name: 'Hôtel Lagune Bleue',
      product: 'OKAPI_HOSPITALITY',
      accountIdx: 5,
      subIdx: -1,
      admin: 'RESTRICTED',
      tech: 'NOT_PROVISIONED',
      health: 'UNKNOWN',
    },
  ] as const;

  for (const s of specs) {
    const productId = products.get(s.product);
    if (!productId) continue;
    const governance = s.admin === 'RESTRICTED' ? 'REVIEW_REQUIRED' : 'COMPLIANT';
    const risk = s.health === 'DEGRADED' ? 'MEDIUM' : s.health === 'UNKNOWN' ? 'UNKNOWN' : 'LOW';
    await client.query(
      `INSERT INTO edge_p8_tenants (
         product_tenant_id, tenant_code, tenant_slug, display_name, legal_name_ref,
         product_id, product_code, account_id, subscription_id,
         classification, segment, environment_classification, region,
         administrative_status, technical_status, governance_status, health_status, risk_level,
         platform_tenant_ref, operational_team, support_classification, locale, timezone,
         metadata, created_by
       ) VALUES (
         gen_random_uuid(), $1, $2, $3::text, $3::text,
         $4::uuid, $5, $6::uuid, $7::uuid,
         'STANDARD', 'BEACHHEAD', 'PRODUCTION', 'eu-central-1',
         $8, $9, $10, $11, $12,
         $13::uuid, 'Edge Ops', 'STANDARD', 'fr-CI', 'Africa/Abidjan',
         '{"seed":"ecosystem-complete"}'::jsonb, $14
       )
       ON CONFLICT (tenant_code) DO UPDATE SET
         display_name = EXCLUDED.display_name,
         administrative_status = EXCLUDED.administrative_status,
         technical_status = EXCLUDED.technical_status,
         health_status = EXCLUDED.health_status,
         updated_at = NOW()`,
      [
        s.code,
        s.slug,
        s.name,
        productId,
        s.product,
        accountIds[s.accountIdx] ?? null,
        s.subIdx >= 0 ? subscriptionIds[s.subIdx] ?? null : null,
        s.admin,
        s.tech,
        governance,
        s.health,
        risk,
        s.accountIdx <= 1 ? TENANT_A : TENANT_B,
        ACTOR,
      ],
    );
  }

  await client.query(
    `INSERT INTO edge_p8_tenant_notes (tenant_registry_id, note_type, body, created_by)
     SELECT t.id, 'OPERATIONAL', 'Seed note — onboarding complete for beachhead tenant', $1
     FROM edge_p8_tenants t
     WHERE t.tenant_code LIKE 'P8-%'
       AND NOT EXISTS (
         SELECT 1 FROM edge_p8_tenant_notes n
         WHERE n.tenant_registry_id = t.id AND n.body LIKE 'Seed note%'
       )`,
    [ACTOR],
  );

  await client.query(
    `INSERT INTO edge_p8_health_snapshots (
       tenant_registry_id, product_tenant_id, overall_status, indicators, source_system, observed_at, stale_after
     )
     SELECT t.id, t.product_tenant_id, t.health_status, '{"seed":true}'::jsonb, 'SEED',
            NOW(), NOW() + interval '1 day'
     FROM edge_p8_tenants t
     WHERE t.tenant_code LIKE 'P8-%'
       AND NOT EXISTS (
         SELECT 1 FROM edge_p8_health_snapshots h
         WHERE h.tenant_registry_id = t.id AND h.source_system = 'SEED'
       )`,
  );

  console.log('  tenant ecosystem (P8 + platform tenants)');
}

async function seedPlatformOps(client: pg.PoolClient): Promise<void> {
  const services = [
    ['SVC_EDGE_API', 'edge-api', 'Edge Control Plane API', 'CONTROL_PLANE', 'VERIFIED', 'OBSERVED', 'CRITICAL'],
    ['SVC_EDGE_CONSOLE', 'edge-console', 'Edge Admin Console', 'ADMIN_CONSOLE', 'VERIFIED', 'OBSERVED', 'HIGH'],
    ['SVC_KEYCLOAK', 'keycloak-platform', 'Platform Keycloak', 'IDENTITY', 'VERIFIED', 'OBSERVED', 'CRITICAL'],
    ['SVC_PROVISIONING', 'provisioning-engine', 'Provisioning Engine', 'PROVISIONING', 'CONFIGURED', 'CONFIGURED', 'HIGH'],
    ['SVC_BILLING', 'billing-core', 'Billing Core', 'BILLING', 'CONFIGURED', 'UNKNOWN', 'HIGH'],
    ['SVC_NEON_PG', 'neon-postgres', 'Neon Lakebase Postgres', 'DATABASE', 'VERIFIED', 'OBSERVED', 'CRITICAL'],
  ] as const;

  const serviceIds = new Map<string, string>();
  for (const [code, slug, name, category, life, obs, crit] of services) {
    const r = await client.query<{ id: string }>(
      `INSERT INTO edge_p9_services (
         service_code, service_slug, display_name, description, category, service_type,
         lifecycle_status, observation_status, business_criticality, technical_criticality,
         environment, region, operational_team, created_by, metadata
       ) VALUES (
         $1, $2, $3::text, $4::text, $5, 'INTERNAL', $6, $7, $8, $8,
         'PRODUCTION', 'eu-central-1', 'Platform Ops', $9,
         '{"seed":true}'::jsonb
       )
       ON CONFLICT (service_code) DO UPDATE SET
         lifecycle_status = EXCLUDED.lifecycle_status,
         observation_status = EXCLUDED.observation_status,
         updated_at = NOW()
       RETURNING id`,
      [code, slug, name, name, category, life, obs, crit, ACTOR],
    );
    serviceIds.set(code, r.rows[0].id);
  }

  await client.query(
    `INSERT INTO edge_p9_incidents (
       incident_number, title, description, category, severity, priority, status,
       is_major, service_id, environment, region, detection_source, created_by, metadata
     ) VALUES
       ('INC-1001', 'Elevated API latency on Edge control plane', 'p95 > 800ms on /api/v1/edge/*',
        'PERFORMANCE', 'SEV2', 'P2', 'MONITORING', FALSE, $1::uuid, 'PRODUCTION', 'eu-central-1',
        'synthetic', $4, '{"seed":true}'::jsonb),
       ('INC-1002', 'Keycloak realm import delay', 'Realm sync took > 2m during lab restart',
        'AVAILABILITY', 'SEV3', 'P3', 'RESOLVED', FALSE, $2::uuid, 'PRODUCTION', 'eu-central-1',
        'ops', $4, '{"seed":true}'::jsonb),
       ('INC-1003', 'Billing webhook backlog', 'Payment webhooks delayed > 15m',
        'INTEGRATION', 'SEV2', 'P2', 'INVESTIGATING', FALSE, $3::uuid, 'PRODUCTION', 'eu-central-1',
        'queue', $4, '{"seed":true}'::jsonb)
     ON CONFLICT (incident_number) DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
    [serviceIds.get('SVC_EDGE_API'), serviceIds.get('SVC_KEYCLOAK'), serviceIds.get('SVC_BILLING'), ACTOR],
  );

  await client.query(
    `INSERT INTO edge_p9_alerts (
       fingerprint, title, severity, status, service_id, source_system, environment, region, annotations
     ) VALUES
       ('fp-api-latency', 'API latency high', 'SEV2', 'ACTIVE', $1::uuid, 'prometheus',
        'PRODUCTION', 'eu-central-1', '{"summary":"p95 latency elevated","seed":true}'::jsonb),
       ('fp-neon-conn', 'Neon connection pool saturation', 'SEV1', 'ACKNOWLEDGED', $2::uuid, 'neon',
        'PRODUCTION', 'eu-central-1', '{"summary":"Pool wait > 200ms","seed":true}'::jsonb)
     ON CONFLICT (fingerprint) DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
    [serviceIds.get('SVC_EDGE_API'), serviceIds.get('SVC_NEON_PG')],
  );

  await client.query(
    `INSERT INTO edge_p9_changes (
       change_number, title, description, change_type, status, requester_id, service_id,
       risk_level, planned_start_at, planned_end_at, implementation_plan
     ) VALUES
       ('CHG-1001', 'Scale Edge API replicas', 'Increase min replicas for beachhead traffic',
        'STANDARD', 'SCHEDULED', $2, $1::uuid, 'LOW',
        NOW() + interval '1 day', NOW() + interval '1 day 2 hours', 'seed lab change'),
       ('CHG-1002', 'Rotate billing webhook secret', 'Scheduled credential rotation',
        'NORMAL', 'APPROVED', $2, $3::uuid, 'MEDIUM',
        NOW() + interval '3 days', NOW() + interval '3 days 1 hour', 'seed lab change')
     ON CONFLICT (change_number) DO UPDATE SET status = EXCLUDED.status`,
    [serviceIds.get('SVC_EDGE_API'), ACTOR, serviceIds.get('SVC_BILLING')],
  );

  await client.query('SAVEPOINT p9_health');
  try {
    await client.query(
      `INSERT INTO edge_p9_service_health_snapshots (
         service_id, overall_status, observed_at, stale_after, source_system, indicators
       )
       SELECT id,
              CASE WHEN observation_status IN ('OBSERVED','VERIFIED') THEN 'HEALTHY' ELSE 'UNKNOWN' END,
              NOW(), NOW() + interval '1 day', 'SEED',
              jsonb_build_object('observation', observation_status, 'seed', true)
       FROM edge_p9_services
       WHERE service_code LIKE 'SVC_%'
         AND NOT EXISTS (
           SELECT 1 FROM edge_p9_service_health_snapshots s
           WHERE s.service_id = edge_p9_services.id AND s.source_system = 'SEED'
         )`,
    );
    await client.query('RELEASE SAVEPOINT p9_health');
  } catch (err) {
    await client.query('ROLLBACK TO SAVEPOINT p9_health');
    console.warn('  skip p9 health snapshots:', err instanceof Error ? err.message : err);
  }

  console.log(`  platform ops: services=${serviceIds.size}`);
}

async function seedAcquisitionAndRevenue(
  client: pg.PoolClient,
  products: Map<string, string>,
  _markets: Map<string, string>,
): Promise<void> {
  const productId = products.get('SYNTIX_PHARMA') ?? products.get('OKAPI_RESTAURANT');
  if (productId) {
    await client.query('SAVEPOINT mkt_leads');
    try {
      await client.query(
        `INSERT INTO edge_marketing_leads (
           email_normalized, status, primary_product_id, source_type, metadata
         )
         SELECT lower(v.email), v.status, $1::uuid, 'SEED',
                jsonb_build_object('seed', true, 'fullName', v.full_name, 'company', v.company)
         FROM (VALUES
           ('lead1@example.local', 'Awa Koné', 'Pharma Awa', 'NEW'),
           ('lead2@example.local', 'Yves Kouassi', 'Rest Yves', 'MARKETING_QUALIFIED'),
           ('lead3@example.local', 'Fatou Diallo', 'Retail Fatou', 'NURTURING')
         ) AS v(email, full_name, company, status)
         WHERE NOT EXISTS (
           SELECT 1 FROM edge_marketing_leads m
           WHERE m.email_normalized = lower(v.email)
         )`,
        [productId],
      );
      await client.query('RELEASE SAVEPOINT mkt_leads');
    } catch (err) {
      await client.query('ROLLBACK TO SAVEPOINT mkt_leads');
      console.warn('  skip marketing leads:', err instanceof Error ? err.message : err);
    }
  }

  console.log('  acquisition + revenue overlays');
}

async function main(): Promise<void> {
  console.log('Ensuring tenant databases on Neon…');
  await ensureDatabase(process.env.CONTROL_PLANE_DB_NAME ?? 'platform_control');
  await ensureDatabase('tenant_a');
  await ensureDatabase('tenant_b');

  // Direct (unpooled) connection — long transaction must not go through PgBouncer.
  const pool = controlPlanePool(undefined, { direct: true });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    console.log('Seeding Edge administrator…');
    const adminId = await upsertAdmin(client);

    console.log('Seeding platform tenants…');
    await seedPlatformTenants(client);

    console.log('Seeding Product & Market…');
    const pm = await seedProductMarket(client, adminId);

    console.log('Seeding Commercial Ecosystem…');
    const commercial = await seedCommercial(client, adminId, pm);

    console.log('Seeding Tenant Ecosystem…');
    await seedTenantEcosystem(client, pm.products, commercial.accountIds, commercial.subscriptionIds);

    console.log('Seeding Platform Operations…');
    await seedPlatformOps(client);

    console.log('Seeding Acquisition / Revenue overlays…');
    await seedAcquisitionAndRevenue(client, pm.products, pm.markets);

    await client.query('COMMIT');

    const verify = await client.query<{
      markets: number;
      accounts: number;
      tenants: number;
      p8: number;
      p9: number;
      admins: number;
    }>(
      `SELECT
         (SELECT count(*)::int FROM edge_commercial_markets) AS markets,
         (SELECT count(*)::int FROM edge_sales_commercial_accounts) AS accounts,
         (SELECT count(*)::int FROM tenants) AS tenants,
         (SELECT count(*)::int FROM edge_p8_tenants) AS p8,
         (SELECT count(*)::int FROM edge_p9_services) AS p9,
         (SELECT count(*)::int FROM edge_administrators) AS admins`,
    );
    console.log('Post-commit verify:', verify.rows[0]);
    console.log('Ecosystem complete seed finished.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
