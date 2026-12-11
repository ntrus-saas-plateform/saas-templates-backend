export interface ProvisionEdgeIdentityInput {
  email: string;
  displayName: string;
  invitationUrl: string;
  lifespanSeconds: number;
}

export interface EdgeIdentityAdminPort {
  provisionInvitedIdentity(input: ProvisionEdgeIdentityInput): Promise<string>;
  setIdentityEnabled(identityId: string, enabled: boolean): Promise<void>;
  provisionServiceClient(input: {
    clientId: string;
    identityId: string;
    name: string;
    description?: string | null;
  }): Promise<{ keycloakClientId: string; clientId: string; clientSecret: string }>;
  rotateServiceClientSecret(
    keycloakClientId: string,
    identityId: string,
  ): Promise<string>;
  setServiceClientEnabled(
    keycloakClientId: string,
    identityId: string,
    enabled: boolean,
  ): Promise<void>;
  deleteServiceClient(keycloakClientId: string, identityId: string): Promise<void>;
  getIdentitySecurityState(identityId: string): Promise<{
    enabled: boolean;
    emailVerified: boolean;
    mfaEnrolled: boolean;
    requiredActions: readonly string[];
  }>;
}

export const EDGE_IDENTITY_ADMIN_PORT = Symbol('EDGE_IDENTITY_ADMIN_PORT');
