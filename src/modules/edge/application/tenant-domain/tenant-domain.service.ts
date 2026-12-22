import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import {
  assertCustomHostname,
  type CustomHostnameObservation,
  type CustomHostnameProviderPort,
  isLive,
  isLost,
  subdomainCandidates,
  type TenantDomain,
  type TenantDomainIdentityPort,
  type TenantDomainPatch,
  type TenantDomainRemotePort,
  type TenantDomainRepositoryPort,
} from '../../domain/tenant-domain/tenant-domain.js';

export type TenantDomainServiceOptions = {
  /** `<tenant>.<baseDomain>`; absent = no subdomain can be given. */
  baseDomain?: string;
  /** CNAME target of the custom domains (its zone belongs to the platform). */
  cnameTarget?: string;
  /** Custom domains of a tenant whose plan does not mention them. */
  defaultMaxCustomDomains: number;
};

/** Same order of magnitude as the provider: an unproven hostname does not block others forever. */
const VALIDATION_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const COUNTED = new Set(['PENDING', 'ACTIVE', 'REMOVING']);

const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 500);
const conflict = (message: string, code: string) =>
  new DomainError(ErrorCode.CONFLICT, message, [{ code }]);

/**
 * Domains of the Vertical Tenants. A custom domain is ACTIVE only when the provider reports the
 * hostname AND the certificate active, the OIDC clients accept the host and the Business Backend
 * knows it. Every failure is recorded and retried by the worker.
 */
export class TenantDomainService {
  constructor(
    private readonly repo: TenantDomainRepositoryPort,
    private readonly provider: CustomHostnameProviderPort,
    private readonly identity: TenantDomainIdentityPort,
    private readonly remote: TenantDomainRemotePort | null,
    private readonly audit: AuditEventRepositoryPort,
    private readonly resolves: (hostname: string) => Promise<boolean>,
    private readonly options: TenantDomainServiceOptions,
  ) {}

  capabilities() {
    return {
      baseDomain: this.options.baseDomain ?? null,
      customDomains: this.provider.isConfigured() && this.remote !== null,
      cnameTarget: this.provider.isConfigured() ? (this.options.cnameTarget ?? null) : null,
    };
  }

  list(filter: { q?: string; limit: number; offset: number }) {
    return this.repo.list(filter);
  }

  async forTenant(verticalTenantId: string) {
    const [context, domains] = await Promise.all([
      this.repo.tenantContext(verticalTenantId),
      this.repo.listByTenant(verticalTenantId),
    ]);
    if (!context) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical Tenant not found');
    return {
      verticalTenantId,
      provisioned: context.provisioned,
      maxCustomDomains: this.limitOf(context.maxCustomDomains),
      organizations: context.organizations,
      domains,
      capabilities: this.capabilities(),
    };
  }

