import type { Pool } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { SubscriptionRepositoryPort } from '../../domain/ports/subscription-repository.port.js';
import type { TenantProvisioningRun } from '../../domain/tenant-provisioning/tenant-provisioning-run.js';
import type { OidcClientSpec, TenantProvisioningLookups } from '../../application/tenant-provisioning/tenant-provisioning.stages.js';

import type { EntitlementProjectionPort } from '../../domain/configuration-entitlement/configuration-remote.port.js';
import { planTenantOrganizations, type TenantOrganizationSpec } from '../../domain/tenant-provisioning/tenant-organizations.js';
import type { SharedRuntimeEvidencePort } from '../readiness-activation/live-activation.executor.js';

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

/** Read-side lookups for the orchestrator (no side effects, no secrets). */
export class PgTenantProvisioningLookups implements TenantProvisioningLookups, EntitlementProjectionPort, SharedRuntimeEvidencePort {
  constructor(
    private readonly pool: () => Pool,
    private readonly subscriptions: SubscriptionRepositoryPort,
  ) {}

  async verticalControlEndpointFor(verticalId: string) {
    const r = await this.pool().query(
      `SELECT id, status FROM edge_p7_vertical_control_endpoints
        WHERE vertical_id = $1 ORDER BY (status = 'ACTIVE') DESC, updated_at DESC LIMIT 1`,
      [verticalId],
    );
    return r.rows[0] ? { id: String(r.rows[0].id), status: String(r.rows[0].status) } : null;
  }

  async keycloakServerFor(_verticalId: string) {
    const r = await this.pool().query(
      `SELECT s.id, s.provider_id, p.capabilities
         FROM edge_p7_keycloak_servers s
         JOIN edge_p7_keycloak_providers p ON p.id = s.provider_id
        WHERE s.operational_status = 'ACTIVE'
        ORDER BY s.updated_at DESC LIMIT 1`,
    );
    const row = r.rows[0];
    if (!row) return null;
    const caps = (row.capabilities ?? {}) as Record<string, unknown>;
    return {
      id: String(row.id),
      providerId: String(row.provider_id),
      organizationsSupported: caps.organizations !== false,
    };
  }

  async deploymentProfileCodeFor(run: TenantProvisioningRun) {
    const sub = await this.subscriptions.getById(run.subscriptionId);
    const meta = (sub?.metadata ?? {}) as Record<string, unknown>;
    // An unknown code is NOT downgraded: the registry lookup then fails explicitly.
    return String(meta.deploymentProfileCode ?? meta.deployment_profile_code ?? 'SHARED_SAAS').toUpperCase();
  }

