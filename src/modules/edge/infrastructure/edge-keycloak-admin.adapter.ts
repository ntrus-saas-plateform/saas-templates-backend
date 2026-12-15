import { Inject, Injectable } from '@nestjs/common';
import { APP_CONFIG } from '../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../shared/configuration/environment.schema.js';
import { CircuitBreaker } from '../../../shared/security/resilience.js';
import { DomainError, ErrorCode } from '../../../core/domain/errors/domain-error.js';
import type {
  EdgeIdentityAdminPort,
  ProvisionEdgeIdentityInput,
} from '../domain/ports/edge-identity-admin.port.js';

interface TokenResponse {
  access_token: string;
  expires_in?: number;
}

interface KeycloakUser {
  id?: string;
  email?: string;
  attributes?: Record<string, string[]>;
}

interface KeycloakClient {
  id?: string;
  clientId?: string;
  enabled?: boolean;
  attributes?: Record<string, string>;
}

@Injectable()
export class EdgeKeycloakAdminAdapter implements EdgeIdentityAdminPort {
  private accessToken: string | null = null;
  private tokenExpiresAt = 0;
  private readonly circuitBreaker = new CircuitBreaker();

  constructor(@Inject(APP_CONFIG) private readonly config: EnvironmentConfig) {}

  async provisionInvitedIdentity(
    input: ProvisionEdgeIdentityInput,
  ): Promise<string> {
    return this.circuitBreaker.execute(async () => {
      const token = await this.getAccessToken();
      const base = this.adminBase();
      let identityId = await this.findManagedIdentity(input.email, token);
      if (identityId) {
        await this.setEnabledWithToken(identityId, true, token);
      } else {
        const [firstName, ...lastNameParts] = input.displayName
          .trim()
          .split(/\s+/);
        const createResponse = await fetch(`${base}/users`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: input.email,
            username: input.email,
            firstName: firstName ?? '',
            lastName: lastNameParts.join(' '),
            enabled: true,
            emailVerified: false,
            attributes: { edge_administrator_managed: ['true'] },
          }),
        });
        if (createResponse.status === 409) {
          identityId = await this.findManagedIdentity(input.email, token);
          if (!identityId) {
            throw new Error(
              'A Keycloak identity already exists for this email',
            );
          }
          await this.setEnabledWithToken(identityId, true, token);
        } else {
          if (createResponse.status !== 201) {
            throw new Error(
              `Edge Keycloak user creation failed: ${createResponse.status}`,
            );
          }
          identityId = await this.createdUserId(
            createResponse,
            input.email,
            token,
          );
        }
      }
      if (!identityId) {
        throw new Error(
          'Edge Keycloak created the user but returned no identity id',
        );
      }

      const actionUrl = new URL(
        `${this.adminBase()}/users/${encodeURIComponent(identityId)}/execute-actions-email`,
      );
      actionUrl.searchParams.set(
        'client_id',
        this.config.EDGE_KEYCLOAK_WEB_CLIENT_ID,
      );
      actionUrl.searchParams.set('redirect_uri', input.invitationUrl);
      actionUrl.searchParams.set('lifespan', String(input.lifespanSeconds));

