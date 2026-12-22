import { describe, expect, it, vi } from 'vitest';
import { KeycloakTopologyType } from '../../src/modules/edge/domain/keycloak-topology/keycloak.types.js';
import { handlerInput, harness, realmRecord, topologyRecord } from './edge-keycloak-p71-p74.harness.js';

/** Second tenant of a SHARED_REALM_ORGANIZATIONS vertical: the realm already exists. */
function secondTenant(owner: Parameters<typeof topologyRecord>[0]) {
  const h = harness({ topology: { topologyType: KeycloakTopologyType.SHARED_REALM_ORGANIZATIONS } });
  const joining = h.repo.getTopology.getMockImplementation()!;
  h.repo.getRealmByTopology.mockResolvedValue(null as never);
  Object.assign(h.repo, {
    getRealmByRealmName: vi.fn(async () => realmRecord({ id: 'shared-realm', topologyId: 'owner', managedByEdge: true })),
    getTopology: vi.fn(async (id: string) => (id === 'owner' ? topologyRecord({ id, ...owner }) : joining())),
  });
  return h;
}

describe('P7.7 shared realm', () => {
  it('binds the second tenant to the existing realm instead of registering it again', async () => {
    const h = secondTenant({ topologyType: KeycloakTopologyType.SHARED_REALM_ORGANIZATIONS });
    const outcome = await h.executor(handlerInput(), 'keycloak.provision_realm');
    expect(outcome.status).toBe('SUCCEEDED');
    expect(h.repo.createRealm).not.toHaveBeenCalled();
    expect(h.topologyWrites.some((w) => w.realmRef === 'shared-realm')).toBe(true);
  });

  it.each([
    ['a dedicated realm', { topologyType: KeycloakTopologyType.DEDICATED_REALM }],
    ['another server', { topologyType: KeycloakTopologyType.SHARED_REALM_ORGANIZATIONS, serverId: 'other-server' }],
  ])('never joins %s', async (_label, owner) => {
    const h = secondTenant(owner);
    await h.executor(handlerInput(), 'keycloak.provision_realm');
    expect(h.repo.createRealm).toHaveBeenCalledTimes(1);
    expect(h.topologyWrites.some((w) => w.realmRef === 'shared-realm')).toBe(false);
  });
});
