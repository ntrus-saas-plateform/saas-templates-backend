/**
 * P7 lab — step 1: technical reference data for OKAPI_RETAIL through the real
 * registry + Vertical Control use cases (P7.2 / P7.5). Idempotent (state file).
 */
import { bootContext, LAB_ACTOR, loadState, saveState, cid } from './context.mjs';

const VERTICAL = { id: 'c59f3b63-9551-46db-a9d6-1bd1cbddce0d', code: 'OKAPI_RETAIL', name: 'Okapi Retail' };
const BB_BASE_URL = process.env.P7_LAB_BB_BASE_URL ?? 'http://127.0.0.1:3100';

const app = await bootContext();
const uc = async (name) => {
  const mod = await import('../../dist/modules/edge/application/registry/registry.use-cases.js');
  return app.get(mod[name]);
};
const pc = async (name) => {
  const mod = await import('../../dist/modules/edge/application/vertical-control/vertical-control.use-cases.js');
  return app.get(mod[name]);
};
const { REGISTRY_REPOSITORY_PORT } = await import('../../dist/modules/edge/domain/registry/registry-repository.port.js');
const repo = app.get(REGISTRY_REPOSITORY_PORT);
const s = loadState();
const step = (m) => console.log(`• ${m}`);

try {
  // 1. Vertical registry entry (DRAFT → VALIDATING → CERTIFIED)
  let reg = await repo.getVerticalRegistryByVerticalId(VERTICAL.id);
  if (!reg) {
    reg = await (await uc('RegisterVerticalUseCase')).execute({
      actorId: LAB_ACTOR, verticalId: VERTICAL.id, code: VERTICAL.code, name: VERTICAL.name,
      description: 'Okapi Retail — supermarché (Business Backend SUPERMARKET)', verticalCategory: 'RETAIL',
    });
  }
  for (const to of ['VALIDATING', 'CERTIFIED']) {
    reg = await repo.getVerticalRegistry(reg.id);
    if (reg.registryStatus === 'CERTIFIED' || reg.status === 'CERTIFIED') break;
    try { await (await uc('TransitionVerticalRegistryUseCase')).execute({ actorId: LAB_ACTOR, id: reg.id, toStatus: to }); } catch (e) { step(`registry → ${to}: ${e.message}`); }
  }
  s.verticalRegistryId = reg.id; step(`vertical registry ${reg.id}`);

  // 2. Technical version 1.0.0 (→ PUBLISHED)
  let tv = (await repo.listTechnicalVersions(reg.id, { limit: 50 })).items?.find((v) => v.technicalVersion === '1.0.0');
  if (!tv) tv = await (await uc('CreateTechnicalVersionUseCase')).execute({ actorId: LAB_ACTOR, verticalRegistryId: reg.id, technicalVersion: '1.0.0', releaseChannel: 'STABLE', changeSummary: 'Initial P7 lab version' });
  for (const to of ['VALIDATING', 'PUBLISHED']) {
    tv = await repo.getTechnicalVersion(tv.id);
    if (tv.status === 'PUBLISHED' || tv.versionStatus === 'PUBLISHED') break;
    try { await (await uc('TransitionTechnicalVersionUseCase')).execute({ actorId: LAB_ACTOR, id: tv.id, toStatus: to }); } catch (e) { step(`version → ${to}: ${e.message}`); }
  }
  s.technicalVersionId = tv.id; step(`technical version ${tv.id}`);

  // 3. Platform (Shared SaaS, served by the Business Backend)
  let pf = (await repo.listPlatforms({ limit: 100, q: 'OKAPI_RETAIL_SHARED' })).items.find((p) => p.code === 'OKAPI_RETAIL_SHARED');
  if (!pf) pf = await (await uc('RegisterPlatformUseCase')).execute({
    actorId: LAB_ACTOR, code: 'OKAPI_RETAIL_SHARED', name: 'Okapi Retail — Shared SaaS', platformType: 'SHARED_SAAS_PLATFORM',
    allowedVerticalIds: [VERTICAL.id], supportedEnvironmentTypes: ['PRODUCTION', 'STAGING'], supportedProfileCodes: [],
    connectivityReference: BB_BASE_URL,
  });
  for (const to of ['VALIDATING', 'ACTIVE']) {
    pf = await repo.getPlatform(pf.id);
    if ((pf.operationalStatus ?? pf.status) === 'ACTIVE') break;
    try { await (await uc('TransitionPlatformUseCase')).execute({ actorId: LAB_ACTOR, id: pf.id, toStatus: to }); } catch (e) { step(`platform → ${to}: ${e.message}`); }
  }
  s.platformId = pf.id; step(`platform ${pf.id}`);

  // 4. Runtime environment PROD
  let env = (await repo.listEnvironments(pf.id, { limit: 50 })).items?.find((e) => e.code === 'OKAPI_RETAIL_PROD');
  if (!env) env = await (await uc('RegisterEnvironmentUseCase')).execute({
    actorId: LAB_ACTOR, platformId: pf.id, code: 'OKAPI_RETAIL_PROD', name: 'Okapi Retail — Production', environmentType: 'PRODUCTION', region: 'local',
  });
  for (const to of ['VALIDATING', 'ACTIVE']) {
    env = await repo.getEnvironment(env.id);
    if ((env.environmentStatus ?? env.status) === 'ACTIVE') break;
    try { await (await uc('TransitionEnvironmentUseCase')).execute({ actorId: LAB_ACTOR, id: env.id, toStatus: to }); } catch (e) { step(`environment → ${to}: ${e.message}`); }
  }
  s.environmentId = env.id; step(`environment ${env.id}`);

  // 5. Deployment profile (seeded by migration 096) — ensure ACTIVE
  const profiles = (await repo.listProfiles({ limit: 50 })).items;
  console.log('  profiles:', profiles.map((p) => `${p.code}:${p.status ?? p.profileStatus}`).join(', '));
  const prof = profiles.find((p) => /SHARED/i.test(p.code)) ?? profiles[0];
  if ((prof.status ?? prof.profileStatus) !== 'ACTIVE') {
    for (const to of ['VALIDATING', 'ACTIVE']) {
      try { await (await uc('TransitionDeploymentProfileUseCase')).execute({ actorId: LAB_ACTOR, id: prof.id, toStatus: to }); } catch (e) { step(`profile → ${to}: ${e.message}`); }
    }
  }
  s.deploymentProfileId = prof.id; s.deploymentProfileCode = prof.code; step(`deployment profile ${prof.code}`);

  // 6. Control contract 1.0.0 (→ PUBLISHED)
  let ct = (await repo.listContracts({ verticalId: VERTICAL.id, limit: 50 })).items?.find((c) => c.contractVersion === '1.0.0');
  if (!ct) ct = await (await uc('CreateControlContractUseCase')).execute({
    actorId: LAB_ACTOR, verticalId: VERTICAL.id, platformId: pf.id, contractCode: 'OKAPI_RETAIL_CONTROL', contractVersion: '1.0.0', schemaVersion: '1.0.0',
    connectivityModel: 'DIRECT_HTTPS', supportedControlOperations: ['handshake', 'discover-contract', 'discover-capabilities', 'verify-health', 'provision', 'suspend', 'resume'],
    s2sAuthPolicy: { profile: 'HMAC_SIGNED', digest: 'sha256' },
  });
  for (const to of ['VALIDATING', 'CERTIFIED', 'PUBLISHED']) {
    ct = await repo.getContract(ct.id);
    if ((ct.contractStatus ?? ct.status) === 'PUBLISHED') break;
    try { await (await uc('TransitionControlContractUseCase')).execute({ actorId: LAB_ACTOR, id: ct.id, toStatus: to }); } catch (e) { step(`contract → ${to}: ${e.message}`); }
  }
  s.contractId = ct.id; step(`control contract ${ct.id}`);
  saveState(s);

  // 7. Vertical Control endpoint (credential lives in Vault: okapi-edge/p7/vertical-control/pci-okapi-retail-bb)
  if (!s.endpointId) {
    const ep = await (await pc('RegisterVerticalControlEndpointUseCase')).execute({
      actorId: LAB_ACTOR, correlationId: cid('pci-register'), verticalRegistryId: reg.id, verticalId: VERTICAL.id, platformId: pf.id,
      environmentId: env.id, code: 'OKAPI_RETAIL_BB_PROD', baseUrl: BB_BASE_URL, contractVersion: '1.0.0', authProfile: 'HMAC_SIGNED',
      credentialRef: 'pci-okapi-retail-bb', allowedScopes: ['control:discover', 'control:provision'],
    });
    s.endpointId = ep.id ?? ep.endpoint?.id; saveState(s);
  }
  step(`vertical control endpoint ${s.endpointId}`);
  for (const [name, label] of [['ValidateVerticalControlEndpointUseCase', 'validate'], ['HandshakeVerticalControlEndpointUseCase', 'handshake'], ['DiscoverVerticalControlContractUseCase', 'discover-contract'], ['DiscoverVerticalControlCapabilitiesUseCase', 'discover-capabilities'], ['HealthCheckVerticalControlEndpointUseCase', 'verify-health']]) {
    try {
      const r = await (await pc(name)).execute({ actorId: LAB_ACTOR, correlationId: cid(label), endpointId: s.endpointId });
      const summary = r?.status ?? r?.outcome ?? r?.endpoint?.status ?? r?.exchange?.exchangeStatus ?? 'ok';
      step(`PCI ${label}: ${typeof summary === 'string' ? summary : JSON.stringify(summary)}`);
    } catch (e) { step(`PCI ${label} FAILED: ${e.message} ${JSON.stringify(e.details ?? '')}`); }
  }
} finally {
  saveState(s);
  await app.close();
}
