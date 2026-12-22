/**
 * P7 lab — step 4: explicit registry compatibility declarations (P7.2 is fail-closed:
 * empty allowlists never authorize). Everything goes through the audited registry
 * use cases. Published technical versions are immutable, so a new version 1.0.1
 * carrying the declarations is created, validated and published.
 *
 * Profile certification: there is no profile-certification workflow in P7 yet. The
 * lab records an OPERATOR DECLARATION (audited, labelled certificationBasis =
 * LAB_OPERATOR_DECLARATION) — it is NOT a production certification.
 */
import { bootContext, LAB_ACTOR } from './context.mjs';

const VERTICAL_ID = 'c59f3b63-9551-46db-a9d6-1bd1cbddce0d';
const PLATFORM_ID = 'd3341660-717f-46dd-99c2-450732a400dd';
const ENVIRONMENT_ID = '5c5251d7-b4d9-4dae-a7c6-56471651c932';
const CONTRACT_ID = '9d50ce0d-9f71-41e3-8487-e9d00a14568d';
const app = await bootContext();
const reg = await import('../../dist/modules/edge/application/registry/registry.use-cases.js');
const { REGISTRY_REPOSITORY_PORT } = await import('../../dist/modules/edge/domain/registry/registry-repository.port.js');
const repo = app.get(REGISTRY_REPOSITORY_PORT);
const uc = (n) => app.get(reg[n]);
const say = (m) => console.log(`• ${m}`);
try {
  const vertical = await repo.getVerticalRegistryByVerticalId(VERTICAL_ID);
  const profile = await repo.getProfileByCode('SHARED_SAAS');
  const contract = await repo.getContract(CONTRACT_ID);
  const platform = await repo.getPlatform(PLATFORM_ID);
  const env = await repo.getEnvironment(ENVIRONMENT_ID);

  await uc('UpdateVerticalRegistryUseCase').execute({
    actorId: LAB_ACTOR, id: vertical.id, expectedVersion: vertical.version,
    patch: {
      compatiblePlatformIds: [PLATFORM_ID], compatibleEnvironmentIds: [ENVIRONMENT_ID],
      compatibleProfileIds: [profile.id], compatibleContractIds: [CONTRACT_ID],
    },
  });
  say('vertical allowlists declared');

  await uc('UpdatePlatformUseCase').execute({
    actorId: LAB_ACTOR, id: PLATFORM_ID, expectedVersion: platform.version,
    patch: { allowedVerticalIds: [VERTICAL_ID], supportedProfileCodes: ['SHARED_SAAS'], supportedEnvironmentTypes: ['PRODUCTION'] },
  });
  say(`platform allowlists declared (type ${platform.platformType})`);

  await uc('UpdateEnvironmentUseCase').execute({
    actorId: LAB_ACTOR, id: ENVIRONMENT_ID, expectedVersion: env.version,
    patch: {
      allowedProfileCodes: ['SHARED_SAAS'], securityClassification: 'CONFIDENTIAL',
      dataResidencyConstraints: { country: 'CD', region: 'local', note: 'Local lab runtime' },
    },
  });
  say('environment profile allowlist, classification and residency declared');

  await uc('UpdateDeploymentProfileUseCase').execute({
    actorId: LAB_ACTOR, id: profile.id,
    patch: {
      compatibleVerticalIds: [VERTICAL_ID], compatiblePlatformTypes: [platform.platformType], compatibleEnvironmentTypes: ['PRODUCTION'],
      certificationStatus: 'CERTIFIED',
      metadata: {
        ...(profile.metadata ?? {}), certificationBasis: 'LAB_OPERATOR_DECLARATION',
        certifiedBy: LAB_ACTOR, certifiedAt: new Date().toISOString(),
        certificationEvidence: ['docs/edge/provisioning/01-TENANT-PROVISIONING-RUNS.md'],
      },
    },
  });
  say('profile SHARED_SAAS compatibilities + lab operator certification declared');

  const versions = await repo.listTechnicalVersions(vertical.id, { limit: 50 });
  let v = versions.items.find((x) => x.technicalVersion === '1.0.1');
  if (!v) {
    v = await uc('CreateTechnicalVersionUseCase').execute({
      actorId: LAB_ACTOR, verticalRegistryId: vertical.id, technicalVersion: '1.0.1',
      changeSummary: `Compatibility declarations (SHARED_SAAS, PRODUCTION, contract ${contract.contractVersion})`,
    });
  }
  if (v.versionStatus === 'DRAFT') {
    await uc('UpdateTechnicalVersionDraftUseCase').execute({
      actorId: LAB_ACTOR, id: v.id,
      patch: { compatibleProfileCodes: ['SHARED_SAAS'], compatibleRuntimeTypes: ['PRODUCTION'], compatibleContractVersions: [contract.contractVersion] },
    });
    v = await uc('TransitionTechnicalVersionUseCase').execute({ actorId: LAB_ACTOR, id: v.id, toStatus: 'VALIDATING' });
  }
  if (v.versionStatus === 'VALIDATING') {
    v = await uc('TransitionTechnicalVersionUseCase').execute({ actorId: LAB_ACTOR, id: v.id, toStatus: 'PUBLISHED' });
  }
  say(`technical version 1.0.1 → ${v.versionStatus}`);

  const { evaluateRegistryCompatibility } = await import('../../dist/modules/edge/domain/registry/compatibility-engine.js');
  const r = evaluateRegistryCompatibility({
    vertical: await repo.getVerticalRegistryByVerticalId(VERTICAL_ID), technicalVersion: await repo.getTechnicalVersion(v.id),
    platform: await repo.getPlatform(PLATFORM_ID), environment: await repo.getEnvironment(ENVIRONMENT_ID),
    profile: await repo.getProfileByCode('SHARED_SAAS'), contract, evaluatedBy: LAB_ACTOR, correlationId: 'lab', now: new Date(),
  });
  say(`compatibility → ${r.result} ${JSON.stringify(r.reasons ?? [])}`);
} finally {
  await app.close();
}
