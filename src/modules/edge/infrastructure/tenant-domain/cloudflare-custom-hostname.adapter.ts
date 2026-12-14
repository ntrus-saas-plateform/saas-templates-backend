import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { SecretsProviderPort } from '../../domain/infrastructure-provisioning/secrets-provider.port.js';
import type {
  CustomHostnameObservation,
  CustomHostnameProviderPort,
  DnsRecord,
} from '../../domain/tenant-domain/tenant-domain.js';

export type CloudflareForSaasOptions = {
  zoneId?: string;
  /** Host the customers point their CNAME at. */
  cnameTarget?: string;
  /** Opaque Vault reference of the API token (SSL and Certificates: Edit, on that zone only). */
  tokenRef?: string;
  secrets: Pick<SecretsProviderPort, 'get'>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
};

type Json = Record<string, unknown>;
const API = 'https://api.cloudflare.com/client/v4';
const obj = (v: unknown): Json =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {};
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const text = (v: unknown): string | null => (typeof v === 'string' && v ? v : null);

/** Cloudflare for SaaS custom hostnames. Every status comes from Cloudflare's own answer. */
export class CloudflareCustomHostnameAdapter implements CustomHostnameProviderPort {
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly options: CloudflareForSaasOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch.bind(globalThis);
  }

  isConfigured(): boolean {
    return Boolean(this.options.zoneId && this.options.cnameTarget && this.options.tokenRef);
  }

  async create(hostname: string) {
    const existing = await this.findByHostname(hostname);
    if (existing) return existing;
    const created = await this.call('POST', '', {
      hostname,
      // TXT validation works before the customer moves its traffic: no downtime at the switch.
      ssl: { method: 'txt', type: 'dv', settings: { min_tls_version: '1.2' } },
    });
    return this.observe(obj(created?.result));
  }

  async get(id: string) {
    const res = await this.call('GET', `/${encodeURIComponent(id)}`, undefined, true);
    return res ? this.observe(obj(res.result)) : null;
  }

  async remove(id: string) {
    await this.call('DELETE', `/${encodeURIComponent(id)}`, undefined, true);
  }

  private async findByHostname(hostname: string) {
    const res = await this.call('GET', `?hostname=${encodeURIComponent(hostname)}`);
    // The filter is not an exact match.
    const hit = list(res?.result)
      .map(obj)
      .find((r) => String(r.hostname).toLowerCase() === hostname);
    return hit ? this.observe(hit) : null;
  }

  private observe(r: Json): CustomHostnameObservation {
    const id = text(r.id);
    const hostname = text(r.hostname);
    if (!id || !hostname) {
      throw this.unavailable('Cloudflare returned an unusable custom hostname');
    }
    const ssl = obj(r.ssl);
    const records: DnsRecord[] = [
      { type: 'CNAME', name: hostname, value: this.options.cnameTarget!, purpose: 'ROUTING' },
    ];
    const txt = (name: unknown, value: unknown, purpose: DnsRecord['purpose']) => {
      if (text(name) && text(value)) {
        records.push({ type: 'TXT', name: String(name), value: String(value), purpose });
      }
    };
    const owner = obj(r.ownership_verification);
    txt(owner.name, owner.value, 'OWNERSHIP');
    for (const v of list(ssl.validation_records).map(obj)) {
      txt(v.txt_name, v.txt_value, 'CERTIFICATE');
    }
    return {
      id,
      hostname,
      hostnameStatus: text(r.status) ?? 'unknown',
      tlsStatus: text(ssl.status) ?? 'unknown',
      records,
      errors: [
        ...list(r.verification_errors).map(String),
        ...list(ssl.validation_errors).map((e) => String(obj(e).message ?? '')),
      ].filter(Boolean),
    };
  }

  private async call(
    method: string,
    path: string,
    body?: Json,
    missingIsNull = false,
  ): Promise<Json | null> {
    if (!this.isConfigured()) {
      throw this.unavailable('Cloudflare for SaaS is not configured', 'CUSTOM_DOMAINS_UNAVAILABLE');
    }
    const token = (await this.options.secrets.get(this.options.tokenRef!)).token;
    if (!token) {
      throw this.unavailable(
        'The Cloudflare API token is missing in the vault',
        'CUSTOM_DOMAINS_UNAVAILABLE',
      );
    }
    const url = `${API}/zones/${encodeURIComponent(this.options.zoneId!)}/custom_hostnames${path}`;
    let res: Response;
    try {
      res = await this.fetchImpl(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(this.options.timeoutMs ?? 10_000),
        redirect: 'error',
      });
    } catch {
      throw this.unavailable('Cloudflare cannot be reached');
    }
    if (res.status === 404 && missingIsNull) return null;
    const json = obj(await res.json().catch(() => null));
    if (res.ok && (json.success === true || method === 'DELETE')) return json;
    const reasons = list(json.errors)
      .map(obj)
      .map((e) => `${String(e.code ?? '')} ${String(e.message ?? '')}`.trim())
      .join('; ');
    const message =
      `Cloudflare refused the request (HTTP ${res.status})${reasons ? `: ${reasons}` : ''}`.slice(
        0,
        500,
      );
    // The hostname itself is refused: sending the same request again cannot succeed.
    if (method === 'POST' && (res.status === 400 || res.status === 409)) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, message, [
        { code: 'CUSTOM_HOSTNAME_REFUSED' },
      ]);
    }
    throw this.unavailable(message);
  }

  private unavailable(message: string, code = 'CUSTOM_HOSTNAME_PROVIDER_ERROR') {
    return new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, message, [{ code }]);
  }
}