  /**
   * Gives the tenant its only subdomain, shared by all its organizations (idempotent).
   * Null when no base domain is configured: the caller reports it, nothing is invented.
   */
  async reserveSubdomain(verticalTenantId: string, actorId: string): Promise<TenantDomain | null> {
    if (!this.options.baseDomain) return null;
    const context = await this.repo.tenantContext(verticalTenantId);
    if (!context) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical Tenant not found');
    const candidates = subdomainCandidates({
      requested: context.requestedSubdomain,
      name: context.displayName,
      tenantId: verticalTenantId,
    });
    for (const label of candidates) {
      const reserved = await this.repo.reserveSubdomain({
        verticalTenantId,
        verticalId: context.verticalId,
        hostname: `${label}.${this.options.baseDomain}`,
        actorId,
      });
      if (reserved) return reserved;
    }
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `Subdomain "${candidates[0]}" is already used by another tenant`,
      [{ code: 'SUBDOMAIN_TAKEN' }],
    );
  }

  /** Active only once the Business Backend has confirmed that this host serves the tenant. */
  async activateSubdomain(verticalTenantId: string, actorId: string): Promise<TenantDomain | null> {
    const domain = (await this.repo.listByTenant(verticalTenantId)).find(
      (d) => d.kind === 'SUBDOMAIN',
    );
    if (!domain || domain.status === 'ACTIVE') return domain ?? null;
    await this.tell(domain, 'ACTIVE');
    const [active] = await Promise.all([
      this.repo.update(domain, {
        status: 'ACTIVE',
        activatedAt: new Date(),
        dnsStatus: await this.dns(domain.hostname),
        lastError: null,
      }),
      this.log('subdomain.activated', actorId, domain),
    ]);
    return active;
  }

  /** Tenants provisioned before subdomains existed. */
  async assignSubdomain(verticalTenantId: string, actorId: string): Promise<TenantDomain> {
    if (!this.options.baseDomain) {
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        'No base domain is configured for tenant subdomains',
        [{ code: 'BASE_DOMAIN_UNAVAILABLE' }],
      );
    }
    await this.provisionedContext(verticalTenantId);
    const domain = (await this.reserveSubdomain(verticalTenantId, actorId))!;
    if (domain.status === 'ACTIVE') return domain;
    await this.identity.allowHost(verticalTenantId, domain.hostname);
    return (await this.activateSubdomain(verticalTenantId, actorId))!;
  }

  async addCustom(input: {
    verticalTenantId: string;
    hostname: string;
    actorId: string;
  }): Promise<TenantDomain> {
    if (!this.capabilities().customDomains) {
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        'Custom domains are unavailable: Cloudflare for SaaS is not configured',
        [{ code: 'CUSTOM_DOMAINS_UNAVAILABLE' }],
      );
    }
    const hostname = assertCustomHostname(input.hostname, [
      this.options.baseDomain,
      this.options.cnameTarget,
    ]);
    const [context, domains] = await Promise.all([
      this.provisionedContext(input.verticalTenantId),
      this.repo.listByTenant(input.verticalTenantId),
    ]);
    const already = domains.find((d) => d.hostname === hostname && COUNTED.has(d.status));
    if (already) return already;
    const max = this.limitOf(context.maxCustomDomains);
    if (domains.filter((d) => d.kind === 'CUSTOM' && COUNTED.has(d.status)).length >= max) {
      throw conflict(
        `The plan of this tenant allows ${max} custom domain(s)`,
        'CUSTOM_DOMAIN_QUOTA_EXCEEDED',
      );
    }
    const created = await this.repo.createCustom({
      verticalTenantId: input.verticalTenantId,
      verticalId: context.verticalId,
      hostname,
      actorId: input.actorId,
    });
    if (!created)
      throw conflict('This hostname is already attached to a tenant', 'HOSTNAME_CONFLICT');
    await this.log('custom.requested', input.actorId, created);
    return this.check(created, input.actorId);
  }

  async refresh(id: string, actorId: string): Promise<TenantDomain> {
    return this.check(await this.required(id), actorId);
  }

  async makePrimary(id: string, actorId: string): Promise<TenantDomain> {
    const domain = await this.repo.setPrimary(await this.required(id));
    await this.tell(domain, 'ACTIVE');
    await this.log('primary.changed', actorId, domain);
    return domain;
  }

  async remove(id: string, actorId: string, reason: string): Promise<TenantDomain> {
    const domain = await this.required(id);
    if (domain.kind === 'SUBDOMAIN') {
      throw conflict('The subdomain of a tenant cannot be removed', 'SUBDOMAIN_PERMANENT');
    }
    if (domain.status === 'REMOVED') return domain;
    await this.log('custom.removal_requested', actorId, domain, { reason });
    // Nothing is attached any more, and the hostname may already serve another tenant.
    if (domain.status === 'FAILED') return this.repo.update(domain, { status: 'REMOVED' });
    const removing =
      domain.status === 'REMOVING'
        ? domain
        : await this.repo.update(domain, { status: 'REMOVING' });
    return this.check(removing, actorId);
  }

  /** One worker pass: requests made by the tenants, then every domain that is due. */
  async sweep(actorId: string, limit = 50) {
    const errors: string[] = [];
    let imported = 0;
    if (this.remote && this.capabilities().customDomains) {
      const requests = await this.remote.openRequests().catch((e: unknown) => {
        errors.push(`requests: ${messageOf(e)}`);
        return [];
      });
      for (const r of requests) {
        try {
          await this.handleRequest(r, actorId);
          imported++;
        } catch (e) {
          errors.push(`${r.hostname}: ${messageOf(e)}`);
        }
      }
    }
    await this.repo.markDeprovisionedForRemoval();
    const due = await this.repo.claimDue(limit);
    for (const domain of due) {
      await this.check(domain, actorId).catch((e: unknown) =>
        errors.push(`${domain.hostname}: ${messageOf(e)}`),
      );
    }
    return { imported, checked: due.length, errors };
  }

  private async handleRequest(
    r: { verticalTenantId: string; hostname: string; request: 'ADD' | 'REMOVE' },
    actorId: string,
  ) {
    const refuse = (message: string) =>
      this.remote!.apply(r.verticalTenantId, {
        hostname: r.hostname,
        type: 'CUSTOM',
        status: 'DISABLED',
        isPrimary: false,
        dnsRecords: [],
        message,
      });
    if (r.request === 'REMOVE') {
      const domain = (await this.repo.listByTenant(r.verticalTenantId)).find(
        (d) => d.hostname === r.hostname && d.kind === 'CUSTOM',
      );
      if (domain) await this.remove(domain.id, actorId, 'Requested by the tenant');
      else await refuse('Removed');
      return;
    }
    try {
      const domain = await this.addCustom({ ...r, actorId });
      // A domain that already existed is announced again: this answers the request.
      await this.tell(domain, domain.status === 'ACTIVE' ? 'ACTIVE' : 'PENDING');
    } catch (e) {
      // A refusal is an answer; an outage is not, the request stays open.
      if (e instanceof DomainError && e.code !== ErrorCode.DEPENDENCY_UNAVAILABLE) {
        await refuse(e.message);
      } else throw e;
    }
  }

  /** Brings one domain closer to its target, from what is really observed. */
  private async check(domain: TenantDomain, actorId: string): Promise<TenantDomain> {
    if (domain.kind === 'SUBDOMAIN') {
      // Periodic reconciliation: the Business Backend must keep serving this host.
      const error = await this.tell(domain, 'ACTIVE').then(() => null, messageOf);
      return this.repo.update(domain, {
        dnsStatus: await this.dns(domain.hostname),
        lastError: error,
      });
    }
    try {
      if (domain.status === 'REMOVING') return await this.detach(domain, actorId);
      if (domain.status !== 'PENDING' && domain.status !== 'ACTIVE') return domain;
      return await this.observe(domain, actorId);
    } catch (e) {
      if (e instanceof DomainError && e.code === ErrorCode.CONFLICT) throw e;
      const refused = e instanceof DomainError && e.code === ErrorCode.VALIDATION_ERROR;
      // The row may have been saved before the failure.
      const current = (await this.repo.get(domain.id)) ?? domain;
      const failed = await this.repo.update(current, {
        lastError: messageOf(e),
        ...(refused && current.status === 'PENDING' ? { status: 'FAILED' as const } : {}),
      });
      if (failed.status === 'FAILED') await this.tell(failed, 'DISABLED').catch(() => undefined);
      return failed;
    }
  }

  private async observe(domain: TenantDomain, actorId: string): Promise<TenantDomain> {
    const seen = domain.providerHostnameId
      ? await this.provider.get(domain.providerHostnameId)
      : await this.provider.create(domain.hostname);
    // Deleted at the provider: it is created again on the next pass, with new proofs.
    if (!seen) {
      const lost = await this.repo.update(domain, {
        status: 'PENDING',
        providerHostnameId: null,
        providerHostnameStatus: 'deleted',
        providerTlsStatus: 'deleted',
        lastError: 'The hostname no longer exists at the provider',
      });
      await this.tell(lost, 'PENDING');
      return lost;
    }
    const patch: TenantDomainPatch = {
      providerHostnameId: seen.id,
      providerHostnameStatus: seen.hostnameStatus,
      providerTlsStatus: seen.tlsStatus,
      dnsRecords: seen.records,
      dnsStatus: await this.dns(domain.hostname),
      lastError: seen.errors.join('; ').slice(0, 500) || null,
    };
    if (domain.status === 'ACTIVE') return this.keepServed(domain, seen, patch, actorId);
    if (isLive(seen)) {
      // Saved first: if the next calls fail, the provider id and its statuses are kept.
      const saved = await this.repo.update(domain, patch);
      return this.serve(saved, actorId);
    }
    if (Date.now() - domain.createdAt.getTime() > VALIDATION_WINDOW_MS) {
      await this.provider.remove(seen.id);
      const expired = await this.repo.update(domain, {
        ...patch,
        status: 'FAILED',
        lastError: 'The DNS records were not published within 7 days',
      });
      await this.tell(expired, 'DISABLED');
      await this.log('custom.expired', actorId, expired);
      return expired;
    }
    const pending = await this.repo.update(domain, patch);
    if (
      JSON.stringify(pending.dnsRecords) !== JSON.stringify(domain.dnsRecords) ||
      pending.lastError !== domain.lastError
    ) {
      await this.tell(pending, 'PENDING');
    }
    return pending;
  }

  private async serve(domain: TenantDomain, actorId: string): Promise<TenantDomain> {
    try {
      await this.identity.allowHost(domain.verticalTenantId, domain.hostname);
      await this.tell(domain, 'ACTIVE');
    } catch (e) {
      return this.repo.update(domain, { lastError: messageOf(e) });
    }
    const active = await this.repo.update(domain, {
      status: 'ACTIVE',
      activatedAt: new Date(),
      lastError: null,
    });
    await this.log('custom.activated', actorId, active);
    return active;
  }

  private async keepServed(
    domain: TenantDomain,
    seen: CustomHostnameObservation,
    patch: TenantDomainPatch,
    actorId: string,
  ) {
    if (!isLost(seen)) return this.repo.update(domain, patch);
    const lost = await this.repo.update(domain, { ...patch, status: 'PENDING', isPrimary: false });
    await this.tell(lost, 'PENDING');
    if (domain.isPrimary) await this.fallBackToSubdomain(domain.verticalTenantId);
    await this.log('custom.lost', actorId, lost, {
      hostnameStatus: seen.hostnameStatus,
      tlsStatus: seen.tlsStatus,
    });
    return lost;
  }

  /** Stops serving first, deletes at the provider last: a failure never leaves an orphan host. */
  private async detach(domain: TenantDomain, actorId: string): Promise<TenantDomain> {
    await this.tell(domain, 'DISABLED');
    await this.identity.revokeHost(domain.verticalTenantId, domain.hostname);
    if (domain.providerHostnameId) await this.provider.remove(domain.providerHostnameId);
    const removed = await this.repo.update(domain, {
      status: 'REMOVED',
      isPrimary: false,
      providerHostnameStatus: 'deleted',
      providerTlsStatus: 'deleted',
      lastError: null,
    });
    if (domain.isPrimary) await this.fallBackToSubdomain(domain.verticalTenantId);
    await this.log('custom.removed', actorId, removed);
    return removed;
  }

  private async fallBackToSubdomain(verticalTenantId: string) {
    const subdomain = (await this.repo.listByTenant(verticalTenantId)).find(
      (d) => d.kind === 'SUBDOMAIN',
    );
    if (subdomain) await this.tell(await this.repo.setPrimary(subdomain), 'ACTIVE');
  }

  private async tell(domain: TenantDomain, status: 'ACTIVE' | 'PENDING' | 'DISABLED') {
    if (!this.remote) {
      throw new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, 'Business Backend is not configured');
    }
    await this.remote.apply(domain.verticalTenantId, {
      hostname: domain.hostname,
      type: domain.kind,
      status,
      isPrimary: status === 'ACTIVE' && domain.isPrimary,
      dnsRecords: status === 'PENDING' ? domain.dnsRecords : [],
      message: status === 'ACTIVE' ? null : domain.lastError,
    });
  }

  private limitOf(planned: number | null): number {
    return planned ?? this.options.defaultMaxCustomDomains;
  }

  private async provisionedContext(verticalTenantId: string) {
    const context = await this.repo.tenantContext(verticalTenantId);
    if (!context) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical Tenant not found');
    if (!context.provisioned) {
      throw conflict('The tenant is not active yet', 'TENANT_NOT_ACTIVE');
    }
    return context;
  }

  private async required(id: string): Promise<TenantDomain> {
    const domain = await this.repo.get(id);
    if (!domain) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Domain not found');
    return domain;
  }

  private async dns(hostname: string): Promise<TenantDomain['dnsStatus']> {
    return (await this.resolves(hostname).catch(() => false)) ? 'RESOLVED' : 'UNRESOLVED';
  }

  private async log(
    event: string,
    actorId: string,
    domain: TenantDomain,
    details: Record<string, unknown> = {},
  ) {
    await this.audit.create({
      eventType: `p7.tenant_domain.${event}`,
      actorId,
      subjectType: 'TENANT_DOMAIN',
      subjectId: domain.id,
      details: { hostname: domain.hostname, verticalTenantId: domain.verticalTenantId, ...details },
    });
  }
}
