/**
 * P7 lab — step 6: registers the local Keycloak through the audited P7.7 use case.
 * The service-account secret is read from Vault (okapi-edge/p7/bootstrap/keycloak-provisioner),
 * handed to the use case (which stores it under its own reference), and never printed.
 */
import { bootContext, LAB_ACTOR, cid } from './context.mjs';
const app = await bootContext();
const uc = await import('../../dist/modules/edge/application/keycloak-topology/keycloak.use-cases.js');
const { KEYCLOAK_REPOSITORY_PORT } = await import('../../dist/modules/edge/domain/keycloak-topology/keycloak-repository.port.js');
try {
  const r = await fetch(`${process.env.VAULT_ADDR}/v1/secret/data/okapi-edge/p7/bootstrap/keycloak-provisioner`, { headers: { 'X-Vault-Token': process.env.VAULT_TOKEN } });
  if (!r.ok) throw new Error(`Keycloak provisioner secret not in Vault (${r.status})`);
  const { clientId, clientSecret } = (await r.json()).data.data;
  const provider = await app.get(KEYCLOAK_REPOSITORY_PORT).getProviderByCode('keycloak-managed-v1');
  const server = await app.get(uc.RegisterKeycloakServerUseCase).execute({
    actorId: LAB_ACTOR, correlationId: cid(), providerId: provider.id, code: 'lab-keycloak-local',
    name: 'Keycloak local (lab)', baseUrl: 'http://127.0.0.1:8181', adminRealm: 'master',
    adminClientId: clientId, adminCredential: clientSecret, allowPrivateNetwork: true, environment: 'TEST',
  });
  console.log(`• Keycloak server ${server.code} ${server.operationalStatus}`);
  const caps = await app.get(uc.DiscoverKeycloakCapabilitiesUseCase).execute({ actorId: LAB_ACTOR, correlationId: cid(), serverId: server.id });
  console.log(`• discovery ${JSON.stringify(caps).slice(0, 400)}`);
} finally { await app.close(); }
