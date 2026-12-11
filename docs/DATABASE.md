# Database

## Strategy: one PostgreSQL database, one active tenant

The backend uses one `DATABASE_URL`. The `public` schema stores the control plane; the fixed `tenant_data` schema stores operational tenant data. Tenant-aware models and APIs remain, but one deployment supports one non-deleted tenant. This is not database-per-tenant isolation.

```
PostgreSQL database (DATABASE_URL)
public
├── tenants, organizations, tenant_domains
├── plans, plan_modules
├── user_organization_memberships, user_tenant_memberships
├── application_users, invitations, roles, permissions
├── global_customers, tenant_customers, organization_customers
├── global_customer_consents, global_customer_addresses
├── control_plane_outbox_events
└── reconciliation_reports

tenant_data
├── schema_migrations
├── outbox_events
├── inbox_messages
├── tenant_settings
├── organization_settings
└── customer_timeline_events
```

Patient role is stored on control-plane `tenant_customers` / `global_customers`. Commerce tables were removed (`015_drop_commerce`).

## Connection Management

`ControlPlaneDatabaseService` and `TenantDatabaseManager` use the same direct `DATABASE_URL` with separate bounded pools. `TenantDatabaseManager` validates the logical tenant ID and routes tenant queries to the shared `tenant_data` schema. Direct connections are required because routing uses session `search_path`; pooled Neon endpoints are rejected.

## Provisioning & deprovisioning

See [TENANT-ARCHITECTURE.md](./TENANT-ARCHITECTURE.md). Summary:

1. Idempotent saga (`Idempotency-Key`) → `PROVISIONING` / step machine → `ACTIVE` or `FAILED`
2. Ensure the shared `tenant_data` schema exists
3. Apply tenant SQL migrations in `tenant_data`
4. Default Keycloak **Organization** in the **shared** realm (not a realm-per-tenant)
5. Optional primary subdomain `{slug}.{TENANT_BASE_DOMAIN}`
6. Soft/hard deprovision via `DELETE /api/v1/admin/tenants/:id`
7. Retry: `POST /api/v1/admin/tenants/:id/provisioning/retry`

Relevant CP migrations: `026_tenant_provisioning_saga`, `027_tenant_domains`, `028_tenant_plans_modules`, `029_tenant_status_locked_failed`.

Configuration via environment:
- `DATABASE_URL` — the single direct PostgreSQL connection string
- `DB_POOL_MAX` — max connections per pool
- `DB_POOL_IDLE_TIMEOUT_MS` — idle connection timeout
- `DB_POOL_CONNECTION_TIMEOUT_MS` — connection acquisition timeout
- `DB_STATEMENT_TIMEOUT_MS` — query timeout
- `DB_POOL_EVICTION_MS` — pool cache eviction interval
- `TENANT_BASE_DOMAIN` — optional base for provisioned subdomains
- `TENANT_SUSPENDED_ALLOW_READS` — allow GET when tenant is `SUSPENDED`

## Migrations

```bash
# Control plane
pnpm migrate:control

# Tenant operational schema (skips already-applied versions)
pnpm migrate:tenant <tenant-id>
```

Migration files:
- `migrations/control-plane/` — platform metadata and customer core
- `migrations/tenant/` — operational tables in the shared `tenant_data` schema

Rules:
- Migrations are versioned and deterministic
- Never modify applied migrations in production
- Tenant migration versions are stored in `tenant_data.schema_migrations`
- CLI and runtime migrator both skip applied versions

## Transactions

**Control plane writes** (customer, membership, organization, user):

```typescript
await controlPlaneOutbox.runWithOutbox(tenantId, async (client, enqueue) => {
  await repository.write(..., client);
  await enqueue(integrationEvent);
});
```

**Tenant writes** (commerce, settings, platform events):

```typescript
await outboxTransaction.runWithOutbox(tenantId, async (client, enqueue) => {
  await repository.write(..., client);
  await enqueue(integrationEvent);
});
```

## Messaging reliability

- **Outbox publisher** polls tenant outbox + control-plane outbox per active tenant
- **Inbox consumer** claims before processing; `releaseClaim` on handler failure enables RabbitMQ redelivery
- **Timeline handler** deduplicates via `(tenant_id, source_event_id)` unique index (migration `007`)

## Data Integrity

- UUID primary keys
- UTC timestamps (`created_at`, `updated_at`)
- Foreign keys with ON DELETE constraints
- CHECK constraints on status enums
- UNIQUE constraints on slug/tenant and event idempotency keys

## Tenant Provisioning

Control plane only — data plane services do not provision databases or roles:

```
TenantDatabaseProvisioner → ensure tenant_data schema → TenantDatabaseMigrator → ACTIVE
```

Runtime migrator (`PgTenantDatabaseMigrator`) and CLI (`scripts/migrate-tenant.ts`) share the same `schema_migrations` skip semantics.
