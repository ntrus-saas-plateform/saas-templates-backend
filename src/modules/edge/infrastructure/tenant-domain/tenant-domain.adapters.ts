import { lookup } from 'node:dns/promises';
import type { Pool } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { KeycloakProviderPort } from '../../domain/keycloak-topology/keycloak-provider.port.js';
import type { KeycloakRepositoryPort } from '../../domain/keycloak-topology/keycloak-repository.port.js';
import type {
  TenantDomainIdentityPort,
  TenantDomainRemotePort,
} from '../../domain/tenant-domain/tenant-domain.js';
import type {
  ControlV1BbHttpResult,
  ControlV1BusinessBackendClient,
} from '../vertical-control/control-v1-business-backend.client.js';

const DNS_TIMEOUT_MS = 2_000;

/** Does the name really resolve from here? */
export async function hostnameResolves(hostname: string): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(false), DNS_TIMEOUT_MS);
  });
  const found = lookup(hostname).then(
    () => true,
    () => false,
  );
  return Promise.race([found, timeout]).finally(() => clearTimeout(timer));
}

const hostOf = (uri: string): string | null => {
  try {
    return new URL(uri).hostname;
  } catch {
    return null;
  }
};

/** Redirect URIs and origins of a client once `hostname` is served like `model` already is. */
export function withHost(
  current: { redirectUris: string[]; webOrigins: string[] },
  hostname: string,
  model: string | null,
) {
  const mirrored = model
    ? current.redirectUris.filter((u) => hostOf(u) === model).map((u) => u.replace(model, hostname))
    : [];
  return {
    redirectUris: [...new Set([...current.redirectUris, ...mirrored])],
    webOrigins: [...new Set([...current.webOrigins, `https://${hostname}`])],
  };
}

export function withoutHost(
  current: { redirectUris: string[]; webOrigins: string[] },
  hostname: string,
) {
  const keep = (u: string) => hostOf(u) !== hostname;
  return {
    redirectUris: current.redirectUris.filter(keep),
    webOrigins: current.webOrigins.filter(keep),
  };
}

/** Keeps the tenant's OIDC clients aligned with its domains, through the P7.7 provider. */
export class KeycloakTenantDomainIdentity implements TenantDomainIdentityPort {
  constructor(
    private readonly pool: () => Pool,
    private readonly repo: Pick<KeycloakRepositoryPort, 'getServerById'>,
    private readonly provider: Pick<KeycloakProviderPort, 'updateClientHosts'>,
  ) {}

  async allowHost(verticalTenantId: string, hostname: string) {
    const r = await this.pool().query(
      `SELECT hostname FROM edge_p7_tenant_domains WHERE vertical_tenant_id = $1 AND kind = 'SUBDOMAIN'`,
      [verticalTenantId],
    );
    const model = (r.rows[0]?.hostname as string) ?? null;
    await this.eachClient(verticalTenantId, (c) => withHost(c, hostname, model));
  }

  async revokeHost(verticalTenantId: string, hostname: string) {
    await this.eachClient(verticalTenantId, (c) => withoutHost(c, hostname));
  }

  private async eachClient(
    verticalTenantId: string,
    change: Parameters<KeycloakProviderPort['updateClientHosts']>[3],
  ) {
    const r = await this.pool().query(
      `SELECT c.id, c.client_id, r.realm_name, t.server_id
         FROM edge_p7_keycloak_clients c
         JOIN edge_p7_keycloak_realms r ON r.id = c.realm_id
         JOIN edge_p7_keycloak_topologies t ON t.id = c.topology_id
        WHERE c.tenant_id = $1`,
      [verticalTenantId],
    );
    for (const row of r.rows) {
      const server = await this.repo.getServerById(String(row.server_id));
      if (!server?.adminCredentialRef) {
        throw new DomainError(
          ErrorCode.DEPENDENCY_UNAVAILABLE,
          'Keycloak server of the tenant is not available',
        );
      }
      const applied = await this.provider.updateClientHosts(
        {
          baseUrl: server.baseUrl,
          adminRealm: server.adminRealm,
          adminClientId: server.adminClientId,
          adminCredentialRef: server.adminCredentialRef,
          tlsMode: server.tlsMode === 'REQUIRED' ? 'REQUIRED' : 'OPTIONAL_INSECURE_LOCAL',
          allowPrivateNetwork: server.allowPrivateNetwork,
        },
        String(row.realm_name),
        String(row.client_id),
        change,
      );
      // The desired state follows, so reconciliation does not report a drift.
      await this.pool().query(
        `UPDATE edge_p7_keycloak_clients
            SET redirect_uris = $2, web_origins = $3, version = version + 1, updated_at = NOW()
          WHERE id = $1`,
        [row.id, JSON.stringify(applied.redirectUris), JSON.stringify(applied.webOrigins)],
      );
    }
  }
}

/** `/control/v1` side of the tenant domains. */
export class ControlV1TenantDomainRemote implements TenantDomainRemotePort {
  constructor(
    private readonly bb: Pick<
      ControlV1BusinessBackendClient,
      'putTenantDomain' | 'listDomainRequests'
    >,
  ) {}

  async apply(
    verticalTenantId: string,
    domain: Parameters<TenantDomainRemotePort['apply']>[1],
  ): Promise<void> {
    this.expectOk(
      await this.bb.putTenantDomain(verticalTenantId, {
        hostname: domain.hostname,
        type: domain.type,
        status: domain.status,
        is_primary: domain.isPrimary,
        dns_records: domain.dnsRecords.map(({ type, name, value }) => ({ type, name, value })),
        message: domain.message,
      }),
      'apply the domain',
    );
  }

  async openRequests() {
    const body = this.expectOk(await this.bb.listDomainRequests(), 'list domain requests');
    const items = Array.isArray(body.items) ? (body.items as Array<Record<string, unknown>>) : [];
    return items.map((i) => ({
      verticalTenantId: String(i.tenant_id),
      hostname: String(i.hostname),
      request: i.request === 'REMOVE' ? ('REMOVE' as const) : ('ADD' as const),
    }));
  }

  private expectOk(result: ControlV1BbHttpResult, action: string): Record<string, unknown> {
    if (!result.ok) {
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        `Business Backend refused to ${action} (HTTP ${result.status})`,
      );
    }
    const data = result.body.data;
    return data && typeof data === 'object' && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : result.body;
  }
}
