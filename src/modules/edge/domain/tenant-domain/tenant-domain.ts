import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { validateHostname } from '../vertical-experience/experience-access.policy.js';

/**
 * Domains of a Vertical Tenant: ONE platform subdomain shared by all its organizations,
 * plus custom domains attached through the custom hostname provider.
 */
export type TenantDomainKind = 'SUBDOMAIN' | 'CUSTOM';
export type TenantDomainStatus =
  | 'RESERVED'
  | 'PENDING'
  | 'ACTIVE'
  | 'FAILED'
  | 'REMOVING'
  | 'REMOVED';
export type DnsRecord = {
  type: string;
  name: string;
  value: string;
  purpose: 'ROUTING' | 'OWNERSHIP' | 'CERTIFICATE';
};

export type TenantDomain = {
  id: string;
  verticalTenantId: string;
  verticalId: string;
  hostname: string;
  kind: TenantDomainKind;
  status: TenantDomainStatus;
  isPrimary: boolean;
  providerHostnameId: string | null;
  providerHostnameStatus: string | null;
  providerTlsStatus: string | null;
  dnsStatus: 'UNKNOWN' | 'RESOLVED' | 'UNRESOLVED';
  dnsRecords: DnsRecord[];
  lastError: string | null;
  lastCheckedAt: Date | null;
  activatedAt: Date | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
};

/** What the provider really reports for a hostname. */
export type CustomHostnameObservation = {
  id: string;
  hostname: string;
  hostnameStatus: string;
  tlsStatus: string;
  records: DnsRecord[];
  errors: string[];
};

/** Custom hostname provider (Cloudflare for SaaS). Absent configuration = explicitly unavailable. */
export interface CustomHostnameProviderPort {
  isConfigured(): boolean;
  /** Idempotent: an existing hostname of the zone is returned, not duplicated. */
  create(hostname: string): Promise<CustomHostnameObservation>;
  get(id: string): Promise<CustomHostnameObservation | null>;
  /** Idempotent: an unknown id is already deleted. */
  remove(id: string): Promise<void>;
}

/** The OIDC clients of the tenant accept sign-ins from this host. */
export interface TenantDomainIdentityPort {
  allowHost(verticalTenantId: string, hostname: string): Promise<void>;
  revokeHost(verticalTenantId: string, hostname: string): Promise<void>;
}

/** The Business Backend is told which hosts serve the tenant, and hands over its requests. */
export interface TenantDomainRemotePort {
  apply(
    verticalTenantId: string,
    domain: {
      hostname: string;
      type: TenantDomainKind;
      status: 'ACTIVE' | 'PENDING' | 'DISABLED';
      isPrimary: boolean;
      dnsRecords: DnsRecord[];
      message: string | null;
    },
  ): Promise<void>;
  openRequests(): Promise<
    Array<{ verticalTenantId: string; hostname: string; request: 'ADD' | 'REMOVE' }>
  >;
}

export type TenantDomainPatch = Partial<
  Pick<
    TenantDomain,
    | 'status'
    | 'isPrimary'
    | 'providerHostnameId'
    | 'providerHostnameStatus'
    | 'providerTlsStatus'
    | 'dnsStatus'
    | 'dnsRecords'
    | 'lastError'
    | 'activatedAt'
  >
>;

type NewDomain = {
  verticalTenantId: string;
  verticalId: string;
  hostname: string;
  actorId: string;
};

export type TenantDomainContext = {
  verticalId: string;
  provisioned: boolean;
  /** Commercial name of the customer: the tenant is named after it, not after an organization. */
  displayName: string;
  /** Subdomain chosen by the customer when subscribing. */
  requestedSubdomain: string | null;
  /** Plan ceiling; null when the plan does not mention custom domains. */
  maxCustomDomains: number | null;
  organizations: Array<{
    id: string;
    name: string;
    alias: string;
    isPrimary: boolean;
    status: string;
  }>;
};

