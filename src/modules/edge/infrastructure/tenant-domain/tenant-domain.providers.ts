import type { Provider } from '@nestjs/common';
import { SECRETS_PROVIDER_PORT } from '../../domain/infrastructure-provisioning/secrets-provider.port.js';
import { KEYCLOAK_REPOSITORY_PORT } from '../../domain/keycloak-topology/keycloak-repository.port.js';
import { KEYCLOAK_PROVIDER_PORT } from '../../domain/keycloak-topology/keycloak-provider.port.js';
import { CONTROL_V1_BB_CLIENT_PORT } from '../vertical-control/control-v1-business-backend.client.js';
import { ControlV1BusinessBackendClient } from '../vertical-control/control-v1-business-backend.client.js';
import { AUDIT_EVENT_REPOSITORY_PORT } from '../../domain/ports/audit-event-repository.port.js';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import { TenantDomainService } from '../../application/tenant-domain/tenant-domain.service.js';
import {
  CUSTOM_HOSTNAME_PROVIDER_PORT,
  TENANT_DOMAIN_REPOSITORY_PORT,
} from '../../domain/tenant-domain/tenant-domain.js';
import { CloudflareCustomHostnameAdapter } from './cloudflare-custom-hostname.adapter.js';
import { PgTenantDomainRepository } from './pg-tenant-domain.repository.js';
import { TenantDomainWorkerBootstrap } from './tenant-domain-worker.bootstrap.js';
import {
  ControlV1TenantDomainRemote,
  hostnameResolves,
  KeycloakTenantDomainIdentity,
} from './tenant-domain.adapters.js';

/** Tenant domains: one subdomain per tenant + custom domains (Cloudflare for SaaS). */
export const tenantDomainProviders: Provider[] = [
  {
    provide: TENANT_DOMAIN_REPOSITORY_PORT,
    useFactory: (db: ControlPlaneDatabaseService) =>
      new PgTenantDomainRepository(() => db.getPool()),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: CUSTOM_HOSTNAME_PROVIDER_PORT,
    useFactory: (secrets, config: EnvironmentConfig) =>
      new CloudflareCustomHostnameAdapter({
        secrets,
        zoneId: config.EDGE_CLOUDFLARE_ZONE_ID,
        cnameTarget: config.EDGE_CLOUDFLARE_CNAME_TARGET,
        tokenRef: config.EDGE_CLOUDFLARE_TOKEN_REF,
      }),
    inject: [SECRETS_PROVIDER_PORT, APP_CONFIG],
  },
  {
    provide: TenantDomainService,
    useFactory: (
      repo,
      provider,
      db: ControlPlaneDatabaseService,
      keycloakRepo,
      keycloak,
      bb: ControlV1BusinessBackendClient,
      audit,
      config: EnvironmentConfig,
    ) =>
      new TenantDomainService(
        repo,
        provider,
        new KeycloakTenantDomainIdentity(() => db.getPool(), keycloakRepo, keycloak),
        bb.isConfigured() ? new ControlV1TenantDomainRemote(bb) : null,
        audit,
        hostnameResolves,
        {
          baseDomain: config.EDGE_TENANT_BASE_DOMAIN,
          cnameTarget: config.EDGE_CLOUDFLARE_CNAME_TARGET,
          defaultMaxCustomDomains: config.EDGE_TENANT_CUSTOM_DOMAINS_DEFAULT,
        },
      ),
    inject: [
      TENANT_DOMAIN_REPOSITORY_PORT,
      CUSTOM_HOSTNAME_PROVIDER_PORT,
      ControlPlaneDatabaseService,
      KEYCLOAK_REPOSITORY_PORT,
      KEYCLOAK_PROVIDER_PORT,
      CONTROL_V1_BB_CLIENT_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      APP_CONFIG,
    ],
  },
  TenantDomainWorkerBootstrap,
];
