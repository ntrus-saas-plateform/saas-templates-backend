/**
 * P7 lab — step 7: publishes the vertical's configuration bundle and web application
 * (P7.8 / P7.9) through the audited use cases. Idempotent by code.
 * The config key and shape come from the Business Backend schema `tenant.locale`.
 * No redirect URI is declared: the lab has no verified domain, so the OIDC client
 * exists but cannot complete a browser login until a hostname is bound.
 */
import { bootContext, LAB_ACTOR } from './context.mjs';

const VERTICAL_ID = 'c59f3b63-9551-46db-a9d6-1bd1cbddce0d';
const app = await bootContext();
const base = '../../dist/modules/edge';
const cfg = await import(`${base}/application/configuration-entitlement/configuration.use-cases.js`);
const exp = await import(`${base}/application/vertical-experience/experience.use-cases.js`);
const { P78_CONFIGURATION_REPOSITORY_PORT, CONFIGURATION_REPOSITORY_PORT } = await import(
  `${base}/domain/configuration-entitlement/configuration-repository.port.js`
);
const { EXPERIENCE_REPOSITORY_PORT } = await import(`${base}/domain/vertical-experience/experience-repository.port.js`);
const cfgRepo = app.get(P78_CONFIGURATION_REPOSITORY_PORT ?? CONFIGURATION_REPOSITORY_PORT);
const expRepo = app.get(EXPERIENCE_REPOSITORY_PORT);
const uc = (m, n) => app.get(m[n]);
const actorId = LAB_ACTOR;

const localeSchema = {
  type: 'object',
  required: ['default_locale'],
  properties: {
    default_locale: { type: 'string', minLength: 2, maxLength: 16 },
    supported_locales: { type: 'array', items: { type: 'string' } },
  },
  additionalProperties: false,
};
const configs = { 'tenant.locale': { default_locale: 'fr', supported_locales: ['fr', 'en'] } };

try {
  let bundle = await cfgRepo.getBundleByCode('okapi_retail_default');
  if (bundle?.bundleStatus !== 'PUBLISHED') {
    const schema = await uc(cfg, 'CreateConfigurationSchemaUseCase').execute({
      actorId, code: 'OKAPI_RETAIL_TENANT_CONFIG', name: 'Okapi Retail tenant configuration', verticalId: VERTICAL_ID,
      jsonSchema: {
        type: 'object', required: ['configs'],
        properties: { configs: { type: 'object', required: ['tenant.locale'], properties: { 'tenant.locale': localeSchema }, additionalProperties: false } },
      },
    });
    const template = await uc(cfg, 'CreateConfigurationTemplateUseCase').execute({
      actorId, code: 'OKAPI_RETAIL_TENANT_DEFAULTS', name: 'Okapi Retail tenant defaults', verticalId: VERTICAL_ID,
      schemaId: schema.id, draftPayload: { configs },
    });
    const t = template.template ?? template;
    await uc(cfg, 'PublishConfigurationTemplateUseCase').execute({ actorId, templateId: t.id, versionNumber: 1, expectedVersion: t.version });
    const created = await uc(cfg, 'CreateConfigurationBundleUseCase').execute({
      actorId, code: 'OKAPI_RETAIL_DEFAULT', name: 'Okapi Retail default bundle', verticalId: VERTICAL_ID,
      templateRefs: [{ templateId: t.id, versionNumber: 1 }], payload: { configs },
    });
    bundle = created.bundle ?? created;
    await uc(cfg, 'PublishConfigurationBundleUseCase').execute({ actorId, bundleId: bundle.id, versionNumber: 1, expectedVersion: bundle.version });
  }
  console.log(`• configuration bundle ${bundle.id} published`);

  let application = await expRepo.getApplicationByCode('okapi_retail_web');
  if (application?.applicationStatus !== 'PUBLISHED') {
    const created = await uc(exp, 'CreateExperienceApplicationUseCase').execute({
      actorId, code: 'OKAPI_RETAIL_WEB', name: 'Okapi Retail Web', verticalId: VERTICAL_ID, applicationKind: 'WEB',
      deploymentProfileCode: 'SHARED_SAAS', configurationBundleCode: 'OKAPI_RETAIL_DEFAULT',
      draftManifest: { oidcClient: { clientKind: 'PUBLIC', scopes: ['openid', 'profile', 'email'], audience: 'platform-api' } },
    });
    application = created.application ?? created;
    await uc(exp, 'PublishExperienceApplicationUseCase').execute({ actorId, applicationId: application.id, versionNumber: 1, expectedVersion: application.version });
  }
  if (application.metadata?.oidcAudience !== 'platform-api') {
    // Audience the Business Backend requires in access tokens (KEYCLOAK_AUDIENCE).
    application = await uc(exp, 'UpdateExperienceApplicationUseCase').execute({
      actorId, applicationId: application.id, metadata: { oidcAudience: 'platform-api' },
    });
  }
  console.log(`• application ${application.id} published`);
} catch (e) {
  console.error(e.message, JSON.stringify(e.details ?? []));
  process.exitCode = 1;
} finally {
  await app.close();
}