export interface TenantDomainRepositoryPort {
  /** The tenant's subdomain, or the one just reserved; null when the hostname is taken. */
  reserveSubdomain(input: NewDomain): Promise<TenantDomain | null>;
  /** Null when the hostname is already attached somewhere. */
  createCustom(input: NewDomain): Promise<TenantDomain | null>;
  get(id: string): Promise<TenantDomain | null>;
  listByTenant(verticalTenantId: string): Promise<TenantDomain[]>;
  list(filter: {
    q?: string;
    limit: number;
    offset: number;
  }): Promise<{ items: TenantDomain[]; total: number }>;
  /** Optimistic update: CONFLICT when the row changed meanwhile. */
  update(domain: TenantDomain, patch: TenantDomainPatch): Promise<TenantDomain>;
  setPrimary(domain: TenantDomain): Promise<TenantDomain>;
  /** Claims the domains to check (safe with several instances). */
  claimDue(limit: number): Promise<TenantDomain[]>;
  /** Deprovisioned tenants lose their custom domains. */
  markDeprovisionedForRemoval(): Promise<number>;
  tenantContext(verticalTenantId: string): Promise<TenantDomainContext | null>;
}

export const TENANT_DOMAIN_REPOSITORY_PORT = Symbol('TENANT_DOMAIN_REPOSITORY_PORT');
export const CUSTOM_HOSTNAME_PROVIDER_PORT = Symbol('CUSTOM_HOSTNAME_PROVIDER_PORT');

/** Names the platform keeps for itself under the base domain. */
const RESERVED_LABELS: ReadonlySet<string> = new Set(
  (
    'www api admin app apps auth login sso id accounts platform edge console mail smtp imap mx ftp ' +
    'cdn static assets status support help docs blog dev test staging demo sandbox ns1 ns2 vpn ' +
    'internal customers proxy-fallback'
  ).split(' '),
);
const MAX_LABEL = 40;
const NUMBERED_CANDIDATES = 8;

const invalid = (message: string, code: string, extra: Record<string, unknown> = {}) =>
  new DomainError(ErrorCode.VALIDATION_ERROR, message, [{ code, ...extra }]);

export function subdomainLabel(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_LABEL)
    .replace(/^-+|-+$/g, '');
}

/**
 * Labels to try, in order. A label asked for explicitly is used as is or refused: it is never
 * silently replaced by another one.
 */
export function subdomainCandidates(input: {
  requested?: string | null;
  name: string;
  tenantId: string;
}): string[] {
  const requested = input.requested?.trim();
  if (requested) {
    const label = subdomainLabel(requested);
    if (label !== requested.toLowerCase() || label.length < 3) {
      throw invalid(`"${requested}" is not a usable subdomain`, 'SUBDOMAIN_INVALID');
    }
    if (RESERVED_LABELS.has(label)) {
      throw invalid(`Subdomain "${label}" is reserved`, 'SUBDOMAIN_RESERVED');
    }
    return [label];
  }
  const base = subdomainLabel(input.name) || 'tenant';
  const usable = base.length >= 3 && !RESERVED_LABELS.has(base);
  return [
    ...(usable ? [base] : []),
    ...Array.from({ length: NUMBERED_CANDIDATES }, (_, i) => `${base}-${i + 2}`),
    `${base}-${input.tenantId.replace(/-/g, '').slice(0, 12)}`,
  ];
}

const NON_PUBLIC = /(^|\.)(localhost|local|internal|test|example|invalid|onion|arpa|lan|home)$/;

/** A custom domain is a public name outside the platform's own zones. */
export function assertCustomHostname(
  raw: string,
  platformDomains: ReadonlyArray<string | undefined>,
): string {
  const hostname = raw.trim().toLowerCase().replace(/\.$/, '');
  if (!validateHostname(hostname).ok || /^[\d.]+$/.test(hostname)) {
    throw invalid('Invalid hostname', 'HOSTNAME_INVALID', { hostname });
  }
  if (NON_PUBLIC.test(hostname)) {
    throw invalid('This hostname is not a public domain name', 'HOSTNAME_NOT_PUBLIC', { hostname });
  }
  for (const base of platformDomains) {
    if (base && (hostname === base || hostname.endsWith(`.${base}`))) {
      throw invalid('This hostname belongs to the platform', 'HOSTNAME_RESERVED', { hostname });
    }
  }
  return hostname;
}

/** Both proofs are required before a domain is served for the first time. */
export function isLive(o: CustomHostnameObservation): boolean {
  return o.hostnameStatus === 'active' && o.tlsStatus === 'active';
}

const LOST_TLS = new Set(['expired', 'deleted', 'inactive']);

/** A renewal in progress does not take a served domain down; a lost hostname or certificate does. */
export function isLost(o: CustomHostnameObservation): boolean {
  return o.hostnameStatus !== 'active' || LOST_TLS.has(o.tlsStatus);
}
