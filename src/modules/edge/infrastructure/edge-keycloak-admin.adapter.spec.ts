import { afterEach, describe, expect, it, vi } from 'vitest';
import { EdgeKeycloakAdminAdapter } from './edge-keycloak-admin.adapter.js';

const config = {
  EDGE_KEYCLOAK_ADMIN_ENABLED: true,
  EDGE_KEYCLOAK_ADMIN_CLIENT_SECRET: 'test-only-secret',
  EDGE_KEYCLOAK_ADMIN_REALM: 'edge-admin',
  EDGE_KEYCLOAK_ADMIN_CLIENT_ID: 'edge-admin-api',
  EDGE_KEYCLOAK_AUDIENCE: 'edge-admin-api',
  KEYCLOAK_ADMIN_URL: 'https://keycloak.example.test',
};

function jsonResponse(body: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), { status, headers });
}

describe('EdgeKeycloakAdminAdapter service clients', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('creates a confidential client and obtains its real Keycloak secret', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: 'admin-token' }))
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(
        new Response(null, {
          status: 201,
          headers: {
            Location:
              'https://keycloak.example.test/admin/realms/edge-admin/clients/client-123',
          },
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ value: 'keycloak-generated-secret' }));
    vi.stubGlobal('fetch', fetchMock);
    const adapter = new EdgeKeycloakAdminAdapter(config as never);

    await expect(
      adapter.provisionServiceClient({
        clientId: 'BATCH_WORKER',
        identityId: 'service-123',
        name: 'Batch worker',
      }),
    ).resolves.toEqual({
      keycloakClientId: 'client-123',
      clientId: 'BATCH_WORKER',
      clientSecret: 'keycloak-generated-secret',
    });

    const clientRequest = fetchMock.mock.calls[2];
    const representation = JSON.parse(String(clientRequest[1]?.body));
    expect(representation).toMatchObject({
      clientId: 'BATCH_WORKER',
      publicClient: false,
      serviceAccountsEnabled: true,
      standardFlowEnabled: false,
      fullScopeAllowed: false,
    });
    expect(representation).not.toHaveProperty('secret');
    expect(fetchMock.mock.calls[3][0]).toContain(
      '/clients/client-123/client-secret',
    );
  });

  it('deletes a newly created client when Keycloak secret creation fails', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: 'admin-token' }))
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(
        new Response(null, {
          status: 201,
          headers: {
            Location:
              'https://keycloak.example.test/admin/realms/edge-admin/clients/client-123',
          },
        }),
      )
      .mockResolvedValueOnce(jsonResponse({}, 503))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const adapter = new EdgeKeycloakAdminAdapter(config as never);

    await expect(
      adapter.provisionServiceClient({
        clientId: 'BATCH_WORKER',
        identityId: 'service-123',
        name: 'Batch worker',
      }),
    ).rejects.toThrow('Edge Keycloak service secret creation failed: 503');
    expect(fetchMock.mock.calls[4][1]?.method).toBe('DELETE');
  });
});