  /**
   * BB /control/v1/provision body. Entitlements are the P5 projection computed when
   * the subscription requested provisioning (P5 ceiling) — never re-derived here.
   */
  async businessProvisioningPayload(run: TenantProvisioningRun) {
    const [sub, p, planned] = await Promise.all([
      this.subscriptions.getById(run.subscriptionId),
      this.provisioningPayload(run.subscriptionId),
      this.organizationsFor(run),
    ]);
    if (!sub) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Subscription not found');
    const meta = (sub.metadata ?? {}) as Record<string, unknown>;
    const adminEmail = String(p.adminEmail ?? meta.adminEmail ?? '').trim();
    if (!adminEmail) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Initial tenant administrator contact (adminEmail) missing on the subscription', [
        { code: 'ADMIN_CONTACT_REQUIRED' },
      ]);
    }
    if (!p.entitlements) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'P5 entitlement projection is empty — refusing to provision without entitlements', [
        { code: 'EMPTY_ENTITLEMENTS' },
      ]);
    }
    const identity = await this.tenantIdentity(run, planned);
    return {
      tenant_id: run.verticalTenantId,
      tenantId: run.verticalTenantId,
      account_id: run.accountId,
      subscription_id: run.subscriptionId,
      vertical_id: run.verticalId,
      verticalId: run.verticalId,
      provisioningRequestId: run.provisioningRequestId,
      profile_code: p.profile_code ?? meta.profileCode ?? undefined,
      plan_version: String(meta.planCode ?? p.plan_code ?? '1'),
      region: 'local',
      environment: 'production',
      deployment_model: 'SHARED_SAAS',
      ...identity,
      ...(run.context.tenantHostname ? { domain: { hostname: String(run.context.tenantHostname) } } : {}),
      entitlement_version: Number(p.entitlement_version ?? 1),
      entitlements: p.entitlements,
      grants: p.grants ?? [],
      initial_admin_contact: { email: adminEmail, name: String(p.adminName ?? meta.adminName ?? adminEmail) },
    };
  }

  async organizationsFor(run: TenantProvisioningRun) {
    const [sub, p, account] = await Promise.all([
      this.subscriptions.getById(run.subscriptionId),
      this.provisioningPayload(run.subscriptionId),
      this.pool().query(
        `SELECT legal_name, trade_name FROM edge_sales_commercial_accounts WHERE id = $1`,
        [run.accountId],
      ),
    ]);
    if (!sub) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Subscription not found');
    const meta = (sub.metadata ?? {}) as Record<string, unknown>;
    return planTenantOrganizations({
      tenantId: run.verticalTenantId,
      declared: meta.organizations,
      defaultName: String(meta.organizationName ?? account.rows[0]?.trade_name ?? account.rows[0]?.legal_name ?? 'Organisation principale'),
      entitlements: p.entitlements as Record<string, unknown> | undefined,
    });
  }

  /**
   * The Business Backend adopts the organizations P7.7 really created, in the same realm.
   * Any organization without a Keycloak identifier stops the run: no silent divergence.
   */
  private async tenantIdentity(run: TenantProvisioningRun, planned: TenantOrganizationSpec[]) {
    const r = await this.pool().query(
      `SELECT o.org_alias, o.external_organization_id, r.realm_name
         FROM edge_p7_keycloak_organizations o
         JOIN edge_p7_keycloak_topologies t ON t.id = o.topology_id AND t.status = 'READY'
         JOIN edge_p7_keycloak_realms r ON r.id = o.realm_id
        WHERE o.topology_id = $1 AND o.tenant_id = $2`,
      [run.context.keycloakTopologyId ?? null, run.verticalTenantId],
    );
    const externalIds = new Map(r.rows.map((row) => [String(row.org_alias), row.external_organization_id as string | null]));
    const missing = planned.filter((o) => !externalIds.get(o.alias)).map((o) => o.alias);
    if (missing.length > 0) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, `Keycloak organizations not provisioned: ${missing.join(', ')}`, [
        { code: 'IDENTITY_ORGANIZATIONS_MISSING' },
      ]);
    }
    return {
      identity_realm: String(r.rows[0]!.realm_name),
      organizations: planned.map((o) => ({
        name: o.name,
        slug: o.alias,
        is_primary: o.isPrimary,
        keycloak_organization_id: externalIds.get(o.alias),
      })),
    };
  }

  async forSubscription(subscriptionId: string) {
    const p = await this.provisioningPayload(subscriptionId);
    if (!p.entitlements || typeof p.entitlements !== 'object') return null;
    return {
      version: Number(p.entitlement_version ?? 1),
      entitlements: p.entitlements as Record<string, unknown>,
      grants: Array.isArray(p.grants) ? (p.grants as unknown[]) : [],
    };
  }

  async configurationBundleFor(verticalId: string) {
    const r = await this.pool().query(
      `SELECT b.id, v.version_number, v.payload
         FROM edge_p7_configuration_bundles b
         JOIN edge_p7_configuration_bundle_versions v ON v.bundle_id = b.id AND v.status = 'PUBLISHED'
        WHERE b.vertical_id = $1 AND b.bundle_status = 'PUBLISHED'
        ORDER BY b.updated_at DESC, v.version_number DESC LIMIT 1`,
      [verticalId],
    );
    const row = r.rows[0];
    return row ? { bundleId: String(row.id), version: Number(row.version_number), payload: (row.payload ?? {}) as Record<string, unknown> } : null;
  }

  async experienceApplicationsFor(run: TenantProvisioningRun) {
    const r = await this.pool().query(
      `SELECT DISTINCT ON (a.id) a.id, a.code, a.metadata, v.version_number, v.manifest
         FROM edge_p7_experience_applications a
         JOIN edge_p7_experience_application_versions v ON v.application_id = a.id AND v.status = 'PUBLISHED'
        WHERE a.vertical_id = $1 AND a.application_status = 'PUBLISHED'
        ORDER BY a.id, v.version_number DESC`,
      [run.verticalId],
    );
    return r.rows.map((row) => ({
      applicationId: String(row.id),
      version: Number(row.version_number),
      client: this.oidcClient(
        String(row.code),
        (row.manifest as Record<string, unknown> | null)?.oidcClient,
        (row.metadata as Record<string, unknown> | null)?.oidcAudience,
        run,
      ),
    }));
  }

  async find(provisioningRequestId: string) {
    const r = await this.pool().query(
      `SELECT res.id AS reservation_id, e.id AS endpoint_id, h.result, h.checked_at
         FROM edge_p7_placement_requests pr
         JOIN edge_p7_capacity_reservations res
           ON res.placement_request_id = pr.id AND res.reservation_status = 'COMMITTED'
         JOIN edge_p7_vertical_control_endpoints e ON e.vertical_id = pr.vertical_id AND e.status = 'ACTIVE'
         JOIN LATERAL (
           SELECT result, checked_at FROM edge_p7_vertical_control_health_checks
            WHERE endpoint_id = e.id ORDER BY checked_at DESC LIMIT 1
         ) h ON TRUE
        WHERE pr.provisioning_request_id = $1 AND pr.requested_deployment_model = 'SHARED_SAAS'
        ORDER BY h.checked_at DESC LIMIT 1`,
      [provisioningRequestId],
    );
    const row = r.rows[0];
    if (!row || row.result !== 'HEALTHY') return null;
    return {
      reservationId: String(row.reservation_id),
      endpointId: String(row.endpoint_id),
      healthCheckedAt: new Date(row.checked_at as string).toISOString(),
    };
  }

  /** Payload frozen when the subscription requested provisioning. */
  private async provisioningPayload(subscriptionId: string): Promise<Record<string, unknown>> {
    const requests = await this.subscriptions.listProvisioningRequests(subscriptionId);
    const latest = [...requests]
      .filter((r) => (r.payload as Record<string, unknown> | null)?.authorization)
      .sort((a, b) => new Date(String((b as { createdAt?: Date }).createdAt ?? 0)).getTime() - new Date(String((a as { createdAt?: Date }).createdAt ?? 0)).getTime())[0];
    return (latest?.payload ?? {}) as Record<string, unknown>;
  }

  /** `defaultAudience`: Business Backend audience declared on the application itself. */
  private oidcClient(
    code: string,
    declared: unknown,
    defaultAudience: unknown,
    run: TenantProvisioningRun,
  ): OidcClientSpec | null {
    if (!declared || typeof declared !== 'object') return null;
    const d = declared as Record<string, unknown>;
    // `redirectPaths` are served on the tenant's own host, the same for all its organizations.
    const host = run.context.tenantHostname ? `https://${String(run.context.tenantHostname)}` : null;
    const audience = String(d.audience ?? defaultAudience ?? '').trim();
    return {
      clientId: `${code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${run.verticalTenantId}`,
      clientKind: String(d.clientKind ?? 'PUBLIC'),
      ownerFunction: 'vertical-experience',
      usage: `Application ${code}`,
      redirectUris: [...strings(d.redirectUris), ...(host ? strings(d.redirectPaths).map((p) => new URL(p, host).href) : [])],
      webOrigins: [...strings(d.webOrigins), ...(host ? [host] : [])],
      scopes: strings(d.scopes),
      audience: audience || null,
    };
  }
}