      try {
        const actionResponse = await fetch(actionUrl, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(['VERIFY_EMAIL', 'UPDATE_PASSWORD']),
        });
        if (!actionResponse.ok) {
          throw new Error(
            `Edge Keycloak invitation email failed: ${actionResponse.status}`,
          );
        }
      } catch (error) {
        try {
          await this.setEnabledWithToken(identityId, false, token);
        } catch (cleanupError) {
          throw new AggregateError(
            [error, cleanupError],
            'Invitation email failed and the new Keycloak identity could not be disabled',
          );
        }
        throw error;
      }
      return identityId;
    });
  }

  async setIdentityEnabled(
    identityId: string,
    enabled: boolean,
  ): Promise<void> {
    await this.circuitBreaker.execute(async () => {
      const token = await this.getAccessToken();
      await this.setEnabledWithToken(identityId, enabled, token);
    });
  }

  async provisionServiceClient(input: {
    clientId: string;
    identityId: string;
    name: string;
    description?: string | null;
  }): Promise<{ keycloakClientId: string; clientId: string; clientSecret: string }> {
    return this.circuitBreaker.execute(async () => {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$/.test(input.clientId)) {
        throw new Error('Invalid service client identifier');
      }
      const token = await this.getAccessToken();
      const existing = await this.findServiceClient(input.clientId, token);
      if (existing) {
        throw new Error('A Keycloak client already exists for this service identity');
      }
      const response = await fetch(`${this.adminBase()}/clients`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientId: input.clientId,
          name: input.name,
          description: input.description ?? undefined,
          enabled: true,
          protocol: 'openid-connect',
          publicClient: false,
          serviceAccountsEnabled: true,
          standardFlowEnabled: false,
          implicitFlowEnabled: false,
          directAccessGrantsEnabled: false,
          fullScopeAllowed: false,
          attributes: {
            edge_service_identity_managed: 'true',
            edge_service_identity_id: input.identityId,
          },
          protocolMappers: [
            {
              name: 'edge-api-audience',
              protocol: 'openid-connect',
              protocolMapper: 'oidc-audience-mapper',
              consentRequired: false,
              config: {
                'included.client.audience': this.config.EDGE_KEYCLOAK_AUDIENCE,
                'id.token.claim': 'false',
                'access.token.claim': 'true',
              },
            },
          ],
        }),
      });
      if (response.status !== 201) {
        throw new Error(
          `Edge Keycloak service client creation failed: ${response.status}`,
        );
      }
      const location = response.headers.get('Location');
      let keycloakClientId = location
        ? new URL(location, this.config.KEYCLOAK_ADMIN_URL).pathname
            .split('/')
            .filter(Boolean)
            .pop() ?? ''
        : '';
      if (!keycloakClientId) {
        const created = await this.findServiceClient(input.clientId, token);
        keycloakClientId = created?.id ?? '';
      }
      if (!keycloakClientId) {
        throw new Error(
          'Edge Keycloak created the service client but returned no client ID',
        );
      }
      let clientSecret: string;
      try {
        const secretResponse = await fetch(
          `${this.adminBase()}/clients/${encodeURIComponent(keycloakClientId)}/client-secret`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (!secretResponse.ok) {
          throw new Error(
            `Edge Keycloak service secret creation failed: ${secretResponse.status}`,
          );
        }
        const secret = (await secretResponse.json()) as { value?: string };
        if (typeof secret.value !== 'string' || secret.value.length < 16) {
          throw new Error(
            'Edge Keycloak returned no valid service client secret',
          );
        }
        clientSecret = secret.value;
      } catch (error) {
        try {
          const deleteResponse = await fetch(
            `${this.adminBase()}/clients/${encodeURIComponent(keycloakClientId)}`,
            {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (!deleteResponse.ok && deleteResponse.status !== 404) {
            throw new Error(
              `Edge Keycloak service client cleanup failed: ${deleteResponse.status}`,
            );
          }
        } catch (cleanupError) {
          throw new AggregateError(
            [error, cleanupError],
            'Service secret creation failed and the new Keycloak client could not be deleted',
          );
        }
        throw error;
      }
      return {
        keycloakClientId,
        clientId: input.clientId,
        clientSecret,
      };
    });
  }

  async rotateServiceClientSecret(
    keycloakClientId: string,
    identityId: string,
  ): Promise<string> {
    return this.circuitBreaker.execute(async () => {
      const token = await this.getAccessToken();
      await this.assertManagedServiceClient(
        keycloakClientId,
        identityId,
        token,
      );
      const response = await fetch(
        `${this.adminBase()}/clients/${encodeURIComponent(keycloakClientId)}/client-secret`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!response.ok) {
        throw new Error(
          `Edge Keycloak service secret rotation failed: ${response.status}`,
        );
      }
      const result = (await response.json()) as { value?: string };
      if (typeof result.value !== 'string' || result.value.length < 16) {
        throw new Error(
          'Edge Keycloak rotation returned no valid service client secret',
        );
      }
      return result.value;
    });
  }

  async setServiceClientEnabled(
    keycloakClientId: string,
    identityId: string,
    enabled: boolean,
  ): Promise<void> {
    await this.circuitBreaker.execute(async () => {
      const token = await this.getAccessToken();
      const client = await this.assertManagedServiceClient(
        keycloakClientId,
        identityId,
        token,
      );
      const response = await fetch(
        `${this.adminBase()}/clients/${encodeURIComponent(keycloakClientId)}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...client, enabled }),
        },
      );
      if (!response.ok) {
        throw new Error(
          `Edge Keycloak service client state update failed: ${response.status}`,
        );
      }
    });
  }

  async deleteServiceClient(
    keycloakClientId: string,
    identityId: string,
  ): Promise<void> {
    await this.circuitBreaker.execute(async () => {
      const token = await this.getAccessToken();
      await this.assertManagedServiceClient(
        keycloakClientId,
        identityId,
        token,
      );
      const response = await fetch(
        `${this.adminBase()}/clients/${encodeURIComponent(keycloakClientId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!response.ok && response.status !== 404) {
        throw new Error(
          `Edge Keycloak service client deletion failed: ${response.status}`,
        );
      }
    });
  }

  async getIdentitySecurityState(identityId: string): Promise<{
    enabled: boolean;
    emailVerified: boolean;
    mfaEnrolled: boolean;
    requiredActions: readonly string[];
  }> {
    return this.circuitBreaker.execute(async () => {
      const token = await this.getAccessToken();
      const base = this.adminBase();
      const identityResponse = await fetch(
        `${base}/users/${encodeURIComponent(identityId)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!identityResponse.ok) {
        throw new Error(
          `Edge Keycloak identity lookup failed: ${identityResponse.status}`,
        );
      }
      const identity = (await identityResponse.json()) as {
        enabled?: boolean;
        emailVerified?: boolean;
        requiredActions?: string[];
      };
      const credentialResponse = await fetch(
        `${base}/users/${encodeURIComponent(identityId)}/credentials`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!credentialResponse.ok) {
        throw new Error(
          `Edge Keycloak credential lookup failed: ${credentialResponse.status}`,
        );
      }
      const credentials = (await credentialResponse.json()) as Array<{
        type?: string;
        credentialData?: string;
      }>;
      const mfaTypes = new Set(['otp', 'webauthn', 'webauthn-passwordless']);
      const mfaEnrolled = credentials.some((credential) =>
        mfaTypes.has((credential.type ?? '').toLowerCase()),
      );
      return {
        enabled: identity.enabled === true,
        emailVerified: identity.emailVerified === true,
        mfaEnrolled,
        requiredActions: [...(identity.requiredActions ?? [])],
      };
    });
  }

  private async setEnabledWithToken(
    identityId: string,
    enabled: boolean,
    token: string,
  ): Promise<void> {
    const url = `${this.adminBase()}/users/${encodeURIComponent(identityId)}`;
    const currentResponse = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!currentResponse.ok) {
      throw new Error('Edge Keycloak identity was not found');
    }
    const current = (await currentResponse.json()) as Record<string, unknown>;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...current, enabled }),
    });
    if (!response.ok) {
      throw new Error(
        `Edge Keycloak user state update failed: ${response.status}`,
      );
    }
  }

  private async findManagedIdentity(
    email: string,
    token: string,
  ): Promise<string | null> {
    const url = new URL(`${this.adminBase()}/users`);
    url.searchParams.set('email', email);
    url.searchParams.set('exact', 'true');
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      throw new Error(`Edge Keycloak user lookup failed: ${response.status}`);
    }
    const users = (await response.json()) as KeycloakUser[];
    const match = users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase(),
    );
    if (!match) return null;
    const managed =
      Array.isArray(match.attributes?.edge_administrator_managed) &&
      match.attributes.edge_administrator_managed.includes('true');
    if (!managed || !match.id) return null;
    return match.id;
  }

  private async findServiceClient(
    clientId: string,
    token: string,
  ): Promise<KeycloakClient | null> {
    const url = new URL(`${this.adminBase()}/clients`);
    url.searchParams.set('clientId', clientId);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      throw new Error(
        `Edge Keycloak service client lookup failed: ${response.status}`,
      );
    }
    const clients = (await response.json()) as KeycloakClient[];
    return clients.find((client) => client.clientId === clientId) ?? null;
  }

  private async assertManagedServiceClient(
    keycloakClientId: string,
    identityId: string,
    token: string,
  ): Promise<KeycloakClient> {
    const response = await fetch(
      `${this.adminBase()}/clients/${encodeURIComponent(keycloakClientId)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!response.ok) {
      throw new Error('Edge Keycloak service client was not found');
    }
    const client = (await response.json()) as KeycloakClient;
    if (
      client.attributes?.edge_service_identity_managed !== 'true' ||
      client.attributes.edge_service_identity_id !== identityId
    ) {
      throw new Error('Keycloak client is not managed by this service identity');
    }
    return client;
  }

  private async createdUserId(
    response: Response,
    email: string,
    token: string,
  ): Promise<string | null> {
    const location =
      response.headers.get('Location') ?? response.headers.get('location');
    if (location) {
      const identityId = new URL(
        location,
        this.config.KEYCLOAK_ADMIN_URL,
      ).pathname
        .split('/')
        .filter(Boolean)
        .pop();
      if (identityId) return identityId;
    }

    return this.findManagedIdentity(email, token);
  }

  private adminBase(): string {
    return `${this.config.KEYCLOAK_ADMIN_URL.replace(/\/$/, '')}/admin/realms/${encodeURIComponent(
      this.config.EDGE_KEYCLOAK_ADMIN_REALM,
    )}`;
  }

  private async getAccessToken(): Promise<string> {
    if (!this.config.EDGE_KEYCLOAK_ADMIN_ENABLED) {
      // An integration that is not switched on is unavailable (503), not a server fault (500).
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        'Edge Keycloak administrator provisioning is disabled',
      );
    }
    if (!this.config.EDGE_KEYCLOAK_ADMIN_CLIENT_SECRET.trim()) {
      throw new Error('EDGE_KEYCLOAK_ADMIN_CLIENT_SECRET must be configured');
    }
    if (this.accessToken && Date.now() < this.tokenExpiresAt - 5000) {
      return this.accessToken;
    }

    const tokenUrl = `${this.config.KEYCLOAK_ADMIN_URL.replace(/\/$/, '')}/realms/${encodeURIComponent(
      this.config.EDGE_KEYCLOAK_ADMIN_REALM,
    )}/protocol/openid-connect/token`;
    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: this.config.EDGE_KEYCLOAK_ADMIN_CLIENT_ID,
      client_secret: this.config.EDGE_KEYCLOAK_ADMIN_CLIENT_SECRET,
    });
    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!response.ok) {
      throw new Error(
        `Edge Keycloak service-account authentication failed: ${response.status}`,
      );
    }
    const result = (await response.json()) as TokenResponse;
    if (!result.access_token) {
      throw new Error(
        'Edge Keycloak service-account response contained no access token',
      );
    }
    this.accessToken = result.access_token;
    this.tokenExpiresAt = Date.now() + (result.expires_in ?? 60) * 1000;
    return this.accessToken;
  }
}
