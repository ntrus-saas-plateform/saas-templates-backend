import { SERVICE_ACTORS } from '../domain/service-actors.js';
import { ActivateAfterProvisioningUseCase } from '../application/subscription/activate-after-provisioning.use-case.js';
import type { Provider } from '@nestjs/common';
import { APP_CONFIG } from '../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../shared/configuration/environment.schema.js';
import { ADMINISTRATOR_REPOSITORY_PORT } from '../domain/ports/administrator-repository.port.js';
import { EDGE_TRANSACTION_RUNNER_PORT } from '../domain/ports/transaction-runner.port.js';
import {
  VERTICAL_REPOSITORY_PORT,
  type VerticalRepositoryPort,
} from '../domain/ports/vertical-repository.port.js';
import { MEMBERSHIP_REPOSITORY_PORT } from '../domain/ports/membership-repository.port.js';
import { INVITATION_REPOSITORY_PORT } from '../domain/ports/invitation-repository.port.js';
import { ROLE_REPOSITORY_PORT } from '../domain/ports/role-repository.port.js';
import { ADMINISTRATOR_GROUP_REPOSITORY_PORT } from '../domain/ports/administrator-group-repository.port.js';
import { IAM_ADVANCED_REPOSITORY_PORT } from '../domain/ports/iam-advanced-repository.port.js';
import { EDGE_IDENTITY_ADMIN_PORT } from '../domain/ports/edge-identity-admin.port.js';
import { SECRET_PROVIDER_PORT } from '../../../core/domain/ports/secret-provider.port.js';
import { WORKSPACE_SESSION_REPOSITORY_PORT } from '../domain/ports/workspace-session-repository.port.js';
import { DELEGATION_REPOSITORY_PORT } from '../domain/ports/delegation-repository.port.js';
import { EMERGENCY_ACCESS_REPOSITORY_PORT } from '../domain/ports/emergency-access-repository.port.js';
import { CONFIGURATION_REPOSITORY_PORT } from '../domain/ports/configuration-repository.port.js';
import { AUDIT_EVENT_REPOSITORY_PORT } from '../domain/ports/audit-event-repository.port.js';
import {
  AcceptInvitationUseCase,
  DeactivateAdministratorUseCase,
  ExportAdministratorDirectoryUseCase,
  GetAdministratorByIdUseCase,
  GetAdministratorMeUseCase,
  InviteAdministratorUseCase,
  ListAdministratorsUseCase,
  ListAdministratorInvitationsUseCase,
  ResendAdministratorInvitationUseCase,
  RevokeAdministratorInvitationUseCase,
  ReinstateAdministratorUseCase,
  SuspendAdministratorUseCase,
  UpdateAdministratorProfileUseCase,
} from '../application/administrator/administrator.use-cases.js';
import { IamGovernanceUseCases } from '../application/iam-governance/iam-governance.use-cases.js';
import {
  ActivateVerticalUseCase,
  ArchiveVerticalUseCase,
  CheckVerticalReadinessUseCase,
  CreateVerticalUseCase,
  DeactivateVerticalUseCase,
  DeprecateVerticalUseCase,
  GetVerticalHistoryUseCase,
  GetVerticalLifecycleEventsUseCase,
  GetVerticalUseCase,
  ListVerticalsUseCase,
  ReinstateVerticalUseCase,
  RetireVerticalUseCase,
  SuspendVerticalUseCase,
  UpdateVerticalUseCase,
} from '../application/vertical/vertical.use-cases.js';
import {
  CreateVerticalCatalogUseCase,
  GetVerticalCatalogUseCase,
  ListVerticalCatalogsUseCase,
  TransitionVerticalLifecycleUseCase,
  UpdateVerticalCatalogUseCase,
} from '../application/vertical/vertical-catalog.use-cases.js';
import {
  CreateVerticalVersionUseCase,
  GetVerticalVersionUseCase,
  ListVerticalVersionsUseCase,
  PublishVerticalVersionUseCase,
  TransitionVerticalVersionUseCase,
  UpdateVerticalVersionDraftUseCase,
} from '../application/vertical/vertical-version.use-cases.js';
import {
  ListCompatibilitiesByVerticalUseCase,
  UpsertCompatibilityUseCase,
} from '../application/vertical/compatibility.use-cases.js';
import {
  CreateOperatingModelUseCase,
  CreateProfileUseCase,
  CreateSegmentUseCase,
  GetOperatingModelUseCase,
  GetProfileUseCase,
  GetSegmentUseCase,
  ListOperatingModelsUseCase,
  ListProfilesUseCase,
  ListSegmentsByVerticalUseCase,
  UpdateProfileUseCase,
  UpdateSegmentUseCase,
} from '../application/market/market.use-cases.js';
import {
  ListProfilesWithArchitectureUseCase,
  UpdateProfileArchitectureUseCase,
  UpsertProfileArchitectureByCodeUseCase,
} from '../application/market/profile-architecture.use-cases.js';
import {
  GetPublicBusinessProfileBySlugUseCase,
  ListPublicBusinessProfileCategoriesUseCase,
  ListPublicIndustrySectorsUseCase,
  ListPublicIndustryVerticalsUseCase,
  ListPublicBusinessProfilesUseCase,
  ListPublicRelatedBusinessProfilesUseCase,
} from '../application/market/public-business-profiles.use-cases.js';
import {
  AddCapabilityDependencyUseCase,
  CreateCapabilityUseCase,
  GetCapabilityUseCase,
  ListCapabilitiesUseCase,
  ListVerticalCapabilityMappingsUseCase,
  UpsertVerticalCapabilityMappingUseCase,
} from '../application/capability/capability.use-cases.js';
import {
  CreateBackendUseCase,
  CreateVerticalBackendBindingUseCase,
  GetBackendUseCase,
  ListBackendsUseCase,
  ListVerticalBackendBindingsUseCase,
} from '../application/backend/backend.use-cases.js';
import {
  CreateContractUseCase,
  GetContractUseCase,
  ListContractsUseCase,
} from '../application/contract/contract.use-cases.js';
import {
  EvaluateVerticalReadinessUseCase,
  ListReadinessEvaluationsUseCase,
} from '../application/readiness/readiness.use-cases.js';
import { PublishVerticalUseCase } from '../application/publication/publication.use-cases.js';
import {
  ApproveMarketingCampaignUseCase,
  CreateMarketingAudienceUseCase,
  CreateMarketingBudgetUseCase,
  CreateMarketingCampaignUseCase,
  CreateMarketingFormUseCase,
  CreateMarketingStrategyUseCase,
  GetMarketingCampaignUseCase,
  GetMarketingLeadUseCase,
  ListMarketingAudiencesUseCase,
  ListMarketingBudgetsUseCase,
  ListMarketingCampaignsUseCase,
  ListMarketingFormsUseCase,
  ListMarketingLeadsUseCase,
  ListMarketingStrategiesUseCase,
  PublishMarketingCampaignUseCase,
  PublishMarketingFormUseCase,
  ScoreMarketingLeadUseCase,
  SubmitMarketingFormPublicUseCase,
  TransitionMarketingCampaignUseCase,
  WithdrawMarketingLeadConsentUseCase,
} from '../application/marketing/marketing.use-cases.js';
import {
  ActivateMarketingJourneyUseCase,
  ApproveMarketingContentUseCase,
  CalculateMarketingAttributionUseCase,
  CreateMarketingContentUseCase,
  CreateMarketingJourneyUseCase,
  CreateMarketingLandingPageUseCase,
  CreateMarketingMessageTemplateUseCase,
  CreateMarketingPerformanceSnapshotUseCase,
  CreateMarketingSuppressionUseCase,
  IngestMarketingDeliveryReceiptUseCase,
  ListMarketingAttributionModelsUseCase,
  ListMarketingChannelsUseCase,
  ListMarketingContentsUseCase,
  ListMarketingJourneysUseCase,
  ListMarketingLandingPagesUseCase,
  ListMarketingMessageTemplatesUseCase,
  ListMarketingPerformanceSnapshotsUseCase,
  ListMarketingSuppressionsUseCase,
  ListMarketingDeliveriesUseCase,
  PublishMarketingContentUseCase,
  PublishMarketingLandingPageUseCase,
  RequestMarketingDeliveryUseCase,
  ResumeWaitingMarketingJourneysUseCase,
  StartMarketingJourneyExecutionUseCase,
  AssignMarketingLeadUseCase,
  MergeMarketingLeadsUseCase,
  SummarizeMarketingAnalyticsUseCase,
  UpdateMarketingContentStudioUseCase,
  UpdateMarketingLandingStudioUseCase,
  UpsertMarketingChannelUseCase,
} from '../application/marketing/marketing-orchestration.use-cases.js';
import { MARKETING_REPOSITORY_PORT } from '../domain/ports/marketing-repository.port.js';
import {
  CreateSiteLeadUseCase,
  DeleteSiteMediaUseCase,
  DeleteSiteNavItemUseCase,
  GetPublicSiteBundleUseCase,
  GetPublicSiteEntityUseCase,
  GetSitePageUseCase,
  GetSitePricingCopyUseCase,
  GetSiteVerticalUseCase,
  GetSiteResourceUseCase,
  GetSiteSettingsUseCase,
  ListSiteCapabilitiesUseCase,
  ListSiteIndustriesUseCase,
  ListSiteLeadsUseCase,
  ListSiteMediaUseCase,
  ListSiteNavUseCase,
  ListSitePagesUseCase,
  ListSitePlanPresentationsUseCase,
  ListSiteVerticalsUseCase,
  ListSiteResourceCategoriesUseCase,
  ListSiteResourcesUseCase,
  ListSiteSegmentsUseCase,
  ListSiteSolutionsUseCase,
  PublishSiteEntityUseCase,
  TransitionSiteEntityUseCase,
  UpdateSiteLeadStatusUseCase,
  UpsertSiteCapabilityUseCase,
  UpsertSiteIndustryUseCase,
  UpsertSiteMediaUseCase,
  UpsertSiteNavItemUseCase,
  UpsertSitePageUseCase,
  UpsertSitePlanPresentationUseCase,
  UpsertSitePricingCopyUseCase,
  UpsertSiteVerticalUseCase,
  UpsertSiteResourceCategoryUseCase,
  UpsertSiteResourceUseCase,
  UpsertSiteSegmentUseCase,
  UpsertSiteSettingsUseCase,
  UpsertSiteSolutionUseCase,
} from '../application/site/site.use-cases.js';
import { SITE_REPOSITORY_PORT } from '../domain/ports/site-repository.port.js';
import {
  CreateSiteNewsletterCampaignUseCase,
  DeleteSitePartnerUseCase,
  GetSitePartnerUseCase,
  ListSiteNewsletterCampaignsUseCase,
  ListSiteNewsletterSubscribersUseCase,
  ListSitePartnersUseCase,
  SendSiteNewsletterCampaignUseCase,
  StreamSitePublicAssetUseCase,
  SubscribeSiteNewsletterUseCase,
  UnsubscribeSiteNewsletterUseCase,
  UpdateSiteNewsletterSubscriberStatusUseCase,
  UploadSiteMediaUseCase,
  UploadSitePartnerLogoUseCase,
  UpsertSitePartnerUseCase,
} from '../application/site/site-newsletter-partners.use-cases.js';
import { SITE_ASSET_STORAGE_PORT } from './site/site-asset-storage.js';
import { EMAIL_SENDER_PORT } from '../../../core/domain/ports/email-sender.port.js';
import { EdgeKeycloakAdminAdapter } from './edge-keycloak-admin.adapter.js';

import { SALES_REPOSITORY_PORT } from '../domain/ports/sales-repository.port.js';
import { SALES_COMMERCE_REPOSITORY_PORT } from '../domain/ports/sales-commerce-repository.port.js';
import { SUBSCRIPTION_REPOSITORY_PORT } from '../domain/ports/subscription-repository.port.js';
import { SUBSCRIPTION_TENANT_ASSOCIATION_PORT } from '../domain/ports/subscription-tenant-association.port.js';
import { SUBSCRIPTION_BILLING_COORDINATION_PORT } from '../domain/subscription/billing-coordination.port.js';
import { SUBSCRIPTION_PROVISIONING_COORDINATION_PORT } from '../domain/subscription/provisioning-coordination.port.js';
import {
  BindSubscriptionTenantAssociationUseCase,
  CloseSubscriptionTenantAssociationUseCase,
  GetActiveSubscriptionTenantAssociationUseCase,
  ListSubscriptionTenantAssociationsUseCase,
} from '../application/subscription/subscription-tenant-association.use-cases.js';
import { UnavailableSubscriptionBillingAdapter } from './subscription/unavailable-billing.adapter.js';
import { UnavailableSubscriptionProvisioningAdapter } from './subscription/unavailable-provisioning.adapter.js';
import { PROVISIONING_REPOSITORY_PORT } from '../domain/provisioning/provisioning-repository.port.js';
import { REGISTRY_REPOSITORY_PORT } from '../domain/registry/registry-repository.port.js';
import { PLACEMENT_REPOSITORY_PORT } from '../domain/placement/placement-repository.port.js';
import { PLACEMENT_AUTHORIZATION_VIEW_PORT } from '../domain/placement/placement-authorization-view.port.js';
import {
  CreateControlContractUseCase,
  CreateTechnicalVersionUseCase,
  EvaluateCompatibilityUseCase,
  ListRegistryResourcesUseCase,
  RegisterEnvironmentUseCase,
  RegisterPlatformUseCase,
  RegisterVerticalUseCase,
  TransitionControlContractUseCase,
  TransitionDeploymentProfileUseCase,
  TransitionEnvironmentUseCase,
  TransitionPlatformUseCase,
  TransitionVerticalRegistryUseCase,
  TransitionTechnicalVersionUseCase,
  UpdateControlContractDraftUseCase,
  UpdateDeploymentProfileUseCase,
  UpdateEnvironmentUseCase,
  UpdatePlatformUseCase,
  UpdateVerticalRegistryUseCase,
  UpdateTechnicalVersionDraftUseCase,
} from '../application/registry/registry.use-cases.js';
import {
  CancelPlacementUseCase,
  ConfirmPlacementUseCase,
  CreatePlacementPolicyUseCase,
  CreatePlacementRequestUseCase,
  EvaluatePlacementUseCase,
  ExpireReservationUseCase,
  ListPlacementResourcesUseCase,
  PatchCapacityInventoryUseCase,
  PatchPlacementPolicyUseCase,
  ReEvaluatePlacementUseCase,
  ReleaseReservationUseCase,
  SupersedeDecisionUseCase,
  UpsertCapacityInventoryUseCase,
} from '../application/placement/placement.use-cases.js';
import { WORKFLOW_REPOSITORY_PORT } from '../domain/workflow/workflow-repository.port.js';
import { WORKFLOW_AUTHORIZATION_PORT } from '../domain/workflow/workflow-authorization.port.js';
import { WORKFLOW_PLACEMENT_PORT } from '../domain/workflow/workflow-placement.port.js';
import { WORKFLOW_HANDLER_REGISTRY } from '../domain/workflow/workflow-handler.port.js';
import {
  ACTIVATION_LIVE_EXECUTOR,
  CONFIGURATION_LIVE_EXECUTOR,
  EXPERIENCE_LIVE_EXECUTOR,
  INFRASTRUCTURE_LIVE_EXECUTOR,
  KEYCLOAK_LIVE_EXECUTOR,
  LIFECYCLE_LIVE_EXECUTOR,
  ONBOARDING_LIVE_EXECUTOR,
  VERTICAL_CONTROL_LIVE_EXECUTOR,
  RECONCILIATION_LIVE_EXECUTOR,
  AGENT_LIVE_EXECUTOR,
  CERTIFICATION_LIVE_EXECUTOR,
  WorkflowHandlerRegistry,
} from './workflow/workflow-handler.registry.js';
import { VERTICAL_CONTROL_REPOSITORY_PORT } from '../domain/vertical-control/vertical-control-repository.port.js';
import { VERTICAL_CONTROL_CLIENT_PORT } from '../domain/vertical-control/vertical-control-client.port.js';
import { CREDENTIAL_PROVIDER_PORT } from '../domain/vertical-control/credential-provider.port.js';
import { SIGNATURE_VERIFIER_PORT } from '../domain/vertical-control/signature-verifier.port.js';
import {
  DiscoverVerticalControlCapabilitiesUseCase,
  DiscoverVerticalControlContractUseCase,
  HandshakeVerticalControlEndpointUseCase,
  HealthCheckVerticalControlEndpointUseCase,
  ListVerticalControlResourcesUseCase,
  PatchVerticalControlEndpointUseCase,
  QuarantineVerticalControlEndpointUseCase,
  ReceiveVerticalControlCallbackUseCase,
  ReconcileVerticalControlExchangeUseCase,
  RegisterVerticalControlEndpointUseCase,
  ValidateVerticalControlEndpointUseCase,
} from '../application/vertical-control/vertical-control.use-cases.js';
import { EnvCredentialProvider } from './vertical-control/credential-provider.adapter.js';
import { SignatureService } from './vertical-control/signature.service.js';
import { HttpVerticalControlClient } from './vertical-control/http-vertical-control.client.js';
import { VaultKvClient } from './vault/vault-kv.client.js';
import { TENANT_PROVISIONING_RUN_REPOSITORY_PORT } from '../domain/tenant-provisioning/tenant-provisioning-run.js';
import { PgTenantProvisioningRunRepository } from './tenant-provisioning/pg-tenant-provisioning-run.repository.js';
import { ControlV1ConfigurationRemoteAdapter } from './configuration-entitlement/control-v1-configuration-remote.adapter.js';
import { PgTenantProvisioningLookups } from './tenant-provisioning/tenant-provisioning.lookups.js';
import { TenantDomainService } from '../application/tenant-domain/tenant-domain.service.js';
import { TenantProvisioningWorkerBootstrap } from './tenant-provisioning/tenant-provisioning-worker.bootstrap.js';
import { buildStageExecutors } from '../application/tenant-provisioning/tenant-provisioning.stages.js';
import { createVerticalControlProvisionLauncher } from '../application/tenant-provisioning/vertical-control-provision.launcher.js';
import {
  AdvanceTenantProvisioningRunsUseCase,
  CancelTenantProvisioningRunUseCase,
  GetTenantProvisioningRunUseCase,
  ListTenantProvisioningRunsUseCase,
  RetryTenantProvisioningRunUseCase,
  StartTenantProvisioningRunUseCase,
} from '../application/tenant-provisioning/tenant-provisioning.use-cases.js';

export const TENANT_PROVISIONING_STAGE_EXECUTORS = Symbol('TENANT_PROVISIONING_STAGE_EXECUTORS');
import { LOCAL_MANAGED_PROVIDER_CODE } from '../domain/infrastructure-provisioning/infrastructure.types.js';
import {
  InProcessP5AuthorizationStatusAdapter,
  PgIssuedAuthorizationRepository,
  VaultEd25519AuthorizationSigner,
} from './subscription/p5-authorization-issuer.adapters.js';
import {
  ISSUED_AUTHORIZATION_REPOSITORY_PORT,
  PROVISIONING_AUTHORIZATION_SIGNER_PORT,
} from '../domain/subscription/provisioning-authorization-issuer.js';
import { IssueProvisioningAuthorizationUseCase } from '../application/subscription/issue-provisioning-authorization.use-case.js';
import { VaultCredentialProvider, VaultP7SecretsProvider } from './vault/vault-p7-secrets.provider.js';

/** One Vault client per process when SECRET_PROVIDER=vault (P7 secrets + PCI credentials). */
let p7VaultSingleton: VaultKvClient | null = null;
function p7VaultClient(config: EnvironmentConfig): VaultKvClient | null {
  const wantsVault =
    config.EDGE_P7_SECRET_PROVIDER === 'vault' ||
    (config.EDGE_P7_SECRET_PROVIDER === undefined && config.SECRET_PROVIDER === 'vault');
  if (!wantsVault) return null;
  if (!config.VAULT_ADDR || (!config.VAULT_TOKEN && !(config.VAULT_ROLE_ID && config.VAULT_SECRET_ID))) {
    throw new Error('EDGE_P7_SECRET_PROVIDER=vault requires VAULT_ADDR and VAULT_TOKEN or VAULT_ROLE_ID/VAULT_SECRET_ID');
  }
  p7VaultSingleton ??= new VaultKvClient({
    addr: config.VAULT_ADDR,
    token: config.VAULT_TOKEN,
    roleId: config.VAULT_ROLE_ID,
    secretId: config.VAULT_SECRET_ID,
    mount: config.VAULT_KV_MOUNT,
    namespace: config.VAULT_NAMESPACE,
    timeoutMs: config.VAULT_TIMEOUT_MS,
  });
  return p7VaultSingleton;
}
/** In-memory/env secret stores lose state on restart — never acceptable in production. */
function assertNonProductionInMemorySecrets(config: EnvironmentConfig, what: string): void {
  if (config.NODE_ENV === 'production') {
    throw new Error(`${what} require SECRET_PROVIDER=vault in production (no in-memory secret store).`);
  }
}
import { PgProvisioningOverviewRepository } from './provisioning/pg-provisioning-overview.repository.js';
import {
  PROVISIONING_OVERVIEW_REPOSITORY_PORT,
  type ProvisioningOverviewRepositoryPort,
} from '../domain/provisioning/provisioning-overview.js';
import { GetProvisioningOverviewUseCase } from '../application/provisioning/provisioning-overview.use-case.js';
import {
  CONTROL_V1_BB_CLIENT_PORT,
  ControlV1BusinessBackendClient,
} from './vertical-control/control-v1-business-backend.client.js';
import {
  RUNTIME_STATUS_USE_CASE,
  RuntimeStatusUseCase,
} from '../application/platform/runtime-status.use-case.js';
import { createLiveVerticalControlExecutor } from './vertical-control/live-vertical-control.executor.js';
import { INFRASTRUCTURE_REPOSITORY_PORT } from '../domain/infrastructure-provisioning/infrastructure-repository.port.js';
import { SECRETS_PROVIDER_PORT } from '../domain/infrastructure-provisioning/secrets-provider.port.js';
import { DATABASE_ENGINE_ADAPTER_REGISTRY_PORT } from '../domain/infrastructure-provisioning/database-engine.port.js';
import { INFRASTRUCTURE_PROVIDER_REGISTRY_PORT } from '../domain/infrastructure-provisioning/database-provider.port.js';
import {
  ConfigureDatabaseBackupUseCase,
  ConfigureDatabaseSecurityUseCase,
  CreateDatabaseCredentialsUseCase,
  CreateResourcePlanUseCase,
  DeprovisionResourceUseCase,
  ListInfrastructureResourcesUseCase,
  ProvisionComputeUseCase,
  ProvisionDatabaseUseCase,
  ProvisionNetworkUseCase,
  ProvisionStorageUseCase,
  ReconcileResourceUseCase,
  RotateDatabaseCredentialsUseCase,
  ValidateResourcePlanUseCase,
  VerifyBackupPolicyUseCase,
  VerifyDatabaseConnectivityUseCase,
  VerifyDatabaseIsolationUseCase,
  VerifyResourcesUseCase,
} from '../application/infrastructure-provisioning/infrastructure.use-cases.js';
import { EncryptedSecretsProvider } from './infrastructure-provisioning/secrets-provider.adapter.js';
// --- P7.7 Keycloak topology provisioning ------------------------------------
import { KEYCLOAK_REPOSITORY_PORT } from '../domain/keycloak-topology/keycloak-repository.port.js';
import { KEYCLOAK_PROVIDER_PORT } from '../domain/keycloak-topology/keycloak-provider.port.js';
import {
  CreateKeycloakTopologyUseCase,
  DiscoverKeycloakCapabilitiesUseCase,
  LaunchTopologyWorkflowUseCase,
  ListKeycloakUseCase,
  ProvisionKeycloakRealmUseCase,
  RegisterKeycloakServerUseCase,
  RequestKeycloakProvisioningUseCase,
  TransitionKeycloakTopologyStatusUseCase,
} from '../application/keycloak-topology/keycloak.use-cases.js';
import { HttpKeycloakAdminAdapter } from './keycloak/keycloak-admin.adapter.js';
import { createLiveKeycloakExecutor } from './keycloak/live-keycloak.executor.js';
import { RepositoryWorkflowLeaseValidator } from '../domain/workflow/workflow-lease.port.js';
// --- P7.8 Configuration & entitlement deployment ----------------------------
import { CONFIGURATION_REPOSITORY_PORT as P78_CONFIGURATION_REPOSITORY_PORT } from '../domain/configuration-entitlement/configuration-repository.port.js';
import {
  AssignTenantConfigurationUseCase,
  CreateConfigurationBundleUseCase,
  CreateConfigurationSchemaUseCase,
  CreateConfigurationTemplateUseCase,
  ListConfigurationUseCase,
  PublishConfigurationBundleUseCase,
  PublishConfigurationTemplateUseCase,
  RequestConfigurationDeploymentUseCase,
  RequestConfigurationReconcileUseCase,
  RequestConfigurationRollbackUseCase,
} from '../application/configuration-entitlement/configuration.use-cases.js';
import { createLiveConfigurationExecutor } from './configuration-entitlement/live-configuration.executor.js';
// --- P7.9 Vertical experience provisioning -----------------------------------
import { EXPERIENCE_REPOSITORY_PORT } from '../domain/vertical-experience/experience-repository.port.js';
import {
  AssignTenantExperienceUseCase,
  BindExperienceDomainUseCase,
  CreateExperienceApplicationUseCase,
  CreateExperienceProfileUseCase,
  ListExperienceUseCase,
  PublishExperienceApplicationUseCase,
  PublishExperienceProfileUseCase,
  RequestExperienceDeactivateUseCase,
  RequestExperienceProvisionUseCase,
  UpdateExperienceApplicationUseCase,
} from '../application/vertical-experience/experience.use-cases.js';
import { createLiveExperienceExecutor } from './vertical-experience/live-experience.executor.js';
// --- P7.10 Technical readiness & activation ---------------------------------
import { ACTIVATION_REPOSITORY_PORT } from '../domain/readiness-activation/activation-repository.port.js';
import {
  CreateActivationRecordUseCase,
  CreateReadinessEvaluationUseCase,
  ListActivationUseCase,
  RequestReadinessEvaluateUseCase,
  RequestTechnicalActivationUseCase,
} from '../application/readiness-activation/activation.use-cases.js';
import { createLiveActivationExecutor } from './readiness-activation/live-activation.executor.js';
// --- P7.11 Tenant technical lifecycle ---------------------------------------
import { LIFECYCLE_REPOSITORY_PORT } from '../domain/tenant-lifecycle/lifecycle-repository.port.js';
import {
  CreateLifecycleRecordUseCase,
  ListLifecycleUseCase,
  RequestLifecycleDeprovisionUseCase,
  RequestLifecycleResumeUseCase,
  RequestLifecycleSuspendUseCase,
} from '../application/tenant-lifecycle/lifecycle.use-cases.js';
import { createLiveLifecycleExecutor } from './tenant-lifecycle/live-lifecycle.executor.js';
// --- P7.12 Onboarding operations --------------------------------------------
import { ONBOARDING_REPOSITORY_PORT } from '../domain/onboarding/onboarding-repository.port.js';
import {
  CreateOnboardingJourneyUseCase,
  CreateOnboardingTemplateUseCase,
  DecideOnboardingTaskUseCase,
  ListOnboardingUseCase,
  PublishOnboardingTemplateUseCase,
  RequestOnboardingAdvanceUseCase,
  RequestOnboardingCloseUseCase,
  RequestOnboardingStartUseCase,
} from '../application/onboarding/onboarding.use-cases.js';
import { createLiveOnboardingExecutor } from './onboarding/live-onboarding.executor.js';
// --- P7.13 Reconciliation & operational governance ---------------------------
import { RECONCILIATION_REPOSITORY_PORT } from '../domain/reconciliation/reconciliation-repository.port.js';
import {
  ApproveReconciliationRemediationUseCase,
  CreateReconciliationPolicyUseCase,
  CreateReconciliationRunUseCase,
  CreateReconciliationWaiverUseCase,
  ListReconciliationUseCase,
  QuarantineReconciliationFindingUseCase,
  RequestReconciliationObserveUseCase,
  RequestReconciliationRemediateUseCase,
} from '../application/reconciliation/reconciliation.use-cases.js';
import { createLiveReconciliationExecutor } from './reconciliation/live-reconciliation.executor.js';
// --- P7.14 Connectivity Agent & Edge Agent Registry ---------------------------
import { CONNECTIVITY_AGENT_REPOSITORY_PORT } from '../domain/connectivity-agent/connectivity-agent-repository.port.js';
import {
  CreateConnectivityAgentUseCase,
  ListConnectivityAgentsUseCase,
  RequestConnectivityAgentCommandUseCase,
  RequestConnectivityAgentRegisterUseCase,
  RequestConnectivityAgentRevokeUseCase,
} from '../application/connectivity-agent/connectivity-agent.use-cases.js';
import { createLiveConnectivityAgentExecutor } from './connectivity-agent/live-connectivity-agent.executor.js';
// --- P7.15 Production certification & evidence pack ---------------------------
import { CERTIFICATION_REPOSITORY_PORT } from '../domain/production-certification/certification-repository.port.js';
import {
  AttachCertificationEvidenceUseCase,
  CreateCertificationPackageUseCase,
  ListCertificationUseCase,
  RequestCertificationAssembleUseCase,
  RequestCertificationCertifyUseCase,
  RequestCertificationRevokeUseCase,
} from '../application/production-certification/certification.use-cases.js';
import { createLiveCertificationExecutor } from './production-certification/live-certification.executor.js';
// --- P8 Advanced tenant management & governance --------------------------------
import { TENANT_MANAGEMENT_REPOSITORY_PORT } from '../domain/tenant-management/tenant-management-repository.port.js';
import { TENANT_TECHNICAL_LIFECYCLE_BRIDGE_PORT } from '../domain/tenant-management/tenant-technical-lifecycle-bridge.port.js';
import { P7TenantTechnicalLifecycleBridge } from './tenant-management/p7-tenant-technical-lifecycle.bridge.js';
import { SERVICE_CATALOG_REPOSITORY_PORT } from '../domain/platform-operations/service-catalog-repository.port.js';
import { SERVICE_OPERATIONS_REPOSITORY_PORT } from '../domain/platform-operations/operations-repository.port.js';
import {
  AddServiceDependencyUseCase,
  GetPlatformServiceUseCase,
  ListPlatformServicesUseCase,
  RegisterPlatformServiceUseCase,
  RemoveServiceDependencyUseCase,
  UpdatePlatformServiceUseCase,
} from '../application/platform-operations/service-catalog.use-cases.js';
import { ACQUISITION_REPOSITORY_PORT } from '../domain/acquisition/acquisition-repository.port.js';
import { ACQUISITION_DOCUMENT_STORAGE_PORT } from '../domain/acquisition/document-storage.port.js';
import { ACQUISITION_NOTIFICATION_PORT } from '../domain/acquisition/acquisition-notification.port.js';
import { TENANT_RUNTIME_STATUS_PORT } from '../domain/acquisition/tenant-runtime-status.port.js';
import { AcquisitionNotificationAdapter } from './acquisition/acquisition-notification.adapter.js';
import { AcquisitionPublicRateLimiter } from './acquisition/acquisition-rate-limiter.js';
import { ResolvingTenantRuntimeStatusAdapter } from './acquisition/resolving-tenant-runtime-status.adapter.js';
import {
  AcceptQuoteUseCase,
  AdvanceJourneyUseCase,
  AttachPaymentReferenceUseCase,
  AttachQuoteReferenceUseCase,
  CaptureAcquisitionLeadUseCase,
  IssueAcquisitionChallengeUseCase,
  CompleteSubscriptionHandoffUseCase,
  CreateApplicationDraftUseCase,
  CreateCheckoutSessionUseCase,
  CreateDocumentRequirementUseCase,
  CreateFormSchemaUseCase,
  CreateFormVersionUseCase,
  InstantiateVerticalAcquisitionFormUseCase,
  CreatePlanPresentationUseCase,
  PublishPlanPresentationUseCase,
  CreateVerticalContentVersionUseCase,
  CreateVerticalPresentationUseCase,
  CreateProspectUseCase,
  CreateQuoteRequestUseCase,
  CreateSegmentPresentationUseCase,
  DecideQualificationUseCase,
  GetAcquisitionOverviewUseCase,
  GetConversionFunnelUseCase,
  GetCustomerPortalSnapshotUseCase,
  GetJourneyByApplicationUseCase,
  GetOrCreateJourneyInstanceUseCase,
  GetPublicFormBySlugUseCase,
  GetPublicVerticalPageUseCase,
  GetPublishedFormForVerticalUseCase,
  ListApplicationsUseCase,
  ListDocumentReferencesUseCase,
  ListFormPublicationsUseCase,
  ListFormSchemasUseCase,
  ListLeadsUseCase,
  UpdateFormPublicationUseCase,
  ListPlanPresentationsUseCase,
  ListVerticalPresentationsUseCase,
  ListProspectsUseCase,
  ListPublicVerticalDiscoveryUseCase,
  ListQuoteRequestsUseCase,
  ListSegmentPresentationsUseCase,
  MarkCommunicationStatusUseCase,
  PromoteLeadUseCase,
  GetCheckoutSessionUseCase,
  GetPublicCheckoutSessionUseCase,
  InitiateAcquisitionPaymentUseCase,
  ListCheckoutSessionsUseCase,
  ListSubscriptionHandoffsUseCase,
  PublishFormVersionUseCase,
  PublishVerticalContentUseCase,
  QueueAcquisitionCommunicationUseCase,
  RecordAnalyticsEventUseCase,
  RecordPaymentResultUseCase,
  RegisterDocumentUploadUseCase,
  RequestMissingInformationUseCase,
  RequestSubscriptionHandoffUseCase,
  RevalidatePlanBeforeCheckoutUseCase,
  ReviewDocumentUseCase,
  SaveApplicationAnswersUseCase,
  StartQualificationUseCase,
  SubmitApplicationUseCase,
  TransitionApplicationReviewUseCase,
  TransitionProspectUseCase,
} from '../application/acquisition/acquisition.use-cases.js';
import {
  GetPlanContentUseCase,
  SavePlanContentUseCase,
} from '../application/acquisition/plan-content.use-cases.js';
import {
  ListPublicSegmentPresentationsUseCase,
  PublicCreateCheckoutUseCase,
  PublicSubmitApplicationUseCase,
} from '../application/acquisition/public-acquire.use-cases.js';
import {
  GetPublicEcosystemBundleUseCase,
  GetPublicGetStartedCatalogUseCase,
} from '../application/acquisition/public-ecosystem.use-cases.js';
import {
  REVENUE_OPERATIONS_REPOSITORY_PORT,
  REVENUE_PROJECTION_INPUT_PORT,
} from '../domain/revenue-operations/revenue-repository.port.js';
import { LiveRevenueProjectionAdapter } from './revenue-operations/live-revenue-projection.adapter.js';
import { P5P6AssuranceAdapter } from './revenue-operations/p5-p6-assurance.adapter.js';
import { StubRevenueProjectionAdapter } from './revenue-operations/stub-revenue-projection.adapter.js';
import {
  AcknowledgeBusinessAlertUseCase,
  AppendBusinessAuditUseCase,
  ApproveCommissionUseCase,
  CalculateCommissionUseCase,
  ComputeCashRevenueUseCase,
  ComputeChurnRatesUseCase,
  ComputeMrrMovementUseCase,
  CreateBusinessAlertPolicyUseCase,
  CreateBusinessDecisionUseCase,
  CreateCommissionPlanUseCase,
  BuildNamedForecastScenariosUseCase,
  CreateForecastScenarioUseCase,
  CreateLeakageCaseUseCase,
  CreateRevenueForecastUseCase,
  CreateRevenueTargetUseCase,
  EvaluateBusinessAlertUseCase,
  GenerateBusinessReportUseCase,
  GetBusinessAuditUseCase,
  GetRenewalIntelligenceOverviewUseCase,
  GetRetentionOverviewUseCase,
  GetRevenueOverviewUseCase,
  ListBusinessAlertsUseCase,
  ListCommissionPlansUseCase,
  ListBusinessReportsUseCase,
  ListMetricDefinitionsUseCase,
  ListRevenueForecastsUseCase,
  ListRevenueTargetsUseCase,
  PublishMetricDefinitionUseCase,
  RecordMetricSnapshotUseCase,
  RecordVerticalProfitabilitySnapshotUseCase,
  RecordRetentionSnapshotUseCase,
  RecordUnitEconomicsSnapshotUseCase,
  RegisterMetricDefinitionUseCase,
  RunAssuranceScanUseCase,
  TransitionLeakageCaseUseCase,
} from '../application/revenue-operations/revenue.use-cases.js';
import {
  AcknowledgeAlertUseCase,
  ApproveAutomationExecutionUseCase,
  ApproveChangeUseCase,
  ApproveStatusPublicationUseCase,
  ConfirmProblemRootCauseUseCase,
  ConnectMonitoringSourceUseCase,
  CreateAutomationUseCase,
  CreateChangeUseCase,
  CreateIncidentUseCase,
  CreateOnCallRotationUseCase,
  CreateOperationalExceptionUseCase,
  CreateOperationalRiskUseCase,
  CreateOperationalTaskUseCase,
  CreateProblemUseCase,
  CreateReleaseUseCase,
  CreateRunbookUseCase,
  CreateServiceRequestUseCase,
  CreateSloUseCase,
  DeclareMajorIncidentUseCase,
  ExecuteAutomationUseCase,
  FlagExpiredExceptionsUseCase,
  GetIncidentUseCase,
  GetOperationsOverviewUseCase,
  IngestOperationalAlertUseCase,
  LinkProblemIncidentUseCase,
  ListAlertsUseCase,
  ListAutomationsUseCase,
  ListCapacityUseCase,
  ListChangesUseCase,
  ListIncidentsUseCase,
  ListMaintenanceUseCase,
  ListMonitoringProbeResultsUseCase,
  ListNotificationDeliveriesUseCase,
  ListOnCallRotationsUseCase,
  ListOperationalExceptionsUseCase,
  ListProblemsUseCase,
  ListRecoveryUseCase,
  ListReleasesUseCase,
  ListRisksUseCase,
  ListRunbooksUseCase,
  ListServiceRequestsUseCase,
  ListSlosUseCase,
  ListStatusComponentsUseCase,
  ListStatusPublicationsUseCase,
  ListTasksUseCase,
  PublishStatusUpdateUseCase,
  RecordCapacityMeasurementUseCase,
  RecordMonitoringProbeResultUseCase,
  RecordNotificationDeliveryUseCase,
  RecordServiceHealthSnapshotUseCase,
  RecordSloMeasurementUseCase,
  RejectChangeUseCase,
  RequestAutomationExecutionUseCase,
  RequestRecoveryUseCase as OperationsRequestRecoveryUseCase,
  ResolveAlertUseCase,
  ScheduleMaintenanceUseCase,
  SubmitChangeUseCase,
  TransitionIncidentUseCase,
  TransitionReleaseUseCase,
  UpdateNotificationDeliveryStatusUseCase,
  VerifyRecoveryUseCase,
} from '../application/platform-operations/operations.use-cases.js';
import {
  AddTenantNoteUseCase,
  ApproveExceptionUseCase,
  ApproveLegalHoldChangeUseCase,
  ApproveLifecycleActionUseCase,
  ApproveMigrationUseCase,
  ApproveRecoveryUseCase,
  ApproveTerminationUseCase,
  AssignTenantOwnerUseCase,
  AuthorizeTenantDeprovisionUseCase,
  ExpireExceptionsUseCase,
  GetPortfolioAnalyticsUseCase,
  GetTenant360UseCase,
  GetTenantUseCase,
  ListActivityUseCase,
  ListExceptionsUseCase,
  ListFindingsUseCase,
  ListLegalHoldChangeRequestsUseCase,
  ListLifecycleRequestsUseCase,
  ListMigrationRequestsUseCase,
  ListRecoveryRequestsUseCase,
  ListTerminationRequestsUseCase,
  ListTenantsUseCase,
  ManageTenantTagsUseCase,
  RegisterTenantUseCase,
  RejectLegalHoldChangeUseCase,
  RejectLifecycleActionUseCase,
  RejectMigrationUseCase,
  RejectRecoveryUseCase,
  RejectTerminationUseCase,
  RequestExceptionUseCase,
  RequestLegalHoldChangeUseCase,
  RequestLifecycleActionUseCase,
  RequestMigrationUseCase,
  RequestRecoveryUseCase as TenantManagementRequestRecoveryUseCase,
  RequestTerminationUseCase,
  ResolveOperatorTenantAccessUseCase,
  RevokeExceptionUseCase,
  AcknowledgeFindingUseCase,
  EvaluateTenantRiskUseCase,
  ExecuteBulkOperationUseCase,
  ExportTenantsUseCase,
  ListBulkOperationsUseCase,
  ListHealthSnapshotsUseCase,
  ListTenantReconciliationRunsUseCase,
  ListRiskAssessmentsUseCase,
  PreviewBulkOperationUseCase,
  RecordHealthSnapshotUseCase,
  RunReconciliationUseCase as TenantRunReconciliationUseCase,
  SyncTenantsFromP7UseCase,
  UpdateLegalHoldUseCase,
  UpdateTenantMetadataUseCase,
  UpdateTenantPoliciesUseCase,
} from '../application/tenant-management/tenant-management.use-cases.js';
import { DatabaseEngineAdapterRegistry } from './infrastructure-provisioning/database-engine.registry.js';
import { LocalInfrastructureProviderRegistry } from './infrastructure-provisioning/provider.registry.js';
import { LocalManagedInfrastructureProvider } from './infrastructure-provisioning/local-managed.provider.js';
import { createLiveInfrastructureExecutor } from './infrastructure-provisioning/live-infrastructure.executor.js';
import {
  ApproveHumanTaskUseCase,
  AssignHumanTaskUseCase,
  CancelWorkflowUseCase,
  ClaimStepUseCase,
  CompleteCompensationUseCase,
  CompleteHumanTaskUseCase,
  CompleteStepUseCase,
  CreateWorkflowDefinitionUseCase,
  CreateWorkflowInstanceUseCase,
  DeprecateWorkflowDefinitionUseCase,
  ExecuteClaimedStepUseCase,
  FailStepUseCase,
  ListWorkflowResourcesUseCase,
  PauseWorkflowUseCase,
  PublishWorkflowDefinitionUseCase,
  ReconcileWorkflowsUseCase,
  ReconcileWorkflowUseCase,
  RejectHumanTaskUseCase,
  RenewLeaseUseCase,
  ResumeWorkflowUseCase,
  RetryWorkflowUseCase,
  ScheduleRetryUseCase,
  StartCompensationUseCase,
  StartWorkflowUseCase,
  ValidateWorkflowDefinitionUseCase,
  WorkerHeartbeatUseCase,
} from '../application/workflow/workflow.use-cases.js';
import { P5_AUTHORIZATION_STATUS_PORT } from '../domain/provisioning/p5-authorization-status.port.js';
import { FailClosedP5AuthorizationStatusAdapter } from './provisioning/fail-closed-p5-status.adapter.js';
import { EdgeP5S2STokenClient } from './provisioning/edge-p5-s2s-token.client.js';
import { BbControlProvisioningAdapter } from './provisioning/bb-control-provisioning.adapter.js';
import { DurableSubscriptionProvisioningAdapter } from './provisioning/durable-provisioning.adapter.js';
import { LabBbProvisioningAdapter } from './provisioning/lab-bb-provisioning.adapter.js';
import { PgProvisioningJobRepository } from './provisioning/pg-provisioning-job.repository.js';
import { ResolvingSubscriptionProvisioningAdapter } from './provisioning/resolving-provisioning.adapter.js';
import { PROVISIONING_JOB_PORT } from '../domain/provisioning/provisioning-job.port.js';
import { ProcessProvisioningJobsUseCase } from '../application/provisioning/process-provisioning-jobs.use-case.js';
import { ControlPlaneDatabaseService } from '../../../shared/database/control-plane-database.service.js';
import { EdgeMetricsService } from '../../../shared/observability/edge-metrics.service.js';
import { loadProvisioningTrustMaterial } from './provisioning/trust-material.js';
import {
  AcceptProvisioningAuthorizationUseCase,
  CancelProvisioningRequestUseCase,
  GetProvisioningAuthorizationSummaryUseCase,
  GetProvisioningRequestHistoryUseCase,
  GetProvisioningRequestStatsUseCase,
  GetProvisioningRequestUseCase,
  HandleAuthorizationRevocationUseCase,
  ListProvisioningRequestsUseCase,
} from '../application/provisioning/provisioning.use-cases.js';
import {
  ActivateSubscriptionUseCase,
  AddSubscriptionItemUseCase,
  ApproveSubscriptionUseCase,
  CalculateAndSnapshotEntitlementsUseCase,
  CancelSubscriptionUseCase,
  ConfirmBillingCoordinationUseCase,
  CompleteProvisioningUseCase,
  ConvertTrialUseCase,
  CreateChangeRequestUseCase,
  CreateSubscriptionFromHandoffUseCase,
  CreateSubscriptionUseCase,
  ExecuteChangeRequestUseCase,
  ExpireTrialUseCase,
  GetSubscriptionAnalyticsUseCase,
  GetSubscriptionHistoryUseCase,
  GetSubscriptionOverviewUseCase,
  GetSubscriptionUseCase,
  GetSubscriptionWorkspaceUseCase,
  ListChangeRequestsUseCase,
  ListEntitlementSnapshotsUseCase,
  ListRenewalsUseCase,
  ListSubscriptionItemsUseCase,
  ListSubscriptionsUseCase,
  ListTrialsUseCase,
  MarkSubscriptionPastDueUseCase,
  PublishEntitlementsUseCase,
  ReactivateSubscriptionUseCase,
  RenewSubscriptionUseCase,
  RequestActivationUseCase,
  RequestBillingCoordinationUseCase,
  RequestProvisioningUseCase,
  StartTrialUseCase,
  SubmitSubscriptionUseCase,
  SuspendSubscriptionUseCase,
  TerminateSubscriptionUseCase,
  ResolveSubscriptionIdempotencyUseCase,
} from '../application/subscription/subscription.use-cases.js';
import { AdvanceProvisioningAfterPaidUseCase } from '../application/subscription/advance-provisioning-after-paid.use-case.js';
import {
  ApplyDunningPolicyUseCase,
  ProcessDunningBatchUseCase,
} from '../application/subscription/subscription-billing-lifecycle.use-cases.js';
import { GetBillingCashTruthUseCase } from '../application/billing/billing-cash-truth.use-cases.js';
import { DispatchDunningNotificationUseCase } from '../application/billing/dunning-notification.use-cases.js';
import {
  ApproveChangeRequestUseCase,
  GetCoordinationUseCase,
  ListPendingApprovalsUseCase,
  ListPoliciesUseCase,
  ListSubscriptionCancellationsUseCase,
  ListSubscriptionPublicationsUseCase,
  ListSubscriptionSuspensionsUseCase,
  ProcessDueScheduledChangesUseCase,
  ProcessEntitlementDriftBatchUseCase,
  ProposeRenewalUseCase,
  ReconcileEntitlementsUseCase,
  RejectChangeRequestUseCase,
  ScheduleChangeUseCase,
  UpdateSubscriptionUseCase,
  UpsertPolicyUseCase,
} from '../application/subscription/subscription-governance.use-cases.js';
import { SALES_SIGNATURE_ADAPTER_PORT } from '../domain/sales/signature-adapter.port.js';
import { UnavailableSalesSignatureAdapter } from './sales/unavailable-signature.adapter.js';
import { DocuSignSalesSignatureAdapter } from './sales/docusign-signature.adapter.js';
import { HelloSignSalesSignatureAdapter } from './sales/hellosign-signature.adapter.js';
import { ResolvingSalesSignatureAdapter } from './sales/resolving-signature.adapter.js';
import { SALES_PLATFORM_REPOSITORY_PORT } from '../domain/ports/sales-platform-repository.port.js';
import { SALES_PROPOSAL_DOCUMENT_ADAPTER_PORT } from '../domain/sales/proposal-document.adapter.port.js';
import { MinimalPdfProposalAdapter } from './sales/minimal-pdf-proposal.adapter.js';
import { SALES_CALENDAR_ADAPTER_PORT } from '../domain/sales/calendar-adapter.port.js';
import { UnavailableSalesCalendarAdapter } from './sales/unavailable-calendar.adapter.js';
import { GoogleSalesCalendarAdapter } from './sales/google-calendar.adapter.js';
import { OutlookSalesCalendarAdapter } from './sales/outlook-calendar.adapter.js';
import { ResolvingSalesCalendarAdapter } from './sales/resolving-calendar.adapter.js';
import { BILLING_REPOSITORY_PORT } from '../domain/ports/billing-repository.port.js';
import { GetPublicPricingUseCase } from '../application/acquisition/public-pricing.use-cases.js';
import { PAYMENT_PROVIDER_PORT } from '../domain/billing/payment-provider.port.js';
import { UnavailablePaymentProviderAdapter } from './billing/unavailable-payment.adapter.js';
import { HttpWebhookPaymentProviderAdapter } from './billing/http-webhook-payment.adapter.js';
import { SandboxPaymentProviderAdapter } from './billing/sandbox-payment.adapter.js';
import { HyperswitchPaymentProviderAdapter } from './billing/hyperswitch-payment.adapter.js';
import { ResolvingPaymentProviderAdapter } from './billing/resolving-payment.adapter.js';
import { ConfigureBillingCadenceUseCase } from '../application/billing/configure-billing-cadence.use-case.js';
import { ListGeoPaymentMethodsUseCase } from '../application/billing/geo-payment-methods.use-cases.js';
import {
  ComputeChurnRiskUseCase,
  ComputeCustomerHealthScoreUseCase,
  EvaluateExpansionSignalsUseCase,
  IngestAdoptionEventUseCase,
  ListAdoptionEventsUseCase,
  ListAhaMomentsUseCase,
} from '../application/customer-success/customer-success.use-cases.js';
import { CUSTOMER_SUCCESS_REPOSITORY_PORT } from '../domain/ports/customer-success-repository.port.js';
import {
  ListPartnerOpportunitiesUseCase,
  RegisterPartnerOpportunityUseCase,
  TransitionPartnerOpportunityUseCase,
} from '../application/partners/partner-opportunity.use-cases.js';
import { PARTNER_OPPORTUNITY_REPOSITORY_PORT } from '../domain/ports/partner-opportunity-repository.port.js';
import {
  AppendJournalEntryUseCase,
  ApproveInvoiceUseCase,
  ApproveRefundUseCase,
  AllocatePaymentUseCase,
  CreateBillingAccountUseCase,
  CreateBillingScheduleUseCase,
  CreateDraftInvoiceFromSubscriptionUseCase,
  CreatePaymentIntentUseCase,
  CreateRefundUseCase,
  ConfirmPaymentIntentUseCase,
  GetBillingAccountUseCase,
  GetBillingAnalyticsUseCase,
  GetBillingOverviewUseCase,
  GetInvoiceUseCase,
  IngestSubscriptionBillingCoordinationUseCase,
  IssueInvoiceUseCase,
  LinkSubscriptionToBillingAccountUseCase,
  ListBillingAccountsUseCase,
  ListInvoicesUseCase,
  MarkInvoicePaidIfSettledUseCase,
  OpenCollectionCaseUseCase,
  PreviewInvoiceUseCase,
  ProcessPaymentWebhookUseCase,
  RecordDunningAttemptUseCase,
  UpsertBillingProfileUseCase,
  VoidInvoiceUseCase,
} from '../application/billing/billing.use-cases.js';
import {
  ApplyTaxToInvoiceUseCase,
  ConvertAmountUseCase,
  CreateCreditNoteUseCase,
  CreateDisputeUseCase,
  CreateFxRateUseCase,
  CreateSettlementBatchUseCase,
  EscalateCollectionCaseUseCase,
  GetBillingProfileUseCase,
  GetCollectionCaseUseCase,
  IngestProviderTransactionUseCase,
  ListBillingPartiesUseCase,
  ListBillingPoliciesUseCase,
  ListBillingProfilesUseCase,
  ListBillingSchedulesUseCase,
  ListBillingPeriodsUseCase,
  ListCollectionCasesUseCase,
  ListCreditNotesUseCase,
  ListDisputesUseCase,
  ListFxRatesUseCase,
  ListJournalEntriesUseCase,
  ListPaymentIntentsUseCase,
  ListPaymentMethodsUseCase,
  ListReconciliationExceptionsUseCase,
  ListReconciliationRunsUseCase,
  ListRefundsUseCase,
  ListSettlementBatchesUseCase,
  ListTaxJurisdictionsUseCase,
  RegisterPaymentMethodUseCase,
  ResolveCollectionCaseUseCase,
  ResolveDisputeUseCase,
  ResolveReconciliationExceptionUseCase,
  RevokePaymentMethodUseCase,
  RunReconciliationUseCase as BillingRunReconciliationUseCase,
  UpsertBillingPartyUseCase,
  UpsertBillingPolicyUseCase,
} from '../application/billing/billing-ops.use-cases.js';
import {
  GenerateFinancialExportUseCase,
  GetCustomerBillingPortalUseCase,
  GetFinancialExportUseCase,
  ListFinancialExportsUseCase,
  ListRevenuePoliciesUseCase,
  MarkOverdueInvoicesUseCase,
  ProcessDueBillingSchedulesUseCase,
  UpsertRevenuePolicyUseCase,
} from '../application/billing/billing-lifecycle.use-cases.js';
import {
  AddAccountRelationshipUseCase,
  AddContactRoleUseCase,
  AssertSalesSubjectAccessUseCase,
  CreateContractAmendmentUseCase,
  CreateSalesSavedViewUseCase,
  DeleteSalesSavedViewUseCase,
  ExecuteContractAmendmentUseCase,
  ExportSalesEntitiesUseCase,
  GenerateProposalDocumentUseCase,
  GetAccountHierarchyUseCase,
  GlobalSalesSearchUseCase,
  GrantSalesVisibilityUseCase,
  ListContactRolesUseCase,
  ListContractAmendmentsUseCase,
  ListDiscoveryQuestionnairesUseCase,
  ListSalesExportJobsUseCase,
  ListSalesForecastSnapshotsUseCase,
  ListSalesOrderLinesUseCase,
  ListSalesSavedViewsUseCase,
  ListSalesVisibilityGrantsUseCase,
  PersistSalesForecastSnapshotUseCase,
  ResolveSalesIdempotencyUseCase,
  SetSalesOrderLinesUseCase,
  SyncSalesActivityCalendarUseCase,
  UpsertDiscoveryQuestionnaireUseCase,
  ValidateSolutionFitUseCase,
} from '../application/sales/sales-platform.use-cases.js';
import {
  AcceptSalesLeadUseCase,
  AddSalesTeamMemberUseCase,
  AssignSalesLeadUseCase,
  CompleteSalesTaskUseCase,
  CreateCommercialAccountUseCase,
  CreateSalesContactUseCase,
  CreateSalesNoteUseCase,
  CreateSalesTaskUseCase,
  CreateSalesTeamUseCase,
  CreateSalesTerritoryUseCase,
  FindDuplicateAccountsUseCase,
  GetCommercialAccountUseCase,
  GetSalesContactUseCase,
  GetSalesLeadUseCase,
  ListAccountTimelineUseCase,
  ListCommercialAccountsUseCase,
  ListSalesContactsUseCase,
  ListSalesLeadsUseCase,
  ListSalesTasksUseCase,
  ListSalesTeamsUseCase,
  ListSalesTerritoriesUseCase,
  MergeCommercialAccountsUseCase,
  QualifySalesLeadUseCase,
  ReceiveSalesLeadUseCase,
  RejectSalesLeadUseCase,
  SalesOverviewUseCase,
  UpdateCommercialAccountUseCase,
} from '../application/sales/sales.use-cases.js';
import {
  AddOpportunityCompetitorUseCase,
  AddOpportunityContactUseCase,
  AddOpportunityRiskUseCase,
  CreateOpportunityUseCase,
  GetOpportunityUseCase,
  GetSalesPipelineBoardUseCase,
  ListOpportunitiesUseCase,
  ListSalesPipelinesUseCase,
  ReopenOpportunityUseCase,
  TransitionOpportunityStageUseCase,
  UpdateOpportunityUseCase,
} from '../application/sales/sales-opportunity.use-cases.js';
import {
  EvaluateBantUseCase,
  GetSalesEngineBeachheadUseCase,
  ScoreLeadUseCase,
} from '../application/sales/sales-engine-beachhead.use-cases.js';
import {
  AcceptSalesHandoffUseCase,
  CompleteNeedsAssessmentUseCase,
  CompleteSalesActivityUseCase,
  CreateNeedsAssessmentUseCase,
  CreateOpportunityOfferConfigurationUseCase,
  CreateSalesActivityUseCase,
  CreateSalesContractUseCase,
  CreateSalesOrderUseCase,
  CreateSalesProposalUseCase,
  CreateSalesQuoteUseCase,
  DecideSalesApprovalUseCase,
  DecideSalesDiscountUseCase,
  GetSalesForecastUseCase,
  GetSalesPerformanceUseCase,
  GetSalesQuoteUseCase,
  IssueSalesProposalUseCase,
  ListNeedsAssessmentsUseCase,
  ListOfferConfigurationsUseCase,
  ListSalesActivitiesUseCase,
  ListSalesApprovalsUseCase,
  ListSalesContractsUseCase,
  ListSalesDiscountRequestsUseCase,
  ListSalesHandoffsUseCase,
  ListSalesOrdersUseCase,
  ListSalesProposalsUseCase,
  ListSalesQuotesUseCase,
  ReceiveProvisioningStatusUseCase,
  RequestSalesDiscountUseCase,
  RequestSalesHandoffUseCase,
  ReviseSalesQuoteUseCase,
  TransitionSalesContractUseCase,
  TransitionSalesOrderUseCase,
  TransitionSalesQuoteUseCase,
} from '../application/sales/sales-commerce.use-cases.js';
import { MARKETING_CHANNEL_ADAPTER_PORT } from '../domain/marketing/channel-adapter.port.js';
import { UnavailableMarketingChannelAdapter } from './marketing/unavailable-channel.adapter.js';
import { LoggingAcceptedMarketingChannelAdapter } from './marketing/logging-accepted-channel.adapter.js';
import { HttpWebhookMarketingChannelAdapter } from './marketing/http-webhook-channel.adapter.js';
import { ResendMarketingChannelAdapter } from './marketing/resend-channel.adapter.js';
import { MetaWhatsAppMarketingChannelAdapter } from './marketing/meta-whatsapp-channel.adapter.js';
import { ResolvingMarketingChannelAdapter } from './marketing/resolving-channel.adapter.js';
import { MarketingJourneyWaitWorker } from './marketing/marketing-journey-wait.worker.js';
import { ProcessResendMarketingWebhookUseCase } from '../application/marketing/resend-webhook.use-case.js';
import {
  ProcessMetaWhatsAppMarketingWebhookUseCase,
  VerifyMetaWhatsAppWebhookSubscriptionUseCase,
} from '../application/marketing/whatsapp-webhook.use-case.js';
import {
  AddAddonCapabilityUseCase,
  AddPackageCapabilityUseCase,
  AddPlanCapabilityUseCase,
  AddPriceBookEntryUseCase,
  CreateCommercialAddonUseCase,
  CreateCommercialMarketUseCase,
  CreateCommercialPlanUseCase,
  GetCommercialMarketUseCase,
  TransitionCommercialMarketStatusUseCase,
  CreateIcpUseCase,
  CreatePriceBookUseCase,
  CreatePricingUnitUseCase,
  CreateSolutionPackageUseCase,
  UpdateCommercialAddonUseCase,
  UpdateSolutionPackageUseCase,
  EvaluateCommercialPlanReadinessUseCase,
  LinkAddonToPlanUseCase,
  ListAddonsUseCase,
  ListCommercialMarketsUseCase,
  ListCommercialPlansUseCase,
  ListIcpsUseCase,
  ListPackagesUseCase,
  ListPriceBooksUseCase,
  ListPricingUnitsUseCase,
  ConfigureCommercialOfferUseCase,
  EvaluateDiscountApprovalUseCase,
  ListGeographicPricingUseCase,
  RunSolutionWizardUseCase,
  CreateDiscountPolicyUseCase,
  CreatePersonaUseCase,
  CreateValuePropositionUseCase,
  ListDiscountPoliciesUseCase,
  ListPersonasUseCase,
  ListValuePropositionsUseCase,
  EvaluateCommercialOfferReadinessUseCase,
  GetCommercialCatalogViewUseCase,
  GetCommercialPlanUseCase,
  GetSolutionPackageUseCase,
  GetCommercialAddonUseCase,
  ListPriceBookEntriesUseCase,
  ListPublicationSnapshotsUseCase,
  PreviewCommercialPriceUseCase,
  PublishCommercialAddonUseCase,
  PublishCommercialPlanUseCase,
  PublishEnterpriseTemplateUseCase,
  PublishPriceBookUseCase,
  PublishSolutionPackageUseCase,
} from '../application/commercial/commercial.use-cases.js';
import {
  AddMarketAssessmentUseCase,
  AddResearchSourceUseCase,
  CompleteResearchProjectUseCase,
  CreateBuyingCommitteeUseCase,
  CreateDecisionJourneyUseCase,
  CreateEligibilityPolicyUseCase,
  CreateEnterpriseTemplateUseCase,
  CreatePricingModelUseCase,
  CreateResearchProjectUseCase,
  CreateUsageMetricUseCase,
  ListBuyingCommitteesUseCase,
  ListDecisionJourneysUseCase,
  ListEligibilityPoliciesUseCase,
  ListEnterpriseTemplatesUseCase,
  ListMarketAssessmentsUseCase,
  ListPricingModelsUseCase,
  ListResearchProjectsUseCase,
  ListSegmentIntelligenceUseCase,
  ListUsageMetricsUseCase,
  ScoreSegmentPriorityUseCase,
  UpsertSegmentIntelligenceUseCase,
} from '../application/commercial/commercial-governance.use-cases.js';
import { VERTICAL_CATALOG_REPOSITORY_PORT } from '../domain/ports/vertical-catalog-repository.port.js';
import { COMMERCIAL_REPOSITORY_PORT } from '../domain/ports/commercial-repository.port.js';
import { VERTICAL_MARKET_REPOSITORY_PORT } from '../domain/ports/vertical-market-repository.port.js';
import {
  EvaluateVerticalMarketReadinessUseCase,
  ListVerticalMarketReadinessUseCase,
  ListVerticalMarketTargetsUseCase,
  TransitionVerticalMarketReadinessUseCase,
  UpsertVerticalMarketTargetUseCase,
} from '../application/vertical-market/vertical-market.use-cases.js';
import { ControlPlaneOutboxTransactionService } from '../../../shared/messaging/control-plane-outbox-transaction.service.js';
import { VERTICAL_VERSION_REPOSITORY_PORT } from '../domain/ports/vertical-version-repository.port.js';
import { SEGMENT_REPOSITORY_PORT } from '../domain/ports/segment-repository.port.js';
import { PROFILE_REPOSITORY_PORT } from '../domain/ports/profile-repository.port.js';
import { INDUSTRY_CLASSIFICATION_REPOSITORY_PORT } from '../domain/classification/industry-classification.port.js';
import { OPERATING_MODEL_REPOSITORY_PORT } from '../domain/ports/operating-model-repository.port.js';
import { COMPATIBILITY_REPOSITORY_PORT } from '../domain/ports/compatibility-repository.port.js';
import { CAPABILITY_REPOSITORY_PORT } from '../domain/ports/capability-repository.port.js';
import { BACKEND_REPOSITORY_PORT } from '../domain/ports/backend-repository.port.js';
import { CONTRACT_REPOSITORY_PORT } from '../domain/ports/contract-repository.port.js';
import { READINESS_REPOSITORY_PORT } from '../domain/ports/readiness-repository.port.js';
import { PUBLICATION_REPOSITORY_PORT } from '../domain/ports/publication-repository.port.js';
import { VERTICAL_LIFECYCLE_REPOSITORY_PORT } from '../domain/ports/vertical-lifecycle-repository.port.js';
import {
  ActivateMembershipUseCase,
  InviteMembershipUseCase,
  ListMembershipsByAdministratorUseCase,
  ListMembershipsByVerticalUseCase,
  ReinstateMembershipUseCase,
  RevokeMembershipUseCase,
  SuspendMembershipUseCase,
} from '../application/membership/membership.use-cases.js';
import {
  AssignEdgeRoleUseCase,
  CreateAdministratorGroupUseCase,
  CreateCustomEdgeRoleUseCase,
  DeleteCustomEdgeRoleUseCase,
  ListEdgeRoleAssignmentsUseCase,
  ListEdgePermissionsUseCase,
  ListEdgeRolesUseCase,
  ListAdministratorGroupsUseCase,
  ResolveEffectivePermissionsUseCase,
  RevokeAdministratorGroupMembershipUseCase,
  UpdateAdministratorGroupUseCase,
  UpdateAdministratorGroupMembershipUseCase,
  RevokeEdgeRoleAssignmentUseCase,
  UpdateCustomEdgeRoleUseCase,
} from '../application/authorization/authorization.use-cases.js';
import {
  BootstrapWorkspaceUseCase,
  GetActiveWorkspaceUseCase,
  ListAvailableWorkspacesUseCase,
  RenewWorkspaceUseCase,
  RevokeAllWorkspacesUseCase,
  RevokeWorkspaceUseCase,
  SwitchWorkspaceUseCase,
} from '../application/workspace/workspace.use-cases.js';
import {
  ApproveEmergencyAccessUseCase,
  CreateDelegationUseCase,
  GetMfaStateUseCase,
  ListDelegationsUseCase,
  ListSecurityAuditEventsUseCase,
  ListSecuritySessionsUseCase,
  RequestEmergencyAccessUseCase,
  RevokeAllSecuritySessionsUseCase,
  RevokeDelegationUseCase,
  RevokeEmergencyAccessUseCase,
  RevokeSecuritySessionUseCase,
} from '../application/security/security.use-cases.js';
import {
  ActivateConfigurationUseCase,
  GetWorkspaceConfigurationUseCase,
  ListConfigurationHistoryUseCase,
  UpdateConfigurationDraftUseCase,
  ValidateConfigurationUseCase,
} from '../application/configuration/configuration.use-cases.js';

// In two lists: a single literal this long is too large a union for TypeScript to infer.
const firstProviders: Provider[] = [
  {
    provide: IamGovernanceUseCases,
    useFactory: (iam, audit, transactions, identityAdmin, secrets, config) =>
      new IamGovernanceUseCases(
        iam,
        audit,
        transactions,
        identityAdmin,
        secrets,
        config,
      ),
    inject: [
      IAM_ADVANCED_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
      EDGE_IDENTITY_ADMIN_PORT,
      SECRET_PROVIDER_PORT,
      APP_CONFIG,
    ],
  },
  {
    provide: EDGE_IDENTITY_ADMIN_PORT,
    useClass: EdgeKeycloakAdminAdapter,
  },
  {
    provide: InviteAdministratorUseCase,
    useFactory: (
      admins,
      invitations,
      audit,
      roles,
      memberships,
      verticals,
      identityAdmin,
      config: EnvironmentConfig,
      transactions,
    ) =>
      new InviteAdministratorUseCase(
        admins,
        invitations,
        audit,
        roles,
        memberships,
        verticals,
        identityAdmin,
        config.EDGE_INVITATION_TTL_HOURS,
        config.PUBLIC_EDGE_APP_URL,
        transactions,
      ),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      INVITATION_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      ROLE_REPOSITORY_PORT,
      MEMBERSHIP_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
      EDGE_IDENTITY_ADMIN_PORT,
      APP_CONFIG,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: ListAdministratorInvitationsUseCase,
    useFactory: (invitations) =>
      new ListAdministratorInvitationsUseCase(invitations),
    inject: [INVITATION_REPOSITORY_PORT],
  },
  {
    provide: ResendAdministratorInvitationUseCase,
    useFactory: (
      admins,
      invitations,
      identityAdmin,
      audit,
      transactions,
      config: EnvironmentConfig,
    ) =>
      new ResendAdministratorInvitationUseCase(
        admins,
        invitations,
        identityAdmin,
        audit,
        transactions,
        config.EDGE_INVITATION_TTL_HOURS,
        config.PUBLIC_EDGE_APP_URL,
      ),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      INVITATION_REPOSITORY_PORT,
      EDGE_IDENTITY_ADMIN_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
      APP_CONFIG,
    ],
  },
  {
    provide: RevokeAdministratorInvitationUseCase,
    useFactory: (admins, invitations, identityAdmin, audit, transactions) =>
      new RevokeAdministratorInvitationUseCase(
        admins,
        invitations,
        identityAdmin,
        audit,
        transactions,
      ),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      INVITATION_REPOSITORY_PORT,
      EDGE_IDENTITY_ADMIN_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: AcceptInvitationUseCase,
    useFactory: (
      admins,
      invitations,
      memberships,
      roles,
      audit,
      transactions,
    ) =>
      new AcceptInvitationUseCase(
        admins,
        invitations,
        memberships,
        roles,
        audit,
        transactions,
      ),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      INVITATION_REPOSITORY_PORT,
      MEMBERSHIP_REPOSITORY_PORT,
      ROLE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: GetAdministratorMeUseCase,
    useFactory: (admins) => new GetAdministratorMeUseCase(admins),
    inject: [ADMINISTRATOR_REPOSITORY_PORT],
  },
  {
    provide: GetAdministratorByIdUseCase,
    useFactory: (admins) => new GetAdministratorByIdUseCase(admins),
    inject: [ADMINISTRATOR_REPOSITORY_PORT],
  },
  {
    provide: ListAdministratorsUseCase,
    useFactory: (admins) => new ListAdministratorsUseCase(admins),
    inject: [ADMINISTRATOR_REPOSITORY_PORT],
  },
  {
    provide: ExportAdministratorDirectoryUseCase,
    useFactory: (admins, audit, transactions) =>
      new ExportAdministratorDirectoryUseCase(admins, audit, transactions),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: UpdateAdministratorProfileUseCase,
    useFactory: (admins, audit, transactions) =>
      new UpdateAdministratorProfileUseCase(admins, audit, transactions),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: SuspendAdministratorUseCase,
    useFactory: (admins, sessions, audit, identityAdmin) =>
      new SuspendAdministratorUseCase(admins, sessions, audit, identityAdmin),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      WORKSPACE_SESSION_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_IDENTITY_ADMIN_PORT,
    ],
  },
  {
    provide: ReinstateAdministratorUseCase,
    useFactory: (admins, audit, identityAdmin) =>
      new ReinstateAdministratorUseCase(admins, audit, identityAdmin),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_IDENTITY_ADMIN_PORT,
    ],
  },
  {
    provide: DeactivateAdministratorUseCase,
    useFactory: (admins, sessions, audit, identityAdmin) =>
      new DeactivateAdministratorUseCase(
        admins,
        sessions,
        audit,
        identityAdmin,
      ),
    inject: [
      ADMINISTRATOR_REPOSITORY_PORT,
      WORKSPACE_SESSION_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_IDENTITY_ADMIN_PORT,
    ],
  },
  {
    provide: CreateVerticalUseCase,
    useFactory: (verticals, audit) =>
      new CreateVerticalUseCase(verticals, audit),
    inject: [VERTICAL_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: UpdateVerticalUseCase,
    useFactory: (verticals) => new UpdateVerticalUseCase(verticals),
    inject: [VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: GetVerticalUseCase,
    useFactory: (verticals) => new GetVerticalUseCase(verticals),
    inject: [VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: ListVerticalsUseCase,
    useFactory: (verticals) => new ListVerticalsUseCase(verticals),
    inject: [VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: CheckVerticalReadinessUseCase,
    useFactory: (verticals) => new CheckVerticalReadinessUseCase(verticals),
    inject: [VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: ActivateVerticalUseCase,
    useFactory: (verticals, audit, lifecycle) =>
      new ActivateVerticalUseCase(verticals, audit, lifecycle),
    inject: [
      VERTICAL_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      VERTICAL_LIFECYCLE_REPOSITORY_PORT,
    ],
  },
  {
    provide: SuspendVerticalUseCase,
    useFactory: (verticals, audit, lifecycle) =>
      new SuspendVerticalUseCase(verticals, audit, lifecycle),
    inject: [
      VERTICAL_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      VERTICAL_LIFECYCLE_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReinstateVerticalUseCase,
    useFactory: (verticals, audit, lifecycle) =>
      new ReinstateVerticalUseCase(verticals, audit, lifecycle),
    inject: [
      VERTICAL_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      VERTICAL_LIFECYCLE_REPOSITORY_PORT,
    ],
  },
  {
    provide: DeactivateVerticalUseCase,
    useFactory: (verticals, audit, lifecycle) =>
      new DeactivateVerticalUseCase(verticals, audit, lifecycle),
    inject: [
      VERTICAL_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      VERTICAL_LIFECYCLE_REPOSITORY_PORT,
    ],
  },
  {
    provide: DeprecateVerticalUseCase,
    useFactory: (verticals, lifecycle, audit) =>
      new DeprecateVerticalUseCase(verticals, lifecycle, audit),
    inject: [
      VERTICAL_REPOSITORY_PORT,
      VERTICAL_LIFECYCLE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RetireVerticalUseCase,
    useFactory: (verticals, lifecycle, audit) =>
      new RetireVerticalUseCase(verticals, lifecycle, audit),
    inject: [
      VERTICAL_REPOSITORY_PORT,
      VERTICAL_LIFECYCLE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ArchiveVerticalUseCase,
    useFactory: (verticals, lifecycle, audit) =>
      new ArchiveVerticalUseCase(verticals, lifecycle, audit),
    inject: [
      VERTICAL_REPOSITORY_PORT,
      VERTICAL_LIFECYCLE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: GetVerticalHistoryUseCase,
    useFactory: (audit) => new GetVerticalHistoryUseCase(audit),
    inject: [AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: GetVerticalLifecycleEventsUseCase,
    useFactory: (lifecycle) => new GetVerticalLifecycleEventsUseCase(lifecycle),
    inject: [VERTICAL_LIFECYCLE_REPOSITORY_PORT],
  },
  {
    provide: InviteMembershipUseCase,
    useFactory: (memberships, admins, verticals, audit) =>
      new InviteMembershipUseCase(memberships, admins, verticals, audit),
    inject: [
      MEMBERSHIP_REPOSITORY_PORT,
      ADMINISTRATOR_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ActivateMembershipUseCase,
    useFactory: (memberships, audit) =>
      new ActivateMembershipUseCase(memberships, audit),
    inject: [MEMBERSHIP_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: SuspendMembershipUseCase,
    useFactory: (memberships, sessions, audit) =>
      new SuspendMembershipUseCase(memberships, sessions, audit),
    inject: [
      MEMBERSHIP_REPOSITORY_PORT,
      WORKSPACE_SESSION_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReinstateMembershipUseCase,
    useFactory: (memberships, admins, audit) =>
      new ReinstateMembershipUseCase(memberships, admins, audit),
    inject: [
      MEMBERSHIP_REPOSITORY_PORT,
      ADMINISTRATOR_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RevokeMembershipUseCase,
    useFactory: (memberships, sessions, audit) =>
      new RevokeMembershipUseCase(memberships, sessions, audit),
    inject: [
      MEMBERSHIP_REPOSITORY_PORT,
      WORKSPACE_SESSION_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListMembershipsByVerticalUseCase,
    useFactory: (memberships) =>
      new ListMembershipsByVerticalUseCase(memberships),
    inject: [MEMBERSHIP_REPOSITORY_PORT],
  },
  {
    provide: ListMembershipsByAdministratorUseCase,
    useFactory: (memberships) =>
      new ListMembershipsByAdministratorUseCase(memberships),
    inject: [MEMBERSHIP_REPOSITORY_PORT],
  },
  {
    provide: ListEdgeRolesUseCase,
    useFactory: (roles) => new ListEdgeRolesUseCase(roles),
    inject: [ROLE_REPOSITORY_PORT],
  },
  {
    provide: CreateCustomEdgeRoleUseCase,
    useFactory: (roles, audit) => new CreateCustomEdgeRoleUseCase(roles, audit),
    inject: [ROLE_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: UpdateCustomEdgeRoleUseCase,
    useFactory: (roles, audit) => new UpdateCustomEdgeRoleUseCase(roles, audit),
    inject: [ROLE_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: DeleteCustomEdgeRoleUseCase,
    useFactory: (roles, audit) => new DeleteCustomEdgeRoleUseCase(roles, audit),
    inject: [ROLE_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: ListEdgePermissionsUseCase,
    useFactory: (roles) => new ListEdgePermissionsUseCase(roles),
    inject: [ROLE_REPOSITORY_PORT],
  },
  {
    provide: ListEdgeRoleAssignmentsUseCase,
    useFactory: (roles) => new ListEdgeRoleAssignmentsUseCase(roles),
    inject: [ROLE_REPOSITORY_PORT],
  },
  {
    provide: AssignEdgeRoleUseCase,
    useFactory: (roles, memberships, audit) =>
      new AssignEdgeRoleUseCase(roles, memberships, audit),
    inject: [
      ROLE_REPOSITORY_PORT,
      MEMBERSHIP_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RevokeEdgeRoleAssignmentUseCase,
    useFactory: (roles, audit) =>
      new RevokeEdgeRoleAssignmentUseCase(roles, audit),
    inject: [ROLE_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: ResolveEffectivePermissionsUseCase,
    useFactory: (roles) => new ResolveEffectivePermissionsUseCase(roles),
    inject: [ROLE_REPOSITORY_PORT],
  },
  {
    provide: ListAdministratorGroupsUseCase,
    useFactory: (groups) => new ListAdministratorGroupsUseCase(groups),
    inject: [ADMINISTRATOR_GROUP_REPOSITORY_PORT],
  },
  {
    provide: CreateAdministratorGroupUseCase,
    useFactory: (groups, roles, audit, transactions) =>
      new CreateAdministratorGroupUseCase(groups, roles, audit, transactions),
    inject: [
      ADMINISTRATOR_GROUP_REPOSITORY_PORT,
      ROLE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: UpdateAdministratorGroupUseCase,
    useFactory: (groups, roles, audit, transactions) =>
      new UpdateAdministratorGroupUseCase(groups, roles, audit, transactions),
    inject: [
      ADMINISTRATOR_GROUP_REPOSITORY_PORT,
      ROLE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: UpdateAdministratorGroupMembershipUseCase,
    useFactory: (groups, roles, audit, transactions) =>
      new UpdateAdministratorGroupMembershipUseCase(
        groups,
        roles,
        audit,
        transactions,
      ),
    inject: [
      ADMINISTRATOR_GROUP_REPOSITORY_PORT,
      ROLE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: RevokeAdministratorGroupMembershipUseCase,
    useFactory: (groups, audit, transactions) =>
      new RevokeAdministratorGroupMembershipUseCase(
        groups,
        audit,
        transactions,
      ),
    inject: [
      ADMINISTRATOR_GROUP_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      EDGE_TRANSACTION_RUNNER_PORT,
    ],
  },
  {
    provide: ListAvailableWorkspacesUseCase,
    useFactory: (memberships, verticals) =>
      new ListAvailableWorkspacesUseCase(memberships, verticals),
    inject: [MEMBERSHIP_REPOSITORY_PORT, VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: SwitchWorkspaceUseCase,
    useFactory: (
      memberships,
      verticals,
      admins,
      sessions,
      config: EnvironmentConfig,
    ) =>
      new SwitchWorkspaceUseCase(
        memberships,
        verticals,
        admins,
        sessions,
        config.EDGE_WORKSPACE_SESSION_TTL_SECONDS,
      ),
    inject: [
      MEMBERSHIP_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
      ADMINISTRATOR_REPOSITORY_PORT,
      WORKSPACE_SESSION_REPOSITORY_PORT,
      APP_CONFIG,
    ],
  },
  {
    provide: BootstrapWorkspaceUseCase,
    useFactory: (switchWorkspace: SwitchWorkspaceUseCase) =>
      new BootstrapWorkspaceUseCase(switchWorkspace),
    inject: [SwitchWorkspaceUseCase],
  },
  {
    provide: GetActiveWorkspaceUseCase,
    useFactory: (sessions, admins, memberships, verticals) =>
      new GetActiveWorkspaceUseCase(sessions, admins, memberships, verticals),
    inject: [
      WORKSPACE_SESSION_REPOSITORY_PORT,
      ADMINISTRATOR_REPOSITORY_PORT,
      MEMBERSHIP_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
    ],
  },
  {
    provide: RenewWorkspaceUseCase,
    useFactory: (
      sessions,
      admins,
      memberships,
      verticals,
      config: EnvironmentConfig,
    ) =>
      new RenewWorkspaceUseCase(
        sessions,
        admins,
        memberships,
        verticals,
        config.EDGE_WORKSPACE_SESSION_TTL_SECONDS,
      ),
    inject: [
      WORKSPACE_SESSION_REPOSITORY_PORT,
      ADMINISTRATOR_REPOSITORY_PORT,
      MEMBERSHIP_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
      APP_CONFIG,
    ],
  },
  {
    provide: RevokeWorkspaceUseCase,
    useFactory: (sessions) => new RevokeWorkspaceUseCase(sessions),
    inject: [WORKSPACE_SESSION_REPOSITORY_PORT],
  },
  {
    provide: RevokeAllWorkspacesUseCase,
    useFactory: (sessions) => new RevokeAllWorkspacesUseCase(sessions),
    inject: [WORKSPACE_SESSION_REPOSITORY_PORT],
  },
  {
    provide: ListSecuritySessionsUseCase,
    useFactory: (sessions) => new ListSecuritySessionsUseCase(sessions),
    inject: [WORKSPACE_SESSION_REPOSITORY_PORT],
  },
  {
    provide: RevokeSecuritySessionUseCase,
    useFactory: (sessions, audit) =>
      new RevokeSecuritySessionUseCase(sessions, audit),
    inject: [WORKSPACE_SESSION_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: RevokeAllSecuritySessionsUseCase,
    useFactory: (sessions, audit) =>
      new RevokeAllSecuritySessionsUseCase(sessions, audit),
    inject: [WORKSPACE_SESSION_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: ListSecurityAuditEventsUseCase,
    useFactory: (audit) => new ListSecurityAuditEventsUseCase(audit),
    inject: [AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: GetMfaStateUseCase,
    useFactory: (admins, identityAdmin) =>
      new GetMfaStateUseCase(admins, identityAdmin),
    inject: [ADMINISTRATOR_REPOSITORY_PORT, EDGE_IDENTITY_ADMIN_PORT],
  },
  {
    provide: RequestEmergencyAccessUseCase,
    useFactory: (emergency, audit) =>
      new RequestEmergencyAccessUseCase(emergency, audit),
    inject: [EMERGENCY_ACCESS_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: ApproveEmergencyAccessUseCase,
    useFactory: (emergency, audit) =>
      new ApproveEmergencyAccessUseCase(emergency, audit),
    inject: [EMERGENCY_ACCESS_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: RevokeEmergencyAccessUseCase,
    useFactory: (emergency, audit) =>
      new RevokeEmergencyAccessUseCase(emergency, audit),
    inject: [EMERGENCY_ACCESS_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: ListDelegationsUseCase,
    useFactory: (delegations) => new ListDelegationsUseCase(delegations),
    inject: [DELEGATION_REPOSITORY_PORT],
  },
  {
    provide: CreateDelegationUseCase,
    useFactory: (delegations, audit) =>
      new CreateDelegationUseCase(delegations, audit),
    inject: [DELEGATION_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: RevokeDelegationUseCase,
    useFactory: (delegations, audit) =>
      new RevokeDelegationUseCase(delegations, audit),
    inject: [DELEGATION_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: GetWorkspaceConfigurationUseCase,
    useFactory: (configurations) =>
      new GetWorkspaceConfigurationUseCase(configurations),
    inject: [CONFIGURATION_REPOSITORY_PORT],
  },
  {
    provide: UpdateConfigurationDraftUseCase,
    useFactory: (configurations, verticals) =>
      new UpdateConfigurationDraftUseCase(configurations, verticals),
    inject: [CONFIGURATION_REPOSITORY_PORT, VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: ValidateConfigurationUseCase,
    useFactory: (configurations) =>
      new ValidateConfigurationUseCase(configurations),
    inject: [CONFIGURATION_REPOSITORY_PORT],
  },
  {
    provide: ActivateConfigurationUseCase,
    useFactory: (configurations, verticals, audit) =>
      new ActivateConfigurationUseCase(configurations, verticals, audit),
    inject: [
      CONFIGURATION_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListConfigurationHistoryUseCase,
    useFactory: (configurations) =>
      new ListConfigurationHistoryUseCase(configurations),
    inject: [CONFIGURATION_REPOSITORY_PORT],
  },
  {
    provide: CreateVerticalCatalogUseCase,
    useFactory: (catalogs, verticals) =>
      new CreateVerticalCatalogUseCase(catalogs, verticals),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: UpdateVerticalCatalogUseCase,
    useFactory: (catalogs) => new UpdateVerticalCatalogUseCase(catalogs),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: GetVerticalCatalogUseCase,
    useFactory: (catalogs) => new GetVerticalCatalogUseCase(catalogs),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: ListVerticalCatalogsUseCase,
    useFactory: (catalogs) => new ListVerticalCatalogsUseCase(catalogs),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: TransitionVerticalLifecycleUseCase,
    useFactory: (catalogs) => new TransitionVerticalLifecycleUseCase(catalogs),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: CreateVerticalVersionUseCase,
    useFactory: (catalogs, versions) =>
      new CreateVerticalVersionUseCase(catalogs, versions),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, VERTICAL_VERSION_REPOSITORY_PORT],
  },
  {
    provide: UpdateVerticalVersionDraftUseCase,
    useFactory: (catalogs, versions) =>
      new UpdateVerticalVersionDraftUseCase(catalogs, versions),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, VERTICAL_VERSION_REPOSITORY_PORT],
  },
  {
    provide: GetVerticalVersionUseCase,
    useFactory: (catalogs, versions) =>
      new GetVerticalVersionUseCase(catalogs, versions),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, VERTICAL_VERSION_REPOSITORY_PORT],
  },
  {
    provide: ListVerticalVersionsUseCase,
    useFactory: (catalogs, versions) =>
      new ListVerticalVersionsUseCase(catalogs, versions),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, VERTICAL_VERSION_REPOSITORY_PORT],
  },
  {
    provide: PublishVerticalVersionUseCase,
    useFactory: (catalogs, versions) =>
      new PublishVerticalVersionUseCase(catalogs, versions),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, VERTICAL_VERSION_REPOSITORY_PORT],
  },
  {
    provide: TransitionVerticalVersionUseCase,
    useFactory: (catalogs, versions) =>
      new TransitionVerticalVersionUseCase(catalogs, versions),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, VERTICAL_VERSION_REPOSITORY_PORT],
  },
  {
    provide: UpsertCompatibilityUseCase,
    useFactory: (catalogs, compat) =>
      new UpsertCompatibilityUseCase(catalogs, compat),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, COMPATIBILITY_REPOSITORY_PORT],
  },
  {
    provide: ListCompatibilitiesByVerticalUseCase,
    useFactory: (compat) => new ListCompatibilitiesByVerticalUseCase(compat),
    inject: [COMPATIBILITY_REPOSITORY_PORT],
  },
  {
    provide: CreateSegmentUseCase,
    useFactory: (segments, verticals) =>
      new CreateSegmentUseCase(segments, verticals),
    inject: [SEGMENT_REPOSITORY_PORT, VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: UpdateSegmentUseCase,
    useFactory: (segments) => new UpdateSegmentUseCase(segments),
    inject: [SEGMENT_REPOSITORY_PORT],
  },
  {
    provide: ListSegmentsByVerticalUseCase,
    useFactory: (segments) => new ListSegmentsByVerticalUseCase(segments),
    inject: [SEGMENT_REPOSITORY_PORT],
  },
  {
    provide: GetSegmentUseCase,
    useFactory: (segments) => new GetSegmentUseCase(segments),
    inject: [SEGMENT_REPOSITORY_PORT],
  },
  {
    provide: CreateProfileUseCase,
    useFactory: (profiles, verticals) =>
      new CreateProfileUseCase(profiles, verticals),
    inject: [PROFILE_REPOSITORY_PORT, VERTICAL_REPOSITORY_PORT],
  },
  {
    provide: ListProfilesUseCase,
    useFactory: (profiles) => new ListProfilesUseCase(profiles),
    inject: [PROFILE_REPOSITORY_PORT],
  },
  {
    provide: GetProfileUseCase,
    useFactory: (profiles) => new GetProfileUseCase(profiles),
    inject: [PROFILE_REPOSITORY_PORT],
  },
  {
    provide: UpdateProfileUseCase,
    useFactory: (profiles) => new UpdateProfileUseCase(profiles),
    inject: [PROFILE_REPOSITORY_PORT],
  },
  {
    provide: UpdateProfileArchitectureUseCase,
    useFactory: (profiles) => new UpdateProfileArchitectureUseCase(profiles),
    inject: [PROFILE_REPOSITORY_PORT],
  },
  {
    provide: UpsertProfileArchitectureByCodeUseCase,
    useFactory: (profiles) =>
      new UpsertProfileArchitectureByCodeUseCase(profiles),
    inject: [PROFILE_REPOSITORY_PORT],
  },
  {
    provide: ListProfilesWithArchitectureUseCase,
    useFactory: (profiles) => new ListProfilesWithArchitectureUseCase(profiles),
    inject: [PROFILE_REPOSITORY_PORT],
  },
  {
    provide: ListPublicBusinessProfilesUseCase,
    useFactory: (profiles, classifications) =>
      new ListPublicBusinessProfilesUseCase(profiles, classifications),
    inject: [PROFILE_REPOSITORY_PORT, INDUSTRY_CLASSIFICATION_REPOSITORY_PORT],
  },
  {
    provide: GetPublicBusinessProfileBySlugUseCase,
    useFactory: (profiles, classifications) =>
      new GetPublicBusinessProfileBySlugUseCase(profiles, classifications),
    inject: [PROFILE_REPOSITORY_PORT, INDUSTRY_CLASSIFICATION_REPOSITORY_PORT],
  },
  {
    provide: ListPublicRelatedBusinessProfilesUseCase,
    useFactory: (getBySlug, list) =>
      new ListPublicRelatedBusinessProfilesUseCase(getBySlug, list),
    inject: [
      GetPublicBusinessProfileBySlugUseCase,
      ListPublicBusinessProfilesUseCase,
    ],
  },
  {
    provide: ListPublicBusinessProfileCategoriesUseCase,
    useFactory: () => new ListPublicBusinessProfileCategoriesUseCase(),
  },
  {
    provide: ListPublicIndustrySectorsUseCase,
    useFactory: (classifications) =>
      new ListPublicIndustrySectorsUseCase(classifications),
    inject: [INDUSTRY_CLASSIFICATION_REPOSITORY_PORT],
  },
  {
    provide: ListPublicIndustryVerticalsUseCase,
    useFactory: (classifications) =>
      new ListPublicIndustryVerticalsUseCase(classifications),
    inject: [INDUSTRY_CLASSIFICATION_REPOSITORY_PORT],
  },
  {
    provide: CreateOperatingModelUseCase,
    useFactory: (models) => new CreateOperatingModelUseCase(models),
    inject: [OPERATING_MODEL_REPOSITORY_PORT],
  },
  {
    provide: ListOperatingModelsUseCase,
    useFactory: (models) => new ListOperatingModelsUseCase(models),
    inject: [OPERATING_MODEL_REPOSITORY_PORT],
  },
  {
    provide: GetOperatingModelUseCase,
    useFactory: (models) => new GetOperatingModelUseCase(models),
    inject: [OPERATING_MODEL_REPOSITORY_PORT],
  },
  {
    provide: CreateCapabilityUseCase,
    useFactory: (capabilities) => new CreateCapabilityUseCase(capabilities),
    inject: [CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: ListCapabilitiesUseCase,
    useFactory: (capabilities) => new ListCapabilitiesUseCase(capabilities),
    inject: [CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: GetCapabilityUseCase,
    useFactory: (capabilities) => new GetCapabilityUseCase(capabilities),
    inject: [CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: AddCapabilityDependencyUseCase,
    useFactory: (capabilities) =>
      new AddCapabilityDependencyUseCase(capabilities),
    inject: [CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: UpsertVerticalCapabilityMappingUseCase,
    useFactory: (catalogs, capabilities) =>
      new UpsertVerticalCapabilityMappingUseCase(catalogs, capabilities),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: ListVerticalCapabilityMappingsUseCase,
    useFactory: (capabilities) =>
      new ListVerticalCapabilityMappingsUseCase(capabilities),
    inject: [CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: CreateBackendUseCase,
    useFactory: (backends) => new CreateBackendUseCase(backends),
    inject: [BACKEND_REPOSITORY_PORT],
  },
  {
    provide: ListBackendsUseCase,
    useFactory: (backends) => new ListBackendsUseCase(backends),
    inject: [BACKEND_REPOSITORY_PORT],
  },
  {
    provide: GetBackendUseCase,
    useFactory: (backends) => new GetBackendUseCase(backends),
    inject: [BACKEND_REPOSITORY_PORT],
  },
  {
    provide: CreateVerticalBackendBindingUseCase,
    useFactory: (catalogs, backends) =>
      new CreateVerticalBackendBindingUseCase(catalogs, backends),
    inject: [VERTICAL_CATALOG_REPOSITORY_PORT, BACKEND_REPOSITORY_PORT],
  },
  {
    provide: ListVerticalBackendBindingsUseCase,
    useFactory: (backends) => new ListVerticalBackendBindingsUseCase(backends),
    inject: [BACKEND_REPOSITORY_PORT],
  },
  {
    provide: CreateContractUseCase,
    useFactory: (contracts) => new CreateContractUseCase(contracts),
    inject: [CONTRACT_REPOSITORY_PORT],
  },
  {
    provide: ListContractsUseCase,
    useFactory: (contracts) => new ListContractsUseCase(contracts),
    inject: [CONTRACT_REPOSITORY_PORT],
  },
  {
    provide: GetContractUseCase,
    useFactory: (contracts) => new GetContractUseCase(contracts),
    inject: [CONTRACT_REPOSITORY_PORT],
  },
  {
    provide: EvaluateVerticalReadinessUseCase,
    useFactory: (catalogs, versions, capabilities, backends, readiness) =>
      new EvaluateVerticalReadinessUseCase(
        catalogs,
        versions,
        capabilities,
        backends,
        readiness,
      ),
    inject: [
      VERTICAL_CATALOG_REPOSITORY_PORT,
      VERTICAL_VERSION_REPOSITORY_PORT,
      CAPABILITY_REPOSITORY_PORT,
      BACKEND_REPOSITORY_PORT,
      READINESS_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListReadinessEvaluationsUseCase,
    useFactory: (readiness) => new ListReadinessEvaluationsUseCase(readiness),
    inject: [READINESS_REPOSITORY_PORT],
  },
  {
    provide: PublishVerticalUseCase,
    useFactory: (
      catalogs,
      versions,
      capabilities,
      backends,
      publications,
      evaluate,
    ) =>
      new PublishVerticalUseCase(
        catalogs,
        versions,
        capabilities,
        backends,
        publications,
        evaluate,
      ),
    inject: [
      VERTICAL_CATALOG_REPOSITORY_PORT,
      VERTICAL_VERSION_REPOSITORY_PORT,
      CAPABILITY_REPOSITORY_PORT,
      BACKEND_REPOSITORY_PORT,
      PUBLICATION_REPOSITORY_PORT,
      EvaluateVerticalReadinessUseCase,
    ],
  },
  {
    provide: CreateCommercialMarketUseCase,
    useFactory: (commercial, verticals, outbox) =>
      new CreateCommercialMarketUseCase(commercial, verticals, outbox),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListCommercialMarketsUseCase,
    useFactory: (commercial) => new ListCommercialMarketsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: GetCommercialMarketUseCase,
    useFactory: (commercial) => new GetCommercialMarketUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: TransitionCommercialMarketStatusUseCase,
    useFactory: (commercial) =>
      new TransitionCommercialMarketStatusUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateIcpUseCase,
    useFactory: (commercial, catalogs, verticals, outbox) =>
      new CreateIcpUseCase(commercial, catalogs, verticals, outbox),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      VERTICAL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListIcpsUseCase,
    useFactory: (commercial) => new ListIcpsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateSolutionPackageUseCase,
    useFactory: (commercial, catalogs) =>
      new CreateSolutionPackageUseCase(commercial, catalogs),
    inject: [COMMERCIAL_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: UpdateSolutionPackageUseCase,
    useFactory: (commercial) => new UpdateSolutionPackageUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListPackagesUseCase,
    useFactory: (commercial) => new ListPackagesUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: AddPackageCapabilityUseCase,
    useFactory: (commercial, capabilities) =>
      new AddPackageCapabilityUseCase(commercial, capabilities),
    inject: [COMMERCIAL_REPOSITORY_PORT, CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: CreateCommercialPlanUseCase,
    useFactory: (commercial, catalogs) =>
      new CreateCommercialPlanUseCase(commercial, catalogs),
    inject: [COMMERCIAL_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: ListCommercialPlansUseCase,
    useFactory: (commercial) => new ListCommercialPlansUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: AddPlanCapabilityUseCase,
    useFactory: (commercial, capabilities) =>
      new AddPlanCapabilityUseCase(commercial, capabilities),
    inject: [COMMERCIAL_REPOSITORY_PORT, CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: CreateCommercialAddonUseCase,
    useFactory: (commercial, catalogs) =>
      new CreateCommercialAddonUseCase(commercial, catalogs),
    inject: [COMMERCIAL_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: UpdateCommercialAddonUseCase,
    useFactory: (commercial) => new UpdateCommercialAddonUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListAddonsUseCase,
    useFactory: (commercial) => new ListAddonsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: AddAddonCapabilityUseCase,
    useFactory: (commercial, capabilities) =>
      new AddAddonCapabilityUseCase(commercial, capabilities),
    inject: [COMMERCIAL_REPOSITORY_PORT, CAPABILITY_REPOSITORY_PORT],
  },
  {
    provide: GetCommercialPlanUseCase,
    useFactory: (commercial) => new GetCommercialPlanUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: GetSolutionPackageUseCase,
    useFactory: (commercial) => new GetSolutionPackageUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: GetCommercialAddonUseCase,
    useFactory: (commercial) => new GetCommercialAddonUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListPriceBookEntriesUseCase,
    useFactory: (commercial) => new ListPriceBookEntriesUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: LinkAddonToPlanUseCase,
    useFactory: (commercial) => new LinkAddonToPlanUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreatePriceBookUseCase,
    useFactory: (commercial, catalogs) =>
      new CreatePriceBookUseCase(commercial, catalogs),
    inject: [COMMERCIAL_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: ListPriceBooksUseCase,
    useFactory: (commercial) => new ListPriceBooksUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: AddPriceBookEntryUseCase,
    useFactory: (commercial) => new AddPriceBookEntryUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreatePricingUnitUseCase,
    useFactory: (commercial) => new CreatePricingUnitUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListPricingUnitsUseCase,
    useFactory: (commercial) => new ListPricingUnitsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: PreviewCommercialPriceUseCase,
    useFactory: () => new PreviewCommercialPriceUseCase(),
    inject: [],
  },
  {
    provide: EvaluateCommercialPlanReadinessUseCase,
    useFactory: (commercial, catalogs, capabilities, outbox) =>
      new EvaluateCommercialPlanReadinessUseCase(
        commercial,
        catalogs,
        capabilities,
        outbox,
      ),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      CAPABILITY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: PublishCommercialPlanUseCase,
    useFactory: (commercial, evaluate, outbox) =>
      new PublishCommercialPlanUseCase(commercial, evaluate, outbox),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      EvaluateCommercialPlanReadinessUseCase,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ConfigureCommercialOfferUseCase,
    useFactory: (commercial, catalogs, capabilities) =>
      new ConfigureCommercialOfferUseCase(commercial, catalogs, capabilities),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      CAPABILITY_REPOSITORY_PORT,
    ],
  },
  {
    provide: RunSolutionWizardUseCase,
    useFactory: () => new RunSolutionWizardUseCase(),
  },
  {
    provide: ListGeographicPricingUseCase,
    useFactory: () => new ListGeographicPricingUseCase(),
  },
  {
    provide: EvaluateDiscountApprovalUseCase,
    useFactory: () => new EvaluateDiscountApprovalUseCase(),
  },
  {
    provide: CreatePersonaUseCase,
    useFactory: (commercial) => new CreatePersonaUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListPersonasUseCase,
    useFactory: (commercial) => new ListPersonasUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateValuePropositionUseCase,
    useFactory: (commercial, catalogs) =>
      new CreateValuePropositionUseCase(commercial, catalogs),
    inject: [COMMERCIAL_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: ListValuePropositionsUseCase,
    useFactory: (commercial) => new ListValuePropositionsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateDiscountPolicyUseCase,
    useFactory: (commercial) => new CreateDiscountPolicyUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListDiscountPoliciesUseCase,
    useFactory: (commercial) => new ListDiscountPoliciesUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateResearchProjectUseCase,
    useFactory: (commercial) => new CreateResearchProjectUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListResearchProjectsUseCase,
    useFactory: (commercial) => new ListResearchProjectsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: AddResearchSourceUseCase,
    useFactory: (commercial) => new AddResearchSourceUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CompleteResearchProjectUseCase,
    useFactory: (commercial) => new CompleteResearchProjectUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: UpsertSegmentIntelligenceUseCase,
    useFactory: (commercial) =>
      new UpsertSegmentIntelligenceUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ScoreSegmentPriorityUseCase,
    useFactory: (commercial, outbox) =>
      new ScoreSegmentPriorityUseCase(commercial, outbox),
    inject: [COMMERCIAL_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: GetCommercialCatalogViewUseCase,
    useFactory: (commercial) => new GetCommercialCatalogViewUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: EvaluateCommercialOfferReadinessUseCase,
    useFactory: (commercial, catalogs, capabilities, outbox) =>
      new EvaluateCommercialOfferReadinessUseCase(
        commercial,
        catalogs,
        capabilities,
        outbox,
      ),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      CAPABILITY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: PublishSolutionPackageUseCase,
    useFactory: (commercial, evaluate, outbox) =>
      new PublishSolutionPackageUseCase(commercial, evaluate, outbox),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      EvaluateCommercialOfferReadinessUseCase,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: PublishCommercialAddonUseCase,
    useFactory: (commercial, evaluate) =>
      new PublishCommercialAddonUseCase(commercial, evaluate),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      EvaluateCommercialOfferReadinessUseCase,
    ],
  },
  {
    provide: PublishEnterpriseTemplateUseCase,
    useFactory: (commercial, evaluate) =>
      new PublishEnterpriseTemplateUseCase(commercial, evaluate),
    inject: [
      COMMERCIAL_REPOSITORY_PORT,
      EvaluateCommercialOfferReadinessUseCase,
    ],
  },
  {
    provide: PublishPriceBookUseCase,
    useFactory: (commercial, outbox) =>
      new PublishPriceBookUseCase(commercial, outbox),
    inject: [COMMERCIAL_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListPublicationSnapshotsUseCase,
    useFactory: (commercial) => new ListPublicationSnapshotsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListSegmentIntelligenceUseCase,
    useFactory: (commercial) => new ListSegmentIntelligenceUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreatePricingModelUseCase,
    useFactory: (commercial, catalogs) =>
      new CreatePricingModelUseCase(commercial, catalogs),
    inject: [COMMERCIAL_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: ListPricingModelsUseCase,
    useFactory: (commercial) => new ListPricingModelsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateUsageMetricUseCase,
    useFactory: (commercial) => new CreateUsageMetricUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListUsageMetricsUseCase,
    useFactory: (commercial) => new ListUsageMetricsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateBuyingCommitteeUseCase,
    useFactory: (commercial) => new CreateBuyingCommitteeUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListBuyingCommitteesUseCase,
    useFactory: (commercial) => new ListBuyingCommitteesUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateDecisionJourneyUseCase,
    useFactory: (commercial) => new CreateDecisionJourneyUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListDecisionJourneysUseCase,
    useFactory: (commercial) => new ListDecisionJourneysUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateEnterpriseTemplateUseCase,
    useFactory: (commercial, catalogs) =>
      new CreateEnterpriseTemplateUseCase(commercial, catalogs),
    inject: [COMMERCIAL_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: ListEnterpriseTemplatesUseCase,
    useFactory: (commercial) => new ListEnterpriseTemplatesUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreateEligibilityPolicyUseCase,
    useFactory: (commercial) => new CreateEligibilityPolicyUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListEligibilityPoliciesUseCase,
    useFactory: (commercial) => new ListEligibilityPoliciesUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: AddMarketAssessmentUseCase,
    useFactory: (commercial) => new AddMarketAssessmentUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: ListMarketAssessmentsUseCase,
    useFactory: (commercial) => new ListMarketAssessmentsUseCase(commercial),
    inject: [COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: UpsertVerticalMarketTargetUseCase,
    useFactory: (pm, catalogs, commercial) =>
      new UpsertVerticalMarketTargetUseCase(pm, catalogs, commercial),
    inject: [
      VERTICAL_MARKET_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      COMMERCIAL_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListVerticalMarketTargetsUseCase,
    useFactory: (pm) => new ListVerticalMarketTargetsUseCase(pm),
    inject: [VERTICAL_MARKET_REPOSITORY_PORT],
  },
  {
    provide: EvaluateVerticalMarketReadinessUseCase,
    useFactory: (pm, catalogs, commercial) =>
      new EvaluateVerticalMarketReadinessUseCase(pm, catalogs, commercial),
    inject: [
      VERTICAL_MARKET_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      COMMERCIAL_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListVerticalMarketReadinessUseCase,
    useFactory: (pm) => new ListVerticalMarketReadinessUseCase(pm),
    inject: [VERTICAL_MARKET_REPOSITORY_PORT],
  },
  {
    provide: TransitionVerticalMarketReadinessUseCase,
    useFactory: (pm) => new TransitionVerticalMarketReadinessUseCase(pm),
    inject: [VERTICAL_MARKET_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingStrategyUseCase,
    useFactory: (marketing, outbox) =>
      new CreateMarketingStrategyUseCase(marketing, outbox),
    inject: [MARKETING_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListMarketingStrategiesUseCase,
    useFactory: (marketing) => new ListMarketingStrategiesUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingAudienceUseCase,
    useFactory: (marketing) => new CreateMarketingAudienceUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingAudiencesUseCase,
    useFactory: (marketing) => new ListMarketingAudiencesUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingCampaignUseCase,
    useFactory: (marketing, catalogs, commercial, outbox) =>
      new CreateMarketingCampaignUseCase(
        marketing,
        catalogs,
        commercial,
        outbox,
      ),
    inject: [
      MARKETING_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      COMMERCIAL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListMarketingCampaignsUseCase,
    useFactory: (marketing) => new ListMarketingCampaignsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: GetMarketingCampaignUseCase,
    useFactory: (marketing) => new GetMarketingCampaignUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: TransitionMarketingCampaignUseCase,
    useFactory: (marketing) =>
      new TransitionMarketingCampaignUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ApproveMarketingCampaignUseCase,
    useFactory: (marketing) => new ApproveMarketingCampaignUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: PublishMarketingCampaignUseCase,
    useFactory: (marketing, catalogs, commercial, outbox) =>
      new PublishMarketingCampaignUseCase(
        marketing,
        catalogs,
        commercial,
        outbox,
      ),
    inject: [
      MARKETING_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      COMMERCIAL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: CreateMarketingFormUseCase,
    useFactory: (marketing) => new CreateMarketingFormUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingFormsUseCase,
    useFactory: (marketing) => new ListMarketingFormsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: PublishMarketingFormUseCase,
    useFactory: (marketing) => new PublishMarketingFormUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: SubmitMarketingFormPublicUseCase,
    useFactory: (marketing, outbox) =>
      new SubmitMarketingFormPublicUseCase(marketing, outbox),
    inject: [MARKETING_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListMarketingLeadsUseCase,
    useFactory: (marketing) => new ListMarketingLeadsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: GetMarketingLeadUseCase,
    useFactory: (marketing) => new GetMarketingLeadUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: WithdrawMarketingLeadConsentUseCase,
    useFactory: (marketing) =>
      new WithdrawMarketingLeadConsentUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ScoreMarketingLeadUseCase,
    useFactory: (marketing, outbox) =>
      new ScoreMarketingLeadUseCase(marketing, outbox),
    inject: [MARKETING_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: CreateMarketingBudgetUseCase,
    useFactory: (marketing) => new CreateMarketingBudgetUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingBudgetsUseCase,
    useFactory: (marketing) => new ListMarketingBudgetsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingContentUseCase,
    useFactory: (marketing) => new CreateMarketingContentUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingContentsUseCase,
    useFactory: (marketing) => new ListMarketingContentsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ApproveMarketingContentUseCase,
    useFactory: (marketing) => new ApproveMarketingContentUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: PublishMarketingContentUseCase,
    useFactory: (marketing, catalogs) =>
      new PublishMarketingContentUseCase(marketing, catalogs),
    inject: [MARKETING_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingLandingPageUseCase,
    useFactory: (marketing) => new CreateMarketingLandingPageUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingLandingPagesUseCase,
    useFactory: (marketing) => new ListMarketingLandingPagesUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: PublishMarketingLandingPageUseCase,
    useFactory: (marketing) =>
      new PublishMarketingLandingPageUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingChannelsUseCase,
    useFactory: (marketing) => new ListMarketingChannelsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: UpsertMarketingChannelUseCase,
    useFactory: (marketing) => new UpsertMarketingChannelUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingMessageTemplateUseCase,
    useFactory: (marketing) =>
      new CreateMarketingMessageTemplateUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingMessageTemplatesUseCase,
    useFactory: (marketing) =>
      new ListMarketingMessageTemplatesUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  UnavailableMarketingChannelAdapter,
  LoggingAcceptedMarketingChannelAdapter,
  HttpWebhookMarketingChannelAdapter,
  ResendMarketingChannelAdapter,
  MetaWhatsAppMarketingChannelAdapter,
  ResolvingMarketingChannelAdapter,
  {
    provide: MARKETING_CHANNEL_ADAPTER_PORT,
    useExisting: ResolvingMarketingChannelAdapter,
  },
  {
    provide: RequestMarketingDeliveryUseCase,
    useFactory: (marketing, adapter) =>
      new RequestMarketingDeliveryUseCase(marketing, adapter),
    inject: [MARKETING_REPOSITORY_PORT, MARKETING_CHANNEL_ADAPTER_PORT],
  },
  {
    provide: IngestMarketingDeliveryReceiptUseCase,
    useFactory: (marketing) =>
      new IngestMarketingDeliveryReceiptUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ProcessResendMarketingWebhookUseCase,
    useFactory: (
      marketing: unknown,
      ingest: IngestMarketingDeliveryReceiptUseCase,
      config: EnvironmentConfig,
    ) =>
      new ProcessResendMarketingWebhookUseCase(
        marketing as never,
        ingest,
        config.RESEND_WEBHOOK_SECRET,
      ),
    inject: [
      MARKETING_REPOSITORY_PORT,
      IngestMarketingDeliveryReceiptUseCase,
      APP_CONFIG,
    ],
  },
  {
    provide: ProcessMetaWhatsAppMarketingWebhookUseCase,
    useFactory: (
      marketing: unknown,
      ingest: IngestMarketingDeliveryReceiptUseCase,
      config: EnvironmentConfig,
    ) =>
      new ProcessMetaWhatsAppMarketingWebhookUseCase(
        marketing as never,
        ingest,
        config.WHATSAPP_APP_SECRET,
      ),
    inject: [
      MARKETING_REPOSITORY_PORT,
      IngestMarketingDeliveryReceiptUseCase,
      APP_CONFIG,
    ],
  },
  {
    provide: VerifyMetaWhatsAppWebhookSubscriptionUseCase,
    useFactory: (config: EnvironmentConfig) =>
      new VerifyMetaWhatsAppWebhookSubscriptionUseCase(
        config.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
      ),
    inject: [APP_CONFIG],
  },
  {
    provide: UpdateMarketingContentStudioUseCase,
    useFactory: (marketing) =>
      new UpdateMarketingContentStudioUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: UpdateMarketingLandingStudioUseCase,
    useFactory: (marketing) =>
      new UpdateMarketingLandingStudioUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ResumeWaitingMarketingJourneysUseCase,
    useFactory: (marketing) =>
      new ResumeWaitingMarketingJourneysUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  MarketingJourneyWaitWorker,
  {
    provide: SummarizeMarketingAnalyticsUseCase,
    useFactory: (marketing) =>
      new SummarizeMarketingAnalyticsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: AssignMarketingLeadUseCase,
    useFactory: (marketing) => new AssignMarketingLeadUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: MergeMarketingLeadsUseCase,
    useFactory: (marketing) => new MergeMarketingLeadsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingJourneyUseCase,
    useFactory: (marketing) => new CreateMarketingJourneyUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingJourneysUseCase,
    useFactory: (marketing) => new ListMarketingJourneysUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ActivateMarketingJourneyUseCase,
    useFactory: (marketing) => new ActivateMarketingJourneyUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: StartMarketingJourneyExecutionUseCase,
    useFactory: (marketing) =>
      new StartMarketingJourneyExecutionUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingAttributionModelsUseCase,
    useFactory: (marketing) =>
      new ListMarketingAttributionModelsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CalculateMarketingAttributionUseCase,
    useFactory: (marketing) =>
      new CalculateMarketingAttributionUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingPerformanceSnapshotUseCase,
    useFactory: (marketing) =>
      new CreateMarketingPerformanceSnapshotUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingPerformanceSnapshotsUseCase,
    useFactory: (marketing) =>
      new ListMarketingPerformanceSnapshotsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingDeliveriesUseCase,
    useFactory: (repo) => new ListMarketingDeliveriesUseCase(repo),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: ListMarketingSuppressionsUseCase,
    useFactory: (marketing) => new ListMarketingSuppressionsUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: CreateMarketingSuppressionUseCase,
    useFactory: (marketing) => new CreateMarketingSuppressionUseCase(marketing),
    inject: [MARKETING_REPOSITORY_PORT],
  },
  {
    provide: SalesOverviewUseCase,
    useFactory: (sales) => new SalesOverviewUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: GetSalesEngineBeachheadUseCase,
    useFactory: () => new GetSalesEngineBeachheadUseCase(),
  },
  {
    provide: ScoreLeadUseCase,
    useFactory: () => new ScoreLeadUseCase(),
  },
  {
    provide: EvaluateBantUseCase,
    useFactory: () => new EvaluateBantUseCase(),
  },
  {
    provide: CreateSalesTeamUseCase,
    useFactory: (sales) => new CreateSalesTeamUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: ListSalesTeamsUseCase,
    useFactory: (sales) => new ListSalesTeamsUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: AddSalesTeamMemberUseCase,
    useFactory: (sales) => new AddSalesTeamMemberUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesTerritoryUseCase,
    useFactory: (sales) => new CreateSalesTerritoryUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: ListSalesTerritoriesUseCase,
    useFactory: (sales) => new ListSalesTerritoriesUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: CreateCommercialAccountUseCase,
    useFactory: (sales, outbox) =>
      new CreateCommercialAccountUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListCommercialAccountsUseCase,
    useFactory: (sales) => new ListCommercialAccountsUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: GetCommercialAccountUseCase,
    useFactory: (sales) => new GetCommercialAccountUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: UpdateCommercialAccountUseCase,
    useFactory: (sales) => new UpdateCommercialAccountUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: FindDuplicateAccountsUseCase,
    useFactory: (sales) => new FindDuplicateAccountsUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: MergeCommercialAccountsUseCase,
    useFactory: (sales, outbox) =>
      new MergeCommercialAccountsUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: CreateSalesContactUseCase,
    useFactory: (sales, outbox) => new CreateSalesContactUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListSalesContactsUseCase,
    useFactory: (sales) => new ListSalesContactsUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: GetSalesContactUseCase,
    useFactory: (sales) => new GetSalesContactUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: ReceiveSalesLeadUseCase,
    useFactory: (sales, outbox) => new ReceiveSalesLeadUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListSalesLeadsUseCase,
    useFactory: (sales) => new ListSalesLeadsUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: GetSalesLeadUseCase,
    useFactory: (sales) => new GetSalesLeadUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: AcceptSalesLeadUseCase,
    useFactory: (sales, outbox) => new AcceptSalesLeadUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: RejectSalesLeadUseCase,
    useFactory: (sales, outbox) => new RejectSalesLeadUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: QualifySalesLeadUseCase,
    useFactory: (sales, outbox) => new QualifySalesLeadUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: AssignSalesLeadUseCase,
    useFactory: (sales, outbox) => new AssignSalesLeadUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListAccountTimelineUseCase,
    useFactory: (sales) => new ListAccountTimelineUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesNoteUseCase,
    useFactory: (sales) => new CreateSalesNoteUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesTaskUseCase,
    useFactory: (sales) => new CreateSalesTaskUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: ListSalesTasksUseCase,
    useFactory: (sales) => new ListSalesTasksUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: CompleteSalesTaskUseCase,
    useFactory: (sales) => new CompleteSalesTaskUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: ListSalesPipelinesUseCase,
    useFactory: (sales) => new ListSalesPipelinesUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: GetSalesPipelineBoardUseCase,
    useFactory: (sales) => new GetSalesPipelineBoardUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: CreateOpportunityUseCase,
    useFactory: (sales, outbox) => new CreateOpportunityUseCase(sales, outbox),
    inject: [SALES_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListOpportunitiesUseCase,
    useFactory: (sales) => new ListOpportunitiesUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: GetOpportunityUseCase,
    useFactory: (sales, commerce) => new GetOpportunityUseCase(sales, commerce),
    inject: [SALES_REPOSITORY_PORT, SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: UpdateOpportunityUseCase,
    useFactory: (sales) => new UpdateOpportunityUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: TransitionOpportunityStageUseCase,
    useFactory: (sales, outbox, commerce) =>
      new TransitionOpportunityStageUseCase(sales, outbox, commerce),
    inject: [
      SALES_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      SALES_COMMERCE_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReopenOpportunityUseCase,
    useFactory: (sales) => new ReopenOpportunityUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: AddOpportunityRiskUseCase,
    useFactory: (sales) => new AddOpportunityRiskUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: AddOpportunityCompetitorUseCase,
    useFactory: (sales) => new AddOpportunityCompetitorUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: AddOpportunityContactUseCase,
    useFactory: (sales) => new AddOpportunityContactUseCase(sales),
    inject: [SALES_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesActivityUseCase,
    useFactory: (c) => new CreateSalesActivityUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: ListSalesActivitiesUseCase,
    useFactory: (c) => new ListSalesActivitiesUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: CompleteSalesActivityUseCase,
    useFactory: (c) => new CompleteSalesActivityUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: CreateNeedsAssessmentUseCase,
    useFactory: (c, s) => new CreateNeedsAssessmentUseCase(c, s),
    inject: [SALES_COMMERCE_REPOSITORY_PORT, SALES_REPOSITORY_PORT],
  },
  {
    provide: CompleteNeedsAssessmentUseCase,
    useFactory: (c, outbox) => new CompleteNeedsAssessmentUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListNeedsAssessmentsUseCase,
    useFactory: (c) => new ListNeedsAssessmentsUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: CreateOpportunityOfferConfigurationUseCase,
    useFactory: (c, s, outbox) =>
      new CreateOpportunityOfferConfigurationUseCase(c, s, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      SALES_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListOfferConfigurationsUseCase,
    useFactory: (c) => new ListOfferConfigurationsUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesQuoteUseCase,
    useFactory: (c, s, outbox) => new CreateSalesQuoteUseCase(c, s, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      SALES_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListSalesQuotesUseCase,
    useFactory: (c) => new ListSalesQuotesUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: GetSalesQuoteUseCase,
    useFactory: (c) => new GetSalesQuoteUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: TransitionSalesQuoteUseCase,
    useFactory: (c, outbox) => new TransitionSalesQuoteUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ReviseSalesQuoteUseCase,
    useFactory: (c) => new ReviseSalesQuoteUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesProposalUseCase,
    useFactory: (c, s) => new CreateSalesProposalUseCase(c, s),
    inject: [SALES_COMMERCE_REPOSITORY_PORT, SALES_REPOSITORY_PORT],
  },
  {
    provide: ListSalesProposalsUseCase,
    useFactory: (c) => new ListSalesProposalsUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: IssueSalesProposalUseCase,
    useFactory: (c, outbox) => new IssueSalesProposalUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RequestSalesDiscountUseCase,
    useFactory: (c, s, outbox) => new RequestSalesDiscountUseCase(c, s, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      SALES_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: DecideSalesDiscountUseCase,
    useFactory: (c, outbox) => new DecideSalesDiscountUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListSalesDiscountRequestsUseCase,
    useFactory: (c) => new ListSalesDiscountRequestsUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: ListSalesApprovalsUseCase,
    useFactory: (c) => new ListSalesApprovalsUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: DecideSalesApprovalUseCase,
    useFactory: (c) => new DecideSalesApprovalUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesContractUseCase,
    useFactory: (c, s, outbox) => new CreateSalesContractUseCase(c, s, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      SALES_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListSalesContractsUseCase,
    useFactory: (c) => new ListSalesContractsUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  UnavailableSalesSignatureAdapter,
  DocuSignSalesSignatureAdapter,
  HelloSignSalesSignatureAdapter,
  ResolvingSalesSignatureAdapter,
  {
    provide: SALES_SIGNATURE_ADAPTER_PORT,
    useExisting: ResolvingSalesSignatureAdapter,
  },
  {
    provide: TransitionSalesContractUseCase,
    useFactory: (c, outbox, signatures) =>
      new TransitionSalesContractUseCase(c, outbox, signatures),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      SALES_SIGNATURE_ADAPTER_PORT,
    ],
  },
  {
    provide: CreateSalesOrderUseCase,
    useFactory: (c, s, outbox) => new CreateSalesOrderUseCase(c, s, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      SALES_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListSalesOrdersUseCase,
    useFactory: (c) => new ListSalesOrdersUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: TransitionSalesOrderUseCase,
    useFactory: (c, outbox) => new TransitionSalesOrderUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RequestSalesHandoffUseCase,
    useFactory: (c, outbox) => new RequestSalesHandoffUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: AcceptSalesHandoffUseCase,
    useFactory: (c, outbox) => new AcceptSalesHandoffUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ReceiveProvisioningStatusUseCase,
    useFactory: (c, outbox) => new ReceiveProvisioningStatusUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListSalesHandoffsUseCase,
    useFactory: (c) => new ListSalesHandoffsUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: GetSalesForecastUseCase,
    useFactory: (c) => new GetSalesForecastUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: GetSalesPerformanceUseCase,
    useFactory: (c) => new GetSalesPerformanceUseCase(c),
    inject: [SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: SALES_PROPOSAL_DOCUMENT_ADAPTER_PORT,
    useClass: MinimalPdfProposalAdapter,
  },
  UnavailableSalesCalendarAdapter,
  GoogleSalesCalendarAdapter,
  OutlookSalesCalendarAdapter,
  ResolvingSalesCalendarAdapter,
  {
    provide: SALES_CALENDAR_ADAPTER_PORT,
    useExisting: ResolvingSalesCalendarAdapter,
  },
  {
    provide: AddAccountRelationshipUseCase,
    useFactory: (p) => new AddAccountRelationshipUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: GetAccountHierarchyUseCase,
    useFactory: (p) => new GetAccountHierarchyUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: AddContactRoleUseCase,
    useFactory: (p) => new AddContactRoleUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: ListContactRolesUseCase,
    useFactory: (p) => new ListContactRolesUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: UpsertDiscoveryQuestionnaireUseCase,
    useFactory: (p) => new UpsertDiscoveryQuestionnaireUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: ListDiscoveryQuestionnairesUseCase,
    useFactory: (p) => new ListDiscoveryQuestionnairesUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: CreateContractAmendmentUseCase,
    useFactory: (p, c, outbox) =>
      new CreateContractAmendmentUseCase(p, c, outbox),
    inject: [
      SALES_PLATFORM_REPOSITORY_PORT,
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListContractAmendmentsUseCase,
    useFactory: (p) => new ListContractAmendmentsUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: ExecuteContractAmendmentUseCase,
    useFactory: (p) => new ExecuteContractAmendmentUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: SetSalesOrderLinesUseCase,
    useFactory: (p, c) => new SetSalesOrderLinesUseCase(p, c),
    inject: [SALES_PLATFORM_REPOSITORY_PORT, SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: ListSalesOrderLinesUseCase,
    useFactory: (p) => new ListSalesOrderLinesUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: PersistSalesForecastSnapshotUseCase,
    useFactory: (p, c) => new PersistSalesForecastSnapshotUseCase(p, c),
    inject: [SALES_PLATFORM_REPOSITORY_PORT, SALES_COMMERCE_REPOSITORY_PORT],
  },
  {
    provide: ListSalesForecastSnapshotsUseCase,
    useFactory: (p) => new ListSalesForecastSnapshotsUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: GlobalSalesSearchUseCase,
    useFactory: (p) => new GlobalSalesSearchUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: CreateSalesSavedViewUseCase,
    useFactory: (p) => new CreateSalesSavedViewUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: ListSalesSavedViewsUseCase,
    useFactory: (p) => new ListSalesSavedViewsUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: DeleteSalesSavedViewUseCase,
    useFactory: (p) => new DeleteSalesSavedViewUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: ExportSalesEntitiesUseCase,
    useFactory: (p, s, c) => new ExportSalesEntitiesUseCase(p, s, c),
    inject: [
      SALES_PLATFORM_REPOSITORY_PORT,
      SALES_REPOSITORY_PORT,
      SALES_COMMERCE_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListSalesExportJobsUseCase,
    useFactory: (p) => new ListSalesExportJobsUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: GrantSalesVisibilityUseCase,
    useFactory: (p) => new GrantSalesVisibilityUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: ListSalesVisibilityGrantsUseCase,
    useFactory: (p) => new ListSalesVisibilityGrantsUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: AssertSalesSubjectAccessUseCase,
    useFactory: (p) => new AssertSalesSubjectAccessUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: GenerateProposalDocumentUseCase,
    useFactory: (c, p, docs, outbox) =>
      new GenerateProposalDocumentUseCase(c, p, docs, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      SALES_PLATFORM_REPOSITORY_PORT,
      SALES_PROPOSAL_DOCUMENT_ADAPTER_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: SyncSalesActivityCalendarUseCase,
    useFactory: (c, p, cal) => new SyncSalesActivityCalendarUseCase(c, p, cal),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      SALES_PLATFORM_REPOSITORY_PORT,
      SALES_CALENDAR_ADAPTER_PORT,
    ],
  },
  {
    provide: ValidateSolutionFitUseCase,
    useFactory: (c, outbox) => new ValidateSolutionFitUseCase(c, outbox),
    inject: [
      SALES_COMMERCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ResolveSalesIdempotencyUseCase,
    useFactory: (p) => new ResolveSalesIdempotencyUseCase(p),
    inject: [SALES_PLATFORM_REPOSITORY_PORT],
  },
  {
    provide: SUBSCRIPTION_BILLING_COORDINATION_PORT,
    useClass: UnavailableSubscriptionBillingAdapter,
  },
  UnavailableSubscriptionProvisioningAdapter,
  EdgeP5S2STokenClient,
  FailClosedP5AuthorizationStatusAdapter,
  {
    provide: ISSUED_AUTHORIZATION_REPOSITORY_PORT,
    useFactory: (db: ControlPlaneDatabaseService) => new PgIssuedAuthorizationRepository(() => db.getPool()),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: PROVISIONING_AUTHORIZATION_SIGNER_PORT,
    useFactory: (config: EnvironmentConfig) =>
      new VaultEd25519AuthorizationSigner(
        config.VAULT_ADDR && (config.VAULT_TOKEN || (config.VAULT_ROLE_ID && config.VAULT_SECRET_ID))
          ? p7VaultClient({ ...config, EDGE_P7_SECRET_PROVIDER: 'vault' } as EnvironmentConfig)
          : null,
        config.EDGE_P5_AUTHORIZATION_SIGNING_KEY_ID ?? '',
      ),
    inject: [APP_CONFIG],
  },
  {
    provide: IssueProvisioningAuthorizationUseCase,
    useFactory: (subs, issued, signer, audit) =>
      new IssueProvisioningAuthorizationUseCase(subs, issued, signer, audit),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ISSUED_AUTHORIZATION_REPOSITORY_PORT,
      PROVISIONING_AUTHORIZATION_SIGNER_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: P5_AUTHORIZATION_STATUS_PORT,
    useFactory: (config: EnvironmentConfig, http: FailClosedP5AuthorizationStatusAdapter, issued) =>
      config.EDGE_P5_AUTHORIZATION_STATUS_MODE === 'in_process'
        ? new InProcessP5AuthorizationStatusAdapter(issued, config.EDGE_P5_AUTHORIZATION_STATUS_TIMEOUT_MS)
        : http,
    inject: [APP_CONFIG, FailClosedP5AuthorizationStatusAdapter, ISSUED_AUTHORIZATION_REPOSITORY_PORT],
  },
  {
    provide: AcceptProvisioningAuthorizationUseCase,
    useFactory: (repo, p5, config, outbox, audit) =>
      new AcceptProvisioningAuthorizationUseCase(
        repo,
        p5,
        () => loadProvisioningTrustMaterial(config as EnvironmentConfig),
        outbox,
        audit,
      ),
    inject: [
      PROVISIONING_REPOSITORY_PORT,
      P5_AUTHORIZATION_STATUS_PORT,
      APP_CONFIG,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: DurableSubscriptionProvisioningAdapter,
    useFactory: (accept) => new DurableSubscriptionProvisioningAdapter(accept),
    inject: [AcceptProvisioningAuthorizationUseCase],
  },
  {
    provide: LabBbProvisioningAdapter,
    useFactory: (bb: ControlV1BusinessBackendClient) =>
      new LabBbProvisioningAdapter(bb),
    inject: [CONTROL_V1_BB_CLIENT_PORT],
  },
  {
    provide: BbControlProvisioningAdapter,
    useFactory: (
      bb: ControlV1BusinessBackendClient,
      config: EnvironmentConfig,
    ) => new BbControlProvisioningAdapter(bb, config),
    inject: [CONTROL_V1_BB_CLIENT_PORT, APP_CONFIG],
  },
  {
    provide: PROVISIONING_JOB_PORT,
    useFactory: (db: ControlPlaneDatabaseService) =>
      new PgProvisioningJobRepository(db),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: ProcessProvisioningJobsUseCase,
    useFactory: (jobs, request, advance, metrics: EdgeMetricsService) =>
      new ProcessProvisioningJobsUseCase(jobs, request, advance, metrics),
    inject: [
      PROVISIONING_JOB_PORT,
      RequestProvisioningUseCase,
      AdvanceProvisioningAfterPaidUseCase,
      EdgeMetricsService,
    ],
  },
  {
    provide: ResolvingSubscriptionProvisioningAdapter,
    useFactory: (
      config: EnvironmentConfig,
      unavailable: UnavailableSubscriptionProvisioningAdapter,
      durable: DurableSubscriptionProvisioningAdapter,
      labBb: LabBbProvisioningAdapter,
      bbControl: BbControlProvisioningAdapter,
    ) =>
      new ResolvingSubscriptionProvisioningAdapter(
        config,
        unavailable,
        durable,
        labBb,
        bbControl,
      ),
    inject: [
      APP_CONFIG,
      UnavailableSubscriptionProvisioningAdapter,
      DurableSubscriptionProvisioningAdapter,
      LabBbProvisioningAdapter,
      BbControlProvisioningAdapter,
    ],
  },
  {
    provide: SUBSCRIPTION_PROVISIONING_COORDINATION_PORT,
    useExisting: ResolvingSubscriptionProvisioningAdapter,
  },
  {
    provide: ListProvisioningRequestsUseCase,
    useFactory: (repo) => new ListProvisioningRequestsUseCase(repo),
    inject: [PROVISIONING_REPOSITORY_PORT],
  },
  {
    provide: GetProvisioningRequestUseCase,
    useFactory: (repo) => new GetProvisioningRequestUseCase(repo),
    inject: [PROVISIONING_REPOSITORY_PORT],
  },
  {
    provide: GetProvisioningRequestHistoryUseCase,
    useFactory: (repo) => new GetProvisioningRequestHistoryUseCase(repo),
    inject: [PROVISIONING_REPOSITORY_PORT],
  },
  {
    provide: PROVISIONING_OVERVIEW_REPOSITORY_PORT,
    useFactory: (db: ControlPlaneDatabaseService) => new PgProvisioningOverviewRepository(db),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: GetProvisioningOverviewUseCase,
    useFactory: (repo: ProvisioningOverviewRepositoryPort) => new GetProvisioningOverviewUseCase(repo),
    inject: [PROVISIONING_OVERVIEW_REPOSITORY_PORT],
  },
  {
    provide: GetProvisioningRequestStatsUseCase,
    useFactory: (repo) => new GetProvisioningRequestStatsUseCase(repo),
    inject: [PROVISIONING_REPOSITORY_PORT],
  },
  {
    provide: GetProvisioningAuthorizationSummaryUseCase,
    useFactory: (repo) => new GetProvisioningAuthorizationSummaryUseCase(repo),
    inject: [PROVISIONING_REPOSITORY_PORT],
  },
  {
    provide: CancelProvisioningRequestUseCase,
    useFactory: (repo, outbox, audit) =>
      new CancelProvisioningRequestUseCase(repo, outbox, audit),
    inject: [
      PROVISIONING_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: HandleAuthorizationRevocationUseCase,
    useFactory: (repo, outbox, audit) =>
      new HandleAuthorizationRevocationUseCase(repo, outbox, audit),
    inject: [
      PROVISIONING_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListRegistryResourcesUseCase,
    useFactory: (repo) => new ListRegistryResourcesUseCase(repo),
    inject: [REGISTRY_REPOSITORY_PORT],
  },
  {
    provide: RegisterVerticalUseCase,
    useFactory: (repo, catalogs, outbox, audit) =>
      new RegisterVerticalUseCase(repo, catalogs, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateVerticalRegistryUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateVerticalRegistryUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionVerticalRegistryUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionVerticalRegistryUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateTechnicalVersionUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateTechnicalVersionUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateTechnicalVersionDraftUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateTechnicalVersionDraftUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionTechnicalVersionUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionTechnicalVersionUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RegisterPlatformUseCase,
    useFactory: (repo, outbox, audit) =>
      new RegisterPlatformUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdatePlatformUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdatePlatformUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionPlatformUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionPlatformUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RegisterEnvironmentUseCase,
    useFactory: (repo, outbox, audit) =>
      new RegisterEnvironmentUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateEnvironmentUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateEnvironmentUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionEnvironmentUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionEnvironmentUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateDeploymentProfileUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateDeploymentProfileUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionDeploymentProfileUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionDeploymentProfileUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateControlContractUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateControlContractUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateControlContractDraftUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateControlContractDraftUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionControlContractUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionControlContractUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: EvaluateCompatibilityUseCase,
    useFactory: (repo, outbox, audit) =>
      new EvaluateCompatibilityUseCase(repo, outbox, audit),
    inject: [
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListPlacementResourcesUseCase,
    useFactory: (repo) => new ListPlacementResourcesUseCase(repo),
    inject: [PLACEMENT_REPOSITORY_PORT],
  },
  {
    provide: CreatePlacementRequestUseCase,
    useFactory: (repo, authView, registry, outbox, audit) =>
      new CreatePlacementRequestUseCase(
        repo,
        authView,
        registry,
        outbox,
        audit,
      ),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      PLACEMENT_AUTHORIZATION_VIEW_PORT,
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: EvaluatePlacementUseCase,
    useFactory: (repo, registry, outbox, audit) =>
      new EvaluatePlacementUseCase(repo, registry, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ConfirmPlacementUseCase,
    useFactory: (repo, outbox, audit) =>
      new ConfirmPlacementUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CancelPlacementUseCase,
    useFactory: (repo, outbox, audit) =>
      new CancelPlacementUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReleaseReservationUseCase,
    useFactory: (repo, outbox, audit) =>
      new ReleaseReservationUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ExpireReservationUseCase,
    useFactory: (repo, outbox, audit) =>
      new ExpireReservationUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: SupersedeDecisionUseCase,
    useFactory: (repo, outbox, audit) =>
      new SupersedeDecisionUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReEvaluatePlacementUseCase,
    useFactory: (evaluate, supersede, repo) =>
      new ReEvaluatePlacementUseCase(evaluate, supersede, repo),
    inject: [
      EvaluatePlacementUseCase,
      SupersedeDecisionUseCase,
      PLACEMENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpsertCapacityInventoryUseCase,
    useFactory: (repo, registry, outbox, audit) =>
      new UpsertCapacityInventoryUseCase(repo, registry, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      REGISTRY_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PatchCapacityInventoryUseCase,
    useFactory: (repo, outbox, audit) =>
      new PatchCapacityInventoryUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreatePlacementPolicyUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreatePlacementPolicyUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PatchPlacementPolicyUseCase,
    useFactory: (repo, outbox, audit) =>
      new PatchPlacementPolicyUseCase(repo, outbox, audit),
    inject: [
      PLACEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: GetSubscriptionOverviewUseCase,
    useFactory: (s) => new GetSubscriptionOverviewUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: GetSubscriptionAnalyticsUseCase,
    useFactory: (s) => new GetSubscriptionAnalyticsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListSubscriptionsUseCase,
    useFactory: (s) => new ListSubscriptionsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: GetSubscriptionUseCase,
    useFactory: (s) => new GetSubscriptionUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: GetSubscriptionWorkspaceUseCase,
    useFactory: (s, assoc) => new GetSubscriptionWorkspaceUseCase(s, assoc),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SUBSCRIPTION_TENANT_ASSOCIATION_PORT,
    ],
  },
  {
    provide: GetSubscriptionHistoryUseCase,
    useFactory: (s) => new GetSubscriptionHistoryUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: CreateSubscriptionUseCase,
    useFactory: (s, outbox, commercial) =>
      new CreateSubscriptionUseCase(s, outbox, commercial),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      COMMERCIAL_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateSubscriptionFromHandoffUseCase,
    useFactory: (s, c, accept, outbox, commercial) =>
      new CreateSubscriptionFromHandoffUseCase(
        s,
        c,
        accept,
        outbox,
        commercial,
      ),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SALES_COMMERCE_REPOSITORY_PORT,
      AcceptSalesHandoffUseCase,
      ControlPlaneOutboxTransactionService,
      COMMERCIAL_REPOSITORY_PORT,
    ],
  },
  {
    provide: SubmitSubscriptionUseCase,
    useFactory: (s, outbox) => new SubmitSubscriptionUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ApproveSubscriptionUseCase,
    useFactory: (s, outbox) => new ApproveSubscriptionUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RequestActivationUseCase,
    useFactory: (s, prov, outbox) =>
      new RequestActivationUseCase(s, prov, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SUBSCRIPTION_PROVISIONING_COORDINATION_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ActivateAfterProvisioningUseCase,
    useFactory: (s, activate) => new ActivateAfterProvisioningUseCase(s, activate),
    inject: [SUBSCRIPTION_REPOSITORY_PORT, ActivateSubscriptionUseCase],
  },
  {
    provide: ActivateSubscriptionUseCase,
    useFactory: (s, outbox, billing) =>
      new ActivateSubscriptionUseCase(s, outbox, billing),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      BILLING_REPOSITORY_PORT,
    ],
  },
  {
    provide: MarkSubscriptionPastDueUseCase,
    useFactory: (s, outbox) => new MarkSubscriptionPastDueUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: SuspendSubscriptionUseCase,
    useFactory: (s, outbox, bb, assoc) =>
      new SuspendSubscriptionUseCase(s, outbox, bb, assoc),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      CONTROL_V1_BB_CLIENT_PORT,
      SUBSCRIPTION_TENANT_ASSOCIATION_PORT,
    ],
  },
  {
    provide: ReactivateSubscriptionUseCase,
    useFactory: (s, outbox, bb, assoc, publish) =>
      new ReactivateSubscriptionUseCase(s, outbox, bb, assoc, publish),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      CONTROL_V1_BB_CLIENT_PORT,
      SUBSCRIPTION_TENANT_ASSOCIATION_PORT,
      PublishEntitlementsUseCase,
    ],
  },
  {
    provide: ApplyDunningPolicyUseCase,
    useFactory: (b, s, pastDue, suspend, reactivate) =>
      new ApplyDunningPolicyUseCase(b, s, pastDue, suspend, reactivate),
    inject: [
      BILLING_REPOSITORY_PORT,
      SUBSCRIPTION_REPOSITORY_PORT,
      MarkSubscriptionPastDueUseCase,
      SuspendSubscriptionUseCase,
      ReactivateSubscriptionUseCase,
    ],
  },
  {
    provide: ProcessDunningBatchUseCase,
    useFactory: (b, apply) => new ProcessDunningBatchUseCase(b, apply),
    inject: [BILLING_REPOSITORY_PORT, ApplyDunningPolicyUseCase],
  },
  {
    provide: GetBillingCashTruthUseCase,
    useFactory: (b, s) => new GetBillingCashTruthUseCase(b, s),
    inject: [BILLING_REPOSITORY_PORT, SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: DispatchDunningNotificationUseCase,
    useFactory: (b, notifications) =>
      new DispatchDunningNotificationUseCase(b, notifications),
    inject: [BILLING_REPOSITORY_PORT, ACQUISITION_NOTIFICATION_PORT],
  },
  {
    provide: CancelSubscriptionUseCase,
    useFactory: (s, outbox) => new CancelSubscriptionUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: TerminateSubscriptionUseCase,
    useFactory: (s, outbox) => new TerminateSubscriptionUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: AddSubscriptionItemUseCase,
    useFactory: (s) => new AddSubscriptionItemUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListSubscriptionItemsUseCase,
    useFactory: (s) => new ListSubscriptionItemsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: CalculateAndSnapshotEntitlementsUseCase,
    useFactory: (s, outbox) =>
      new CalculateAndSnapshotEntitlementsUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListEntitlementSnapshotsUseCase,
    useFactory: (s) => new ListEntitlementSnapshotsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: PublishEntitlementsUseCase,
    useFactory: (s, outbox, bb) =>
      new PublishEntitlementsUseCase(s, outbox, bb),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      CONTROL_V1_BB_CLIENT_PORT,
    ],
  },
  {
    provide: CreateChangeRequestUseCase,
    useFactory: (s) => new CreateChangeRequestUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListChangeRequestsUseCase,
    useFactory: (s) => new ListChangeRequestsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ExecuteChangeRequestUseCase,
    useFactory: (s, outbox, assoc, publish, commercial) =>
      new ExecuteChangeRequestUseCase(s, outbox, assoc, publish, commercial),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      SUBSCRIPTION_TENANT_ASSOCIATION_PORT,
      PublishEntitlementsUseCase,
      COMMERCIAL_REPOSITORY_PORT,
    ],
  },
  {
    provide: RenewSubscriptionUseCase,
    useFactory: (s, outbox) => new RenewSubscriptionUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListRenewalsUseCase,
    useFactory: (s) => new ListRenewalsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: StartTrialUseCase,
    useFactory: (s, outbox) => new StartTrialUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListTrialsUseCase,
    useFactory: (s) => new ListTrialsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ConvertTrialUseCase,
    useFactory: (s, outbox) => new ConvertTrialUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ExpireTrialUseCase,
    useFactory: (s) => new ExpireTrialUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: RequestBillingCoordinationUseCase,
    useFactory: (s, b, outbox) =>
      new RequestBillingCoordinationUseCase(s, b, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SUBSCRIPTION_BILLING_COORDINATION_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ConfirmBillingCoordinationUseCase,
    useFactory: (s, outbox, billing) =>
      new ConfirmBillingCoordinationUseCase(s, outbox, billing),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      BILLING_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestProvisioningUseCase,
    useFactory: (s, p, outbox, commercial, config: EnvironmentConfig, issuer: IssueProvisioningAuthorizationUseCase) =>
      new RequestProvisioningUseCase(
        s,
        p,
        outbox,
        commercial,
        // Durable P7 path: P5 must attach a signed canonical authorization.
        config.EDGE_P7_PROVISIONING_ADAPTER === 'durable' ? issuer : undefined,
      ),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SUBSCRIPTION_PROVISIONING_COORDINATION_PORT,
      ControlPlaneOutboxTransactionService,
      COMMERCIAL_REPOSITORY_PORT,
      APP_CONFIG,
      IssueProvisioningAuthorizationUseCase,
    ],
  },
  {
    provide: CompleteProvisioningUseCase,
    useFactory: (s, outbox, bind, provisioning) =>
      new CompleteProvisioningUseCase(s, outbox, bind, provisioning),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      BindSubscriptionTenantAssociationUseCase,
      SUBSCRIPTION_PROVISIONING_COORDINATION_PORT,
    ],
  },
  {
    provide: AdvanceProvisioningAfterPaidUseCase,
    useFactory: (s, p, complete, calc, publish, activate) =>
      new AdvanceProvisioningAfterPaidUseCase(
        s,
        p,
        complete,
        calc,
        publish,
        activate,
      ),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SUBSCRIPTION_PROVISIONING_COORDINATION_PORT,
      CompleteProvisioningUseCase,
      CalculateAndSnapshotEntitlementsUseCase,
      PublishEntitlementsUseCase,
      ActivateSubscriptionUseCase,
    ],
  },
  {
    provide: BindSubscriptionTenantAssociationUseCase,
    useFactory: (s, a) => new BindSubscriptionTenantAssociationUseCase(s, a),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SUBSCRIPTION_TENANT_ASSOCIATION_PORT,
    ],
  },
  {
    provide: ListSubscriptionTenantAssociationsUseCase,
    useFactory: (a) => new ListSubscriptionTenantAssociationsUseCase(a),
    inject: [SUBSCRIPTION_TENANT_ASSOCIATION_PORT],
  },
  {
    provide: GetActiveSubscriptionTenantAssociationUseCase,
    useFactory: (a) => new GetActiveSubscriptionTenantAssociationUseCase(a),
    inject: [SUBSCRIPTION_TENANT_ASSOCIATION_PORT],
  },
  {
    provide: CloseSubscriptionTenantAssociationUseCase,
    useFactory: (s, a) => new CloseSubscriptionTenantAssociationUseCase(s, a),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      SUBSCRIPTION_TENANT_ASSOCIATION_PORT,
    ],
  },
  {
    provide: ResolveSubscriptionIdempotencyUseCase,
    useFactory: (s) => new ResolveSubscriptionIdempotencyUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: UpdateSubscriptionUseCase,
    useFactory: (s) => new UpdateSubscriptionUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ApproveChangeRequestUseCase,
    useFactory: (s, outbox) => new ApproveChangeRequestUseCase(s, outbox),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RejectChangeRequestUseCase,
    useFactory: (s) => new RejectChangeRequestUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ScheduleChangeUseCase,
    useFactory: (s) => new ScheduleChangeUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ProposeRenewalUseCase,
    useFactory: (s) => new ProposeRenewalUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ReconcileEntitlementsUseCase,
    useFactory: (s, outbox, bb, assoc) =>
      new ReconcileEntitlementsUseCase(s, outbox, bb, assoc),
    inject: [
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      CONTROL_V1_BB_CLIENT_PORT,
      SUBSCRIPTION_TENANT_ASSOCIATION_PORT,
    ],
  },
  {
    provide: ListPoliciesUseCase,
    useFactory: (s) => new ListPoliciesUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: UpsertPolicyUseCase,
    useFactory: (s) => new UpsertPolicyUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: GetCoordinationUseCase,
    useFactory: (s) => new GetCoordinationUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListPendingApprovalsUseCase,
    useFactory: (s) => new ListPendingApprovalsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListSubscriptionPublicationsUseCase,
    useFactory: (s) => new ListSubscriptionPublicationsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListSubscriptionSuspensionsUseCase,
    useFactory: (s) => new ListSubscriptionSuspensionsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListSubscriptionCancellationsUseCase,
    useFactory: (s) => new ListSubscriptionCancellationsUseCase(s),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ProcessDueScheduledChangesUseCase,
    useFactory: (s, exec) => new ProcessDueScheduledChangesUseCase(s, exec),
    inject: [SUBSCRIPTION_REPOSITORY_PORT, ExecuteChangeRequestUseCase],
  },
  {
    provide: ProcessEntitlementDriftBatchUseCase,
    useFactory: (s, reconcile) =>
      new ProcessEntitlementDriftBatchUseCase(s, reconcile),
    inject: [SUBSCRIPTION_REPOSITORY_PORT, ReconcileEntitlementsUseCase],
  },
  UnavailablePaymentProviderAdapter,
  HttpWebhookPaymentProviderAdapter,
  SandboxPaymentProviderAdapter,
  HyperswitchPaymentProviderAdapter,
  ResolvingPaymentProviderAdapter,
  {
    provide: PAYMENT_PROVIDER_PORT,
    useClass: ResolvingPaymentProviderAdapter,
  },
  {
    provide: ConfigureBillingCadenceUseCase,
    useFactory: (b, s) => new ConfigureBillingCadenceUseCase(b, s),
    inject: [BILLING_REPOSITORY_PORT, SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ListGeoPaymentMethodsUseCase,
    useFactory: () => new ListGeoPaymentMethodsUseCase(),
  },
  {
    provide: ListAhaMomentsUseCase,
    useFactory: () => new ListAhaMomentsUseCase(),
  },
  {
    provide: ComputeCustomerHealthScoreUseCase,
    useFactory: () => new ComputeCustomerHealthScoreUseCase(),
  },
  {
    provide: IngestAdoptionEventUseCase,
    useFactory: (cs) => new IngestAdoptionEventUseCase(cs),
    inject: [CUSTOMER_SUCCESS_REPOSITORY_PORT],
  },
  {
    provide: ListAdoptionEventsUseCase,
    useFactory: (cs) => new ListAdoptionEventsUseCase(cs),
    inject: [CUSTOMER_SUCCESS_REPOSITORY_PORT],
  },
  {
    provide: EvaluateExpansionSignalsUseCase,
    useFactory: () => new EvaluateExpansionSignalsUseCase(),
  },
  {
    provide: ComputeChurnRiskUseCase,
    useFactory: () => new ComputeChurnRiskUseCase(),
  },
  {
    provide: RegisterPartnerOpportunityUseCase,
    useFactory: (repo) => new RegisterPartnerOpportunityUseCase(repo),
    inject: [PARTNER_OPPORTUNITY_REPOSITORY_PORT],
  },
  {
    provide: ListPartnerOpportunitiesUseCase,
    useFactory: (repo) => new ListPartnerOpportunitiesUseCase(repo),
    inject: [PARTNER_OPPORTUNITY_REPOSITORY_PORT],
  },
  {
    provide: TransitionPartnerOpportunityUseCase,
    useFactory: (repo) => new TransitionPartnerOpportunityUseCase(repo),
    inject: [PARTNER_OPPORTUNITY_REPOSITORY_PORT],
  },
  {
    provide: CreateBillingAccountUseCase,
    useFactory: (b, outbox) => new CreateBillingAccountUseCase(b, outbox),
    inject: [BILLING_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListBillingAccountsUseCase,
    useFactory: (b) => new ListBillingAccountsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GetBillingAccountUseCase,
    useFactory: (b) => new GetBillingAccountUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: UpsertBillingProfileUseCase,
    useFactory: (b) => new UpsertBillingProfileUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: LinkSubscriptionToBillingAccountUseCase,
    useFactory: (b) => new LinkSubscriptionToBillingAccountUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateBillingScheduleUseCase,
    useFactory: (b) => new CreateBillingScheduleUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: PreviewInvoiceUseCase,
    useFactory: (b) => new PreviewInvoiceUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateDraftInvoiceFromSubscriptionUseCase,
    useFactory: (b, s) => new CreateDraftInvoiceFromSubscriptionUseCase(b, s),
    inject: [BILLING_REPOSITORY_PORT, SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: ApproveInvoiceUseCase,
    useFactory: (b) => new ApproveInvoiceUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: IssueInvoiceUseCase,
    useFactory: (b, outbox) => new IssueInvoiceUseCase(b, outbox),
    inject: [BILLING_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: VoidInvoiceUseCase,
    useFactory: (b) => new VoidInvoiceUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreatePaymentIntentUseCase,
    useFactory: (b, p) => new CreatePaymentIntentUseCase(b, p),
    inject: [BILLING_REPOSITORY_PORT, PAYMENT_PROVIDER_PORT],
  },
  {
    provide: MarkInvoicePaidIfSettledUseCase,
    useFactory: (b, outbox, confirm, requestProvisioning, advance, jobs) =>
      new MarkInvoicePaidIfSettledUseCase(
        b,
        outbox,
        confirm,
        requestProvisioning,
        advance,
        jobs,
      ),
    inject: [
      BILLING_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      ConfirmBillingCoordinationUseCase,
      RequestProvisioningUseCase,
      AdvanceProvisioningAfterPaidUseCase,
      PROVISIONING_JOB_PORT,
    ],
  },
  {
    provide: ConfirmPaymentIntentUseCase,
    useFactory: (b, p, outbox, markPaid) =>
      new ConfirmPaymentIntentUseCase(b, p, outbox, markPaid),
    inject: [
      BILLING_REPOSITORY_PORT,
      PAYMENT_PROVIDER_PORT,
      ControlPlaneOutboxTransactionService,
      MarkInvoicePaidIfSettledUseCase,
    ],
  },
  {
    provide: AllocatePaymentUseCase,
    useFactory: (b) => new AllocatePaymentUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateRefundUseCase,
    useFactory: (b) => new CreateRefundUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ApproveRefundUseCase,
    useFactory: (b, p, outbox) => new ApproveRefundUseCase(b, p, outbox),
    inject: [
      BILLING_REPOSITORY_PORT,
      PAYMENT_PROVIDER_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: OpenCollectionCaseUseCase,
    useFactory: (b, outbox, apply) =>
      new OpenCollectionCaseUseCase(b, outbox, apply),
    inject: [
      BILLING_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      ApplyDunningPolicyUseCase,
    ],
  },
  {
    provide: RecordDunningAttemptUseCase,
    useFactory: (b) => new RecordDunningAttemptUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: AppendJournalEntryUseCase,
    useFactory: (b) => new AppendJournalEntryUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListInvoicesUseCase,
    useFactory: (b) => new ListInvoicesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GetInvoiceUseCase,
    useFactory: (b) => new GetInvoiceUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GetBillingOverviewUseCase,
    useFactory: (b) => new GetBillingOverviewUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GetBillingAnalyticsUseCase,
    useFactory: (b) => new GetBillingAnalyticsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ProcessPaymentWebhookUseCase,
    useFactory: (b, confirm, outbox) =>
      new ProcessPaymentWebhookUseCase(b, confirm, outbox),
    inject: [
      BILLING_REPOSITORY_PORT,
      ConfirmPaymentIntentUseCase,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: IngestSubscriptionBillingCoordinationUseCase,
    useFactory: (b, s) =>
      new IngestSubscriptionBillingCoordinationUseCase(b, s),
    inject: [BILLING_REPOSITORY_PORT, SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: GetBillingProfileUseCase,
    useFactory: (b) => new GetBillingProfileUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListBillingProfilesUseCase,
    useFactory: (b) => new ListBillingProfilesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: UpsertBillingPartyUseCase,
    useFactory: (b) => new UpsertBillingPartyUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListBillingPartiesUseCase,
    useFactory: (b) => new ListBillingPartiesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListBillingPeriodsUseCase,
    useFactory: (repo) => new ListBillingPeriodsUseCase(repo),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListBillingSchedulesUseCase,
    useFactory: (b) => new ListBillingSchedulesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ApplyTaxToInvoiceUseCase,
    useFactory: (b) => new ApplyTaxToInvoiceUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListTaxJurisdictionsUseCase,
    useFactory: (b) => new ListTaxJurisdictionsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateCreditNoteUseCase,
    useFactory: (b) => new CreateCreditNoteUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListCreditNotesUseCase,
    useFactory: (b) => new ListCreditNotesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListCollectionCasesUseCase,
    useFactory: (b) => new ListCollectionCasesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GetCollectionCaseUseCase,
    useFactory: (b) => new GetCollectionCaseUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: EscalateCollectionCaseUseCase,
    useFactory: (b, apply) => new EscalateCollectionCaseUseCase(b, apply),
    inject: [BILLING_REPOSITORY_PORT, ApplyDunningPolicyUseCase],
  },
  {
    provide: ResolveCollectionCaseUseCase,
    useFactory: (b, apply) => new ResolveCollectionCaseUseCase(b, apply),
    inject: [BILLING_REPOSITORY_PORT, ApplyDunningPolicyUseCase],
  },
  {
    provide: ListBillingPoliciesUseCase,
    useFactory: (b) => new ListBillingPoliciesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: UpsertBillingPolicyUseCase,
    useFactory: (b) => new UpsertBillingPolicyUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListPaymentMethodsUseCase,
    useFactory: (b) => new ListPaymentMethodsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: RegisterPaymentMethodUseCase,
    useFactory: (b) => new RegisterPaymentMethodUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: RevokePaymentMethodUseCase,
    useFactory: (b) => new RevokePaymentMethodUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: BillingRunReconciliationUseCase,
    useFactory: (b) => new BillingRunReconciliationUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListReconciliationRunsUseCase,
    useFactory: (b) => new ListReconciliationRunsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListReconciliationExceptionsUseCase,
    useFactory: (b) => new ListReconciliationExceptionsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ResolveReconciliationExceptionUseCase,
    useFactory: (b) => new ResolveReconciliationExceptionUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: IngestProviderTransactionUseCase,
    useFactory: (b) => new IngestProviderTransactionUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateSettlementBatchUseCase,
    useFactory: (b) => new CreateSettlementBatchUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListSettlementBatchesUseCase,
    useFactory: (b) => new ListSettlementBatchesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateDisputeUseCase,
    useFactory: (b) => new CreateDisputeUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListDisputesUseCase,
    useFactory: (b) => new ListDisputesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ResolveDisputeUseCase,
    useFactory: (b) => new ResolveDisputeUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListFxRatesUseCase,
    useFactory: (b) => new ListFxRatesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateFxRateUseCase,
    useFactory: (b) => new CreateFxRateUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ConvertAmountUseCase,
    useFactory: (b) => new ConvertAmountUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListPaymentIntentsUseCase,
    useFactory: (b) => new ListPaymentIntentsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListRefundsUseCase,
    useFactory: (b) => new ListRefundsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListJournalEntriesUseCase,
    useFactory: (b) => new ListJournalEntriesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ProcessDueBillingSchedulesUseCase,
    useFactory: (b, draft) => new ProcessDueBillingSchedulesUseCase(b, draft),
    inject: [
      BILLING_REPOSITORY_PORT,
      CreateDraftInvoiceFromSubscriptionUseCase,
    ],
  },
  {
    provide: MarkOverdueInvoicesUseCase,
    useFactory: (b) => new MarkOverdueInvoicesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GetCustomerBillingPortalUseCase,
    useFactory: (b) => new GetCustomerBillingPortalUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GenerateFinancialExportUseCase,
    useFactory: (b) => new GenerateFinancialExportUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListFinancialExportsUseCase,
    useFactory: (b) => new ListFinancialExportsUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: GetFinancialExportUseCase,
    useFactory: (b) => new GetFinancialExportUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: ListRevenuePoliciesUseCase,
    useFactory: (b) => new ListRevenuePoliciesUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: UpsertRevenuePolicyUseCase,
    useFactory: (b) => new UpsertRevenuePolicyUseCase(b),
    inject: [BILLING_REPOSITORY_PORT],
  },
  {
    provide: CREDENTIAL_PROVIDER_PORT,
    useFactory: (config: EnvironmentConfig) => {
      const vault = p7VaultClient(config);
      if (vault) return new VaultCredentialProvider(vault);
      assertNonProductionInMemorySecrets(config, 'Vertical Control credentials');
      return new EnvCredentialProvider(
        (config as { EDGE_PCI_CREDENTIALS_JSON?: string })
          .EDGE_PCI_CREDENTIALS_JSON,
      );
    },
    inject: [APP_CONFIG],
  },
  {
    provide: SIGNATURE_VERIFIER_PORT,
    useFactory: (creds) => new SignatureService(creds),
    inject: [CREDENTIAL_PROVIDER_PORT],
  },
  {
    provide: VERTICAL_CONTROL_CLIENT_PORT,
    useFactory: (creds, sigs, config: EnvironmentConfig) =>
      new HttpVerticalControlClient(creds, sigs, {
        allowInsecureHttp: Boolean(
          (config as { EDGE_PCI_ALLOW_INSECURE_HTTP?: boolean })
            .EDGE_PCI_ALLOW_INSECURE_HTTP,
        ),
        timeoutMs:
          (config as { EDGE_PCI_TIMEOUT_MS?: number }).EDGE_PCI_TIMEOUT_MS ??
          10_000,
      }),
    inject: [CREDENTIAL_PROVIDER_PORT, SIGNATURE_VERIFIER_PORT, APP_CONFIG],
  },
  {
    provide: ListVerticalControlResourcesUseCase,
    useFactory: (repo) => new ListVerticalControlResourcesUseCase(repo),
    inject: [VERTICAL_CONTROL_REPOSITORY_PORT],
  },
  {
    provide: RegisterVerticalControlEndpointUseCase,
    useFactory: (repo, outbox, audit) =>
      new RegisterVerticalControlEndpointUseCase(repo, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PatchVerticalControlEndpointUseCase,
    useFactory: (repo, outbox, audit) =>
      new PatchVerticalControlEndpointUseCase(repo, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ValidateVerticalControlEndpointUseCase,
    useFactory: (repo, outbox, audit) =>
      new ValidateVerticalControlEndpointUseCase(repo, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: QuarantineVerticalControlEndpointUseCase,
    useFactory: (repo, outbox, audit) =>
      new QuarantineVerticalControlEndpointUseCase(repo, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: HandshakeVerticalControlEndpointUseCase,
    useFactory: (repo, client, outbox, audit) =>
      new HandshakeVerticalControlEndpointUseCase(repo, client, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      VERTICAL_CONTROL_CLIENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: DiscoverVerticalControlContractUseCase,
    useFactory: (repo, client, outbox, audit) =>
      new DiscoverVerticalControlContractUseCase(repo, client, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      VERTICAL_CONTROL_CLIENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: DiscoverVerticalControlCapabilitiesUseCase,
    useFactory: (repo, client, outbox, audit) =>
      new DiscoverVerticalControlCapabilitiesUseCase(
        repo,
        client,
        outbox,
        audit,
      ),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      VERTICAL_CONTROL_CLIENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
];

const otherProviders: Provider[] = [
  {
    provide: HealthCheckVerticalControlEndpointUseCase,
    useFactory: (repo, client, outbox, audit) =>
      new HealthCheckVerticalControlEndpointUseCase(repo, client, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      VERTICAL_CONTROL_CLIENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReconcileVerticalControlExchangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new ReconcileVerticalControlExchangeUseCase(repo, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReceiveVerticalControlCallbackUseCase,
    useFactory: (repo, sigs, outbox, audit) =>
      new ReceiveVerticalControlCallbackUseCase(repo, sigs, outbox, audit),
    inject: [
      VERTICAL_CONTROL_REPOSITORY_PORT,
      SIGNATURE_VERIFIER_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CONTROL_V1_BB_CLIENT_PORT,
    useFactory: (config: EnvironmentConfig) =>
      new ControlV1BusinessBackendClient({
        baseUrl: config.EDGE_BB_CONTROL_BASE_URL,
        token: config.EDGE_BB_CONTROL_TOKEN,
        timeoutMs: config.EDGE_BB_CONTROL_TIMEOUT_MS,
        allowInsecureHttp: config.EDGE_BB_CONTROL_ALLOW_INSECURE_HTTP,
      }),
    inject: [APP_CONFIG],
  },
  {
    provide: RUNTIME_STATUS_USE_CASE,
    useFactory: (
      config: EnvironmentConfig,
      verticals: VerticalRepositoryPort,
      db: ControlPlaneDatabaseService,
    ) => new RuntimeStatusUseCase(config, verticals, db),
    inject: [APP_CONFIG, VERTICAL_REPOSITORY_PORT, ControlPlaneDatabaseService],
  },
  {
    provide: VERTICAL_CONTROL_LIVE_EXECUTOR,
    useFactory: (
      handshake,
      discoverContract,
      discoverCapabilities,
      health,
      auth,
      wfRepo,
      bbControl,
    ) =>
      createLiveVerticalControlExecutor({
        handshake,
        discoverContract,
        discoverCapabilities,
        health,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
        bbControl,
      }),
    inject: [
      HandshakeVerticalControlEndpointUseCase,
      DiscoverVerticalControlContractUseCase,
      DiscoverVerticalControlCapabilitiesUseCase,
      HealthCheckVerticalControlEndpointUseCase,
      WORKFLOW_AUTHORIZATION_PORT,
      WORKFLOW_REPOSITORY_PORT,
      CONTROL_V1_BB_CLIENT_PORT,
    ],
  },
  {
    provide: SECRETS_PROVIDER_PORT,
    useFactory: (config: EnvironmentConfig) => {
      const vault = p7VaultClient(config);
      if (vault) return new VaultP7SecretsProvider(vault);
      assertNonProductionInMemorySecrets(config, 'P7 infrastructure secrets');
      return new EncryptedSecretsProvider();
    },
    inject: [APP_CONFIG],
  },
  {
    provide: DATABASE_ENGINE_ADAPTER_REGISTRY_PORT,
    useFactory: () => new DatabaseEngineAdapterRegistry(),
  },
  {
    provide: INFRASTRUCTURE_PROVIDER_REGISTRY_PORT,
    useFactory: async (repo, config: EnvironmentConfig) => {
      // Provider admin connections are secrets: Vault when enabled
      // (okapi-edge/p7/providers/local-managed), env only outside production.
      let admin: { postgresql?: string; mongodb?: string; surrealdb?: string } = {
        postgresql: process.env.EDGE_P76_PG_ADMIN_URL,
        mongodb: process.env.EDGE_P76_MONGO_ADMIN_URL,
        surrealdb: process.env.EDGE_P76_SURREAL_ADMIN_URL,
      };
      const vault = p7VaultClient(config);
      if (vault) {
        const hit = await vault.read('okapi-edge/p7/providers/local-managed').catch(() => null);
        const d = (hit?.data ?? {}) as Record<string, unknown>;
        admin = {
          postgresql: typeof d.postgresql === 'string' ? d.postgresql : undefined,
          mongodb: typeof d.mongodb === 'string' ? d.mongodb : undefined,
          surrealdb: typeof d.surrealdb === 'string' ? d.surrealdb : undefined,
        };
      } else if (config.NODE_ENV === 'production' && admin.postgresql) {
        throw new Error('Provider admin connections must come from Vault in production (EDGE_P7_SECRET_PROVIDER=vault).');
      }
      const seeded = await repo.getProviderByCode(LOCAL_MANAGED_PROVIDER_CODE).catch(() => null);
      return new LocalInfrastructureProviderRegistry(
        repo,
        new LocalManagedInfrastructureProvider(admin, seeded?.id),
      );
    },
    inject: [INFRASTRUCTURE_REPOSITORY_PORT, APP_CONFIG],
  },
  {
    provide: ListInfrastructureResourcesUseCase,
    useFactory: (repo) => new ListInfrastructureResourcesUseCase(repo),
    inject: [INFRASTRUCTURE_REPOSITORY_PORT],
  },
  {
    provide: CreateResourcePlanUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateResourcePlanUseCase(repo, outbox, audit),
    inject: [
      INFRASTRUCTURE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ValidateResourcePlanUseCase,
    useFactory: (repo, outbox, audit) =>
      new ValidateResourcePlanUseCase(repo, outbox, audit),
    inject: [
      INFRASTRUCTURE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: 'INFRA_PROVISION_DEPS',
    useFactory: (repo, providers, engines, secrets, outbox, audit) => ({
      repo,
      providers,
      engines,
      secrets,
      outbox,
      audit,
    }),
    inject: [
      INFRASTRUCTURE_REPOSITORY_PORT,
      INFRASTRUCTURE_PROVIDER_REGISTRY_PORT,
      DATABASE_ENGINE_ADAPTER_REGISTRY_PORT,
      SECRETS_PROVIDER_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ProvisionNetworkUseCase,
    useFactory: (deps) => new ProvisionNetworkUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: ProvisionStorageUseCase,
    useFactory: (deps) => new ProvisionStorageUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: ProvisionComputeUseCase,
    useFactory: (deps) => new ProvisionComputeUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: ProvisionDatabaseUseCase,
    useFactory: (deps) => new ProvisionDatabaseUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: ConfigureDatabaseSecurityUseCase,
    useFactory: (deps) => new ConfigureDatabaseSecurityUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: CreateDatabaseCredentialsUseCase,
    useFactory: (deps) => new CreateDatabaseCredentialsUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: VerifyDatabaseConnectivityUseCase,
    useFactory: (deps) => new VerifyDatabaseConnectivityUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: VerifyDatabaseIsolationUseCase,
    useFactory: (deps) => new VerifyDatabaseIsolationUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: ConfigureDatabaseBackupUseCase,
    useFactory: (deps) => new ConfigureDatabaseBackupUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: VerifyBackupPolicyUseCase,
    useFactory: (deps) => new VerifyBackupPolicyUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: ReconcileResourceUseCase,
    useFactory: (deps) => new ReconcileResourceUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: DeprovisionResourceUseCase,
    useFactory: (deps) => new DeprovisionResourceUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: RotateDatabaseCredentialsUseCase,
    useFactory: (deps) => new RotateDatabaseCredentialsUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: VerifyResourcesUseCase,
    useFactory: (deps) => new VerifyResourcesUseCase(deps),
    inject: ['INFRA_PROVISION_DEPS'],
  },
  {
    provide: INFRASTRUCTURE_LIVE_EXECUTOR,
    useFactory: (
      validatePlan,
      provisionNetwork,
      provisionCompute,
      provisionStorage,
      verifyResources,
      provisionDatabase,
      configureSecurity,
      createCredentials,
      verifyConnectivity,
      verifyIsolation,
      configureBackup,
      verifyBackupPolicy,
      reconcile,
      deprovision,
      auth,
      wfRepo,
    ) =>
      createLiveInfrastructureExecutor({
        validatePlan,
        provisionNetwork,
        provisionCompute,
        provisionStorage,
        verifyResources,
        provisionDatabase,
        configureSecurity,
        createCredentials,
        verifyConnectivity,
        verifyIsolation,
        configureBackup,
        verifyBackupPolicy,
        reconcile,
        deprovision,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
      }),
    inject: [
      ValidateResourcePlanUseCase,
      ProvisionNetworkUseCase,
      ProvisionComputeUseCase,
      ProvisionStorageUseCase,
      VerifyResourcesUseCase,
      ProvisionDatabaseUseCase,
      ConfigureDatabaseSecurityUseCase,
      CreateDatabaseCredentialsUseCase,
      VerifyDatabaseConnectivityUseCase,
      VerifyDatabaseIsolationUseCase,
      ConfigureDatabaseBackupUseCase,
      VerifyBackupPolicyUseCase,
      ReconcileResourceUseCase,
      DeprovisionResourceUseCase,
      WORKFLOW_AUTHORIZATION_PORT,
      WORKFLOW_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListWorkflowResourcesUseCase,
    useFactory: (repo) => new ListWorkflowResourcesUseCase(repo),
    inject: [WORKFLOW_REPOSITORY_PORT],
  },
  {
    provide: CreateWorkflowDefinitionUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateWorkflowDefinitionUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ValidateWorkflowDefinitionUseCase,
    useFactory: (repo, outbox, audit) =>
      new ValidateWorkflowDefinitionUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PublishWorkflowDefinitionUseCase,
    useFactory: (repo, outbox, audit) =>
      new PublishWorkflowDefinitionUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: DeprecateWorkflowDefinitionUseCase,
    useFactory: (repo, outbox, audit) =>
      new DeprecateWorkflowDefinitionUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateWorkflowInstanceUseCase,
    useFactory: (repo, auth, placement, outbox, audit) =>
      new CreateWorkflowInstanceUseCase(repo, auth, placement, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      WORKFLOW_PLACEMENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: StartWorkflowUseCase,
    useFactory: (repo, auth, placement, outbox, audit) =>
      new StartWorkflowUseCase(repo, auth, placement, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      WORKFLOW_PLACEMENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PauseWorkflowUseCase,
    useFactory: (repo, outbox, audit) =>
      new PauseWorkflowUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ResumeWorkflowUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new ResumeWorkflowUseCase(repo, auth, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CancelWorkflowUseCase,
    useFactory: (repo, outbox, audit) =>
      new CancelWorkflowUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RetryWorkflowUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new RetryWorkflowUseCase(repo, auth, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReconcileWorkflowsUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new ReconcileWorkflowsUseCase(repo, auth, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ReconcileWorkflowUseCase,
    useFactory: (all) => new ReconcileWorkflowUseCase(all),
    inject: [ReconcileWorkflowsUseCase],
  },
  {
    provide: ClaimStepUseCase,
    useFactory: (repo, outbox, audit) =>
      new ClaimStepUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RenewLeaseUseCase,
    useFactory: (repo) => new RenewLeaseUseCase(repo),
    inject: [WORKFLOW_REPOSITORY_PORT],
  },
  {
    provide: CompleteStepUseCase,
    useFactory: (repo, outbox, audit) =>
      new CompleteStepUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: FailStepUseCase,
    useFactory: (repo, outbox, audit) =>
      new FailStepUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ScheduleRetryUseCase,
    useFactory: (repo, outbox, audit) =>
      new ScheduleRetryUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: StartCompensationUseCase,
    useFactory: (repo, outbox, audit) =>
      new StartCompensationUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CompleteCompensationUseCase,
    useFactory: (repo, outbox, audit) =>
      new CompleteCompensationUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: AssignHumanTaskUseCase,
    useFactory: (repo, outbox, audit) =>
      new AssignHumanTaskUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveHumanTaskUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveHumanTaskUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RejectHumanTaskUseCase,
    useFactory: (repo, outbox, audit) =>
      new RejectHumanTaskUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CompleteHumanTaskUseCase,
    useFactory: (repo, outbox, audit) =>
      new CompleteHumanTaskUseCase(repo, outbox, audit),
    inject: [
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: WorkerHeartbeatUseCase,
    useFactory: (repo) => new WorkerHeartbeatUseCase(repo),
    inject: [WORKFLOW_REPOSITORY_PORT],
  },
  {
    provide: ExecuteClaimedStepUseCase,
    useFactory: (handlers, complete, fail, repo, outbox, audit) =>
      new ExecuteClaimedStepUseCase(
        handlers,
        complete,
        fail,
        repo,
        outbox,
        audit,
      ),
    inject: [
      WORKFLOW_HANDLER_REGISTRY,
      CompleteStepUseCase,
      FailStepUseCase,
      WORKFLOW_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },

  // =========================================================================
  // P7.7 — Keycloak Topology Provisioning & Identity Infrastructure
  // =========================================================================
  {
    // Real Keycloak admin adapter (service-account OAuth2 client_credentials,
    // TLS, SSRF origin guard, idempotent reconcile-before-create).
    provide: KEYCLOAK_PROVIDER_PORT,
    useFactory: (secrets, config: EnvironmentConfig) =>
      new HttpKeycloakAdminAdapter({
        secrets,
        reservedRealms: [config.EDGE_KEYCLOAK_ADMIN_REALM],
      }),
    inject: [SECRETS_PROVIDER_PORT, APP_CONFIG],
  },
  {
    provide: ListKeycloakUseCase,
    useFactory: (repo) => new ListKeycloakUseCase(repo),
    inject: [KEYCLOAK_REPOSITORY_PORT],
  },
  {
    provide: RegisterKeycloakServerUseCase,
    useFactory: (repo, outbox, audit, secrets) =>
      new RegisterKeycloakServerUseCase(repo, outbox, audit, secrets),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      SECRETS_PROVIDER_PORT,
    ],
  },
  {
    provide: DiscoverKeycloakCapabilitiesUseCase,
    useFactory: (repo, provider, outbox, audit) =>
      new DiscoverKeycloakCapabilitiesUseCase(repo, provider, outbox, audit),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      KEYCLOAK_PROVIDER_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateKeycloakTopologyUseCase,
    useFactory: (repo, auth, placement, outbox, audit) =>
      new CreateKeycloakTopologyUseCase(repo, auth, placement, outbox, audit),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      WORKFLOW_PLACEMENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionKeycloakTopologyStatusUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionKeycloakTopologyStatusUseCase(repo, outbox, audit),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestKeycloakProvisioningUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      placement,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestKeycloakProvisioningUseCase(
        repo,
        wfRepo,
        auth,
        placement,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      WORKFLOW_PLACEMENT_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: LaunchTopologyWorkflowUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new LaunchTopologyWorkflowUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: ProvisionKeycloakRealmUseCase,
    useFactory: (repo, provider, secrets) =>
      new ProvisionKeycloakRealmUseCase(repo, provider, secrets),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      KEYCLOAK_PROVIDER_PORT,
      SECRETS_PROVIDER_PORT,
    ],
  },
  {
    // Live executor: bridges P7.4 handlers → P7.7 use cases + REAL Keycloak API.
    // P7.1 authorization + P7.4 lease validation are injected as authoritative
    // dependencies (fail-closed when either is missing).
    provide: KEYCLOAK_LIVE_EXECUTOR,
    useFactory: (
      repo,
      wfRepo,
      provider,
      secrets,
      discover,
      createTopology,
      auth,
    ) =>
      createLiveKeycloakExecutor({
        repo,
        provider,
        secrets,
        discoverCapabilities: discover,
        createTopology,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
      }),
    inject: [
      KEYCLOAK_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      KEYCLOAK_PROVIDER_PORT,
      SECRETS_PROVIDER_PORT,
      DiscoverKeycloakCapabilitiesUseCase,
      CreateKeycloakTopologyUseCase,
      WORKFLOW_AUTHORIZATION_PORT,
    ],
  },
  // =========================================================================
  // P7.8 — Configuration & Entitlement Deployment
  // =========================================================================
  {
    provide: ListConfigurationUseCase,
    useFactory: (repo) => new ListConfigurationUseCase(repo),
    inject: [P78_CONFIGURATION_REPOSITORY_PORT],
  },
  {
    provide: CreateConfigurationSchemaUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateConfigurationSchemaUseCase(repo, outbox, audit),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateConfigurationTemplateUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateConfigurationTemplateUseCase(repo, outbox, audit),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PublishConfigurationTemplateUseCase,
    useFactory: (repo, outbox, audit) =>
      new PublishConfigurationTemplateUseCase(repo, outbox, audit),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateConfigurationBundleUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateConfigurationBundleUseCase(repo, outbox, audit),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PublishConfigurationBundleUseCase,
    useFactory: (repo, outbox, audit) =>
      new PublishConfigurationBundleUseCase(repo, outbox, audit),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: AssignTenantConfigurationUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new AssignTenantConfigurationUseCase(repo, auth, outbox, audit),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestConfigurationDeploymentUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestConfigurationDeploymentUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestConfigurationRollbackUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestConfigurationRollbackUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestConfigurationReconcileUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestConfigurationReconcileUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: CONFIGURATION_LIVE_EXECUTOR,
    useFactory: (repo, wfRepo, auth, secrets, bb: ControlV1BusinessBackendClient, db: ControlPlaneDatabaseService, subscriptions) =>
      createLiveConfigurationExecutor({
        repo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
        secrets,
        remote: bb.isConfigured() ? new ControlV1ConfigurationRemoteAdapter(bb) : null,
        entitlements: new PgTenantProvisioningLookups(() => db.getPool(), subscriptions),
      }),
    inject: [
      P78_CONFIGURATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      SECRETS_PROVIDER_PORT,
      CONTROL_V1_BB_CLIENT_PORT,
      ControlPlaneDatabaseService,
      SUBSCRIPTION_REPOSITORY_PORT,
    ],
  },
  // =========================================================================
  // P7.9 — Vertical Experience Provisioning
  // =========================================================================
  {
    provide: ListExperienceUseCase,
    useFactory: (repo) => new ListExperienceUseCase(repo),
    inject: [EXPERIENCE_REPOSITORY_PORT],
  },
  {
    provide: CreateExperienceProfileUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateExperienceProfileUseCase(repo, outbox, audit),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PublishExperienceProfileUseCase,
    useFactory: (repo, outbox, audit) =>
      new PublishExperienceProfileUseCase(repo, outbox, audit),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateExperienceApplicationUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateExperienceApplicationUseCase(repo, outbox, audit),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateExperienceApplicationUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateExperienceApplicationUseCase(repo, outbox, audit),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PublishExperienceApplicationUseCase,
    useFactory: (repo, outbox, audit) =>
      new PublishExperienceApplicationUseCase(repo, outbox, audit),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: AssignTenantExperienceUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new AssignTenantExperienceUseCase(repo, auth, outbox, audit),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: BindExperienceDomainUseCase,
    useFactory: (repo, outbox, audit) =>
      new BindExperienceDomainUseCase(repo, outbox, audit),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestExperienceProvisionUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestExperienceProvisionUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestExperienceDeactivateUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestExperienceDeactivateUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: EXPERIENCE_LIVE_EXECUTOR,
    useFactory: (repo, wfRepo, auth, secrets, keycloak) =>
      createLiveExperienceExecutor({
        repo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
        secrets,
        keycloak,
      }),
    inject: [
      EXPERIENCE_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      SECRETS_PROVIDER_PORT,
      KEYCLOAK_REPOSITORY_PORT,
    ],
  },
  // =========================================================================
  // P7.10 — Technical Readiness & Activation Gate
  // =========================================================================
  {
    provide: ListActivationUseCase,
    useFactory: (repo) => new ListActivationUseCase(repo),
    inject: [ACTIVATION_REPOSITORY_PORT],
  },
  {
    provide: CreateReadinessEvaluationUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new CreateReadinessEvaluationUseCase(repo, auth, outbox, audit),
    inject: [
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateActivationRecordUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new CreateActivationRecordUseCase(repo, auth, outbox, audit),
    inject: [
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestReadinessEvaluateUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestReadinessEvaluateUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestTechnicalActivationUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestTechnicalActivationUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: ACTIVATION_LIVE_EXECUTOR,
    useFactory: (
      repo,
      wfRepo,
      auth,
      infra,
      keycloak,
      configuration,
      experience,
      verticalControl,
      subscriptions,
      outbox,
      tenantRuntimeStatus,
      db: ControlPlaneDatabaseService,
    ) =>
      createLiveActivationExecutor({
        repo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
        infrastructure: infra,
        keycloak,
        configuration,
        experience,
        verticalControl,
        subscriptions,
        outbox,
        tenantRuntimeStatus,
        sharedRuntime: new PgTenantProvisioningLookups(() => db.getPool(), subscriptions),
      }),
    inject: [
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      INFRASTRUCTURE_REPOSITORY_PORT,
      KEYCLOAK_REPOSITORY_PORT,
      P78_CONFIGURATION_REPOSITORY_PORT,
      EXPERIENCE_REPOSITORY_PORT,
      VERTICAL_CONTROL_REPOSITORY_PORT,
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      TENANT_RUNTIME_STATUS_PORT,
      ControlPlaneDatabaseService,
    ],
  },
  // =========================================================================
  // P7.11 — Tenant Technical Lifecycle
  // =========================================================================
  {
    provide: ListLifecycleUseCase,
    useFactory: (repo) => new ListLifecycleUseCase(repo),
    inject: [LIFECYCLE_REPOSITORY_PORT],
  },
  {
    provide: CreateLifecycleRecordUseCase,
    useFactory: (repo, activationRepo, auth, outbox, audit) =>
      new CreateLifecycleRecordUseCase(
        repo,
        activationRepo,
        auth,
        outbox,
        audit,
      ),
    inject: [
      LIFECYCLE_REPOSITORY_PORT,
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestLifecycleSuspendUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestLifecycleSuspendUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      LIFECYCLE_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestLifecycleResumeUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestLifecycleResumeUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      LIFECYCLE_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestLifecycleDeprovisionUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestLifecycleDeprovisionUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      LIFECYCLE_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: LIFECYCLE_LIVE_EXECUTOR,
    useFactory: (repo, activationRepo, wfRepo, auth) =>
      createLiveLifecycleExecutor({
        repo,
        activationRepo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
      }),
    inject: [
      LIFECYCLE_REPOSITORY_PORT,
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
    ],
  },
  // =========================================================================
  // P7.12 — Onboarding Operations
  // =========================================================================
  {
    provide: ListOnboardingUseCase,
    useFactory: (repo) => new ListOnboardingUseCase(repo),
    inject: [ONBOARDING_REPOSITORY_PORT],
  },
  {
    provide: CreateOnboardingTemplateUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateOnboardingTemplateUseCase(repo, outbox, audit),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PublishOnboardingTemplateUseCase,
    useFactory: (repo, outbox, audit) =>
      new PublishOnboardingTemplateUseCase(repo, outbox, audit),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateOnboardingJourneyUseCase,
    useFactory: (repo, activationRepo, auth, outbox, audit) =>
      new CreateOnboardingJourneyUseCase(
        repo,
        activationRepo,
        auth,
        outbox,
        audit,
      ),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestOnboardingStartUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestOnboardingStartUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestOnboardingAdvanceUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestOnboardingAdvanceUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestOnboardingCloseUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestOnboardingCloseUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: DecideOnboardingTaskUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new DecideOnboardingTaskUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: ONBOARDING_LIVE_EXECUTOR,
    useFactory: (repo, activationRepo, wfRepo, auth) =>
      createLiveOnboardingExecutor({
        repo,
        activationRepo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
      }),
    inject: [
      ONBOARDING_REPOSITORY_PORT,
      ACTIVATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
    ],
  },
  // =========================================================================
  // P7.13 — Reconciliation & Operational Governance (9th live executor)
  // =========================================================================
  {
    provide: ListReconciliationUseCase,
    useFactory: (repo) => new ListReconciliationUseCase(repo),
    inject: [RECONCILIATION_REPOSITORY_PORT],
  },
  {
    provide: CreateReconciliationPolicyUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateReconciliationPolicyUseCase(repo, outbox, audit),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateReconciliationRunUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new CreateReconciliationRunUseCase(repo, auth, outbox, audit),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestReconciliationObserveUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestReconciliationObserveUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestReconciliationRemediateUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestReconciliationRemediateUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: ApproveReconciliationRemediationUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new ApproveReconciliationRemediationUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: CreateReconciliationWaiverUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateReconciliationWaiverUseCase(repo, outbox, audit),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: QuarantineReconciliationFindingUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new QuarantineReconciliationFindingUseCase(repo, auth, outbox, audit),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RECONCILIATION_LIVE_EXECUTOR,
    useFactory: (repo, wfRepo, auth) =>
      createLiveReconciliationExecutor({
        repo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
      }),
    inject: [
      RECONCILIATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
    ],
  },
  // =========================================================================
  // P7.14 — Connectivity Agent & Edge Agent Registry (10th live executor)
  // =========================================================================
  {
    provide: ListConnectivityAgentsUseCase,
    useFactory: (repo) => new ListConnectivityAgentsUseCase(repo),
    inject: [CONNECTIVITY_AGENT_REPOSITORY_PORT],
  },
  {
    provide: CreateConnectivityAgentUseCase,
    useFactory: (repo, auth, outbox, audit) =>
      new CreateConnectivityAgentUseCase(repo, auth, outbox, audit),
    inject: [
      CONNECTIVITY_AGENT_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestConnectivityAgentRegisterUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestConnectivityAgentRegisterUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      CONNECTIVITY_AGENT_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestConnectivityAgentCommandUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestConnectivityAgentCommandUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      CONNECTIVITY_AGENT_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestConnectivityAgentRevokeUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestConnectivityAgentRevokeUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      CONNECTIVITY_AGENT_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: AGENT_LIVE_EXECUTOR,
    useFactory: (repo, wfRepo, auth) =>
      createLiveConnectivityAgentExecutor({
        repo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
      }),
    inject: [
      CONNECTIVITY_AGENT_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
    ],
  },
  // =========================================================================
  // P7.15 — Production Certification & Evidence Pack (11th live executor)
  // =========================================================================
  {
    provide: ListCertificationUseCase,
    useFactory: (repo) => new ListCertificationUseCase(repo),
    inject: [CERTIFICATION_REPOSITORY_PORT],
  },
  {
    provide: CreateCertificationPackageUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateCertificationPackageUseCase(repo, outbox, audit),
    inject: [
      CERTIFICATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: AttachCertificationEvidenceUseCase,
    useFactory: (repo, outbox, audit) =>
      new AttachCertificationEvidenceUseCase(repo, outbox, audit),
    inject: [
      CERTIFICATION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestCertificationAssembleUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestCertificationAssembleUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      CERTIFICATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestCertificationCertifyUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestCertificationCertifyUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      CERTIFICATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: RequestCertificationRevokeUseCase,
    useFactory: (
      repo,
      wfRepo,
      auth,
      outbox,
      audit,
      createInstance,
      startWorkflow,
    ) =>
      new RequestCertificationRevokeUseCase(
        repo,
        wfRepo,
        auth,
        outbox,
        audit,
        createInstance,
        startWorkflow,
      ),
    inject: [
      CERTIFICATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
    ],
  },
  {
    provide: CERTIFICATION_LIVE_EXECUTOR,
    useFactory: (repo, wfRepo, auth) =>
      createLiveCertificationExecutor({
        repo,
        authorization: auth,
        lease: new RepositoryWorkflowLeaseValidator((stepId) =>
          wfRepo.getStep(stepId),
        ),
      }),
    inject: [
      CERTIFICATION_REPOSITORY_PORT,
      WORKFLOW_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
    ],
  },
  {
    provide: WORKFLOW_HANDLER_REGISTRY,
    useFactory: (
      pci,
      infra,
      keycloak,
      configuration,
      experience,
      activation,
      lifecycle,
      onboarding,
      reconciliation,
      agent,
      certification,
    ) =>
      new WorkflowHandlerRegistry(
        pci,
        infra,
        keycloak,
        configuration,
        experience,
        activation,
        lifecycle,
        onboarding,
        reconciliation,
        agent,
        certification,
      ),
    inject: [
      VERTICAL_CONTROL_LIVE_EXECUTOR,
      INFRASTRUCTURE_LIVE_EXECUTOR,
      KEYCLOAK_LIVE_EXECUTOR,
      CONFIGURATION_LIVE_EXECUTOR,
      EXPERIENCE_LIVE_EXECUTOR,
      ACTIVATION_LIVE_EXECUTOR,
      LIFECYCLE_LIVE_EXECUTOR,
      ONBOARDING_LIVE_EXECUTOR,
      RECONCILIATION_LIVE_EXECUTOR,
      AGENT_LIVE_EXECUTOR,
      CERTIFICATION_LIVE_EXECUTOR,
    ],
  },
  // --- P8 Advanced tenant management & governance --------------------------------
  {
    provide: TENANT_TECHNICAL_LIFECYCLE_BRIDGE_PORT,
    useClass: P7TenantTechnicalLifecycleBridge,
  },
  {
    provide: ResolveOperatorTenantAccessUseCase,
    useFactory: (repo) => new ResolveOperatorTenantAccessUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: ListTenantsUseCase,
    useFactory: (repo) => new ListTenantsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: GetTenantUseCase,
    useFactory: (repo) => new GetTenantUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: GetTenant360UseCase,
    useFactory: (repo) => new GetTenant360UseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: GetPortfolioAnalyticsUseCase,
    useFactory: (repo) => new GetPortfolioAnalyticsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: RegisterTenantUseCase,
    useFactory: (repo, outbox, audit) =>
      new RegisterTenantUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: SyncTenantsFromP7UseCase,
    useFactory: (repo) => new SyncTenantsFromP7UseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: UpdateTenantMetadataUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateTenantMetadataUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: AssignTenantOwnerUseCase,
    useFactory: (repo, outbox, audit) =>
      new AssignTenantOwnerUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ManageTenantTagsUseCase,
    useFactory: (repo) => new ManageTenantTagsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: AddTenantNoteUseCase,
    useFactory: (repo) => new AddTenantNoteUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: RequestLifecycleActionUseCase,
    useFactory: (repo, outbox, audit) =>
      new RequestLifecycleActionUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveLifecycleActionUseCase,
    useFactory: (repo, outbox, audit, bridge) =>
      new ApproveLifecycleActionUseCase(repo, outbox, audit, bridge),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
      TENANT_TECHNICAL_LIFECYCLE_BRIDGE_PORT,
    ],
  },
  {
    provide: RejectLifecycleActionUseCase,
    useFactory: (repo, outbox, audit) =>
      new RejectLifecycleActionUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestExceptionUseCase,
    useFactory: (repo, outbox, audit) =>
      new RequestExceptionUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveExceptionUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveExceptionUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RevokeExceptionUseCase,
    useFactory: (repo, outbox, audit) =>
      new RevokeExceptionUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ExpireExceptionsUseCase,
    useFactory: (repo) => new ExpireExceptionsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: TenantRunReconciliationUseCase,
    useFactory: (repo, outbox, audit) =>
      new TenantRunReconciliationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListFindingsUseCase,
    useFactory: (repo) => new ListFindingsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: ListActivityUseCase,
    useFactory: (repo) => new ListActivityUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: ListLifecycleRequestsUseCase,
    useFactory: (repo) => new ListLifecycleRequestsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: ListExceptionsUseCase,
    useFactory: (repo) => new ListExceptionsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: RequestMigrationUseCase,
    useFactory: (repo, outbox, audit) =>
      new RequestMigrationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveMigrationUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveMigrationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RejectMigrationUseCase,
    useFactory: (repo, outbox, audit) =>
      new RejectMigrationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListMigrationRequestsUseCase,
    useFactory: (repo) => new ListMigrationRequestsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: TenantManagementRequestRecoveryUseCase,
    useFactory: (repo, outbox, audit) =>
      new TenantManagementRequestRecoveryUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveRecoveryUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveRecoveryUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RejectRecoveryUseCase,
    useFactory: (repo, outbox, audit) =>
      new RejectRecoveryUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListRecoveryRequestsUseCase,
    useFactory: (repo) => new ListRecoveryRequestsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: RequestTerminationUseCase,
    useFactory: (repo, outbox, audit) =>
      new RequestTerminationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveTerminationUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveTerminationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RejectTerminationUseCase,
    useFactory: (repo, outbox, audit) =>
      new RejectTerminationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListTerminationRequestsUseCase,
    useFactory: (repo) => new ListTerminationRequestsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: ExportTenantsUseCase,
    useFactory: (repo, outbox, audit) =>
      new ExportTenantsUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PreviewBulkOperationUseCase,
    useFactory: (repo) => new PreviewBulkOperationUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: ExecuteBulkOperationUseCase,
    useFactory: (repo, outbox, audit) =>
      new ExecuteBulkOperationUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListBulkOperationsUseCase,
    useFactory: (repo) => new ListBulkOperationsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: RecordHealthSnapshotUseCase,
    useFactory: (repo, outbox, audit) =>
      new RecordHealthSnapshotUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListHealthSnapshotsUseCase,
    useFactory: (repo) => new ListHealthSnapshotsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: EvaluateTenantRiskUseCase,
    useFactory: (repo, outbox, audit) =>
      new EvaluateTenantRiskUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListRiskAssessmentsUseCase,
    useFactory: (repo) => new ListRiskAssessmentsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: UpdateTenantPoliciesUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateTenantPoliciesUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestLegalHoldChangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new RequestLegalHoldChangeUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveLegalHoldChangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveLegalHoldChangeUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RejectLegalHoldChangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new RejectLegalHoldChangeUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListLegalHoldChangeRequestsUseCase,
    useFactory: (repo) => new ListLegalHoldChangeRequestsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: AuthorizeTenantDeprovisionUseCase,
    useFactory: (repo, outbox, audit) =>
      new AuthorizeTenantDeprovisionUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateLegalHoldUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateLegalHoldUseCase(repo, outbox, audit),
    inject: [
      TENANT_MANAGEMENT_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListTenantReconciliationRunsUseCase,
    useFactory: (repo) => new ListTenantReconciliationRunsUseCase(repo),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT],
  },
  {
    provide: AcknowledgeFindingUseCase,
    useFactory: (repo, audit) => new AcknowledgeFindingUseCase(repo, audit),
    inject: [TENANT_MANAGEMENT_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  // --- P9 Platform operations — service catalog --------------------------------
  {
    provide: ListPlatformServicesUseCase,
    useFactory: (repo) => new ListPlatformServicesUseCase(repo),
    inject: [SERVICE_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: GetPlatformServiceUseCase,
    useFactory: (repo) => new GetPlatformServiceUseCase(repo),
    inject: [SERVICE_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: RegisterPlatformServiceUseCase,
    useFactory: (repo, outbox, audit) =>
      new RegisterPlatformServiceUseCase(repo, outbox, audit),
    inject: [
      SERVICE_CATALOG_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdatePlatformServiceUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdatePlatformServiceUseCase(repo, outbox, audit),
    inject: [
      SERVICE_CATALOG_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: AddServiceDependencyUseCase,
    useFactory: (repo, outbox, audit) =>
      new AddServiceDependencyUseCase(repo, outbox, audit),
    inject: [
      SERVICE_CATALOG_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RemoveServiceDependencyUseCase,
    useFactory: (repo, outbox, audit) =>
      new RemoveServiceDependencyUseCase(repo, outbox, audit),
    inject: [
      SERVICE_CATALOG_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  // --- P9.2–P9.11 Platform operations core -------------------------------------
  {
    provide: GetOperationsOverviewUseCase,
    useFactory: (repo) => new GetOperationsOverviewUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListAlertsUseCase,
    useFactory: (repo) => new ListAlertsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListIncidentsUseCase,
    useFactory: (repo) => new ListIncidentsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: GetIncidentUseCase,
    useFactory: (repo) => new GetIncidentUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListChangesUseCase,
    useFactory: (repo) => new ListChangesUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListMaintenanceUseCase,
    useFactory: (repo) => new ListMaintenanceUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListServiceRequestsUseCase,
    useFactory: (repo) => new ListServiceRequestsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListTasksUseCase,
    useFactory: (repo) => new ListTasksUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListOnCallRotationsUseCase,
    useFactory: (repo) => new ListOnCallRotationsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListSlosUseCase,
    useFactory: (repo) => new ListSlosUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListCapacityUseCase,
    useFactory: (repo) => new ListCapacityUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListRunbooksUseCase,
    useFactory: (repo) => new ListRunbooksUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListProblemsUseCase,
    useFactory: (repo) => new ListProblemsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListRecoveryUseCase,
    useFactory: (repo) => new ListRecoveryUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListStatusPublicationsUseCase,
    useFactory: (repo) => new ListStatusPublicationsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListStatusComponentsUseCase,
    useFactory: (repo) => new ListStatusComponentsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListRisksUseCase,
    useFactory: (repo) => new ListRisksUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListOperationalExceptionsUseCase,
    useFactory: (repo) => new ListOperationalExceptionsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListAutomationsUseCase,
    useFactory: (repo) => new ListAutomationsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: RecordServiceHealthSnapshotUseCase,
    useFactory: (repo, outbox, audit) =>
      new RecordServiceHealthSnapshotUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: IngestOperationalAlertUseCase,
    useFactory: (repo, outbox, audit) =>
      new IngestOperationalAlertUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: AcknowledgeAlertUseCase,
    useFactory: (repo, outbox, audit) =>
      new AcknowledgeAlertUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ResolveAlertUseCase,
    useFactory: (repo, outbox, audit) =>
      new ResolveAlertUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateIncidentUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateIncidentUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionIncidentUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionIncidentUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: DeclareMajorIncidentUseCase,
    useFactory: (repo, outbox, audit) =>
      new DeclareMajorIncidentUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateProblemUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateProblemUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ConfirmProblemRootCauseUseCase,
    useFactory: (repo, outbox, audit) =>
      new ConfirmProblemRootCauseUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: LinkProblemIncidentUseCase,
    useFactory: (repo, outbox, audit) =>
      new LinkProblemIncidentUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateChangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateChangeUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: SubmitChangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new SubmitChangeUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveChangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveChangeUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RejectChangeUseCase,
    useFactory: (repo, outbox, audit) =>
      new RejectChangeUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ScheduleMaintenanceUseCase,
    useFactory: (repo, outbox, audit) =>
      new ScheduleMaintenanceUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateServiceRequestUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateServiceRequestUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateOperationalTaskUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateOperationalTaskUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateOnCallRotationUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateOnCallRotationUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateSloUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateSloUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RecordSloMeasurementUseCase,
    useFactory: (repo, outbox, audit) =>
      new RecordSloMeasurementUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RecordCapacityMeasurementUseCase,
    useFactory: (repo, outbox, audit) =>
      new RecordCapacityMeasurementUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: OperationsRequestRecoveryUseCase,
    useFactory: (repo, outbox, audit) =>
      new OperationsRequestRecoveryUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: VerifyRecoveryUseCase,
    useFactory: (repo, outbox, audit) =>
      new VerifyRecoveryUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateRunbookUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateRunbookUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: PublishStatusUpdateUseCase,
    useFactory: (repo, outbox, audit) =>
      new PublishStatusUpdateUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveStatusPublicationUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveStatusPublicationUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateOperationalRiskUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateOperationalRiskUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateOperationalExceptionUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateOperationalExceptionUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: FlagExpiredExceptionsUseCase,
    useFactory: (repo, outbox, audit) =>
      new FlagExpiredExceptionsUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateAutomationUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateAutomationUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RequestAutomationExecutionUseCase,
    useFactory: (repo, outbox, audit) =>
      new RequestAutomationExecutionUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ApproveAutomationExecutionUseCase,
    useFactory: (repo, outbox, audit) =>
      new ApproveAutomationExecutionUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ExecuteAutomationUseCase,
    useFactory: (repo, outbox, audit) =>
      new ExecuteAutomationUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RecordNotificationDeliveryUseCase,
    useFactory: (repo, outbox, audit) =>
      new RecordNotificationDeliveryUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: UpdateNotificationDeliveryStatusUseCase,
    useFactory: (repo, outbox, audit) =>
      new UpdateNotificationDeliveryStatusUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListNotificationDeliveriesUseCase,
    useFactory: (repo) => new ListNotificationDeliveriesUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: CreateReleaseUseCase,
    useFactory: (repo, outbox, audit) =>
      new CreateReleaseUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: TransitionReleaseUseCase,
    useFactory: (repo, outbox, audit) =>
      new TransitionReleaseUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListReleasesUseCase,
    useFactory: (repo) => new ListReleasesUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ConnectMonitoringSourceUseCase,
    useFactory: (repo, outbox, audit) =>
      new ConnectMonitoringSourceUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: RecordMonitoringProbeResultUseCase,
    useFactory: (repo, outbox, audit) =>
      new RecordMonitoringProbeResultUseCase(repo, outbox, audit),
    inject: [
      SERVICE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      AUDIT_EVENT_REPOSITORY_PORT,
    ],
  },
  {
    provide: ListMonitoringProbeResultsUseCase,
    useFactory: (repo) => new ListMonitoringProbeResultsUseCase(repo),
    inject: [SERVICE_OPERATIONS_REPOSITORY_PORT],
  },
  // P10 — Acquisition CX
  AcquisitionPublicRateLimiter,
  {
    provide: CreateVerticalPresentationUseCase,
    useFactory: (repo, outbox) =>
      new CreateVerticalPresentationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: CreateVerticalContentVersionUseCase,
    useFactory: (repo, outbox) =>
      new CreateVerticalContentVersionUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: PublishVerticalContentUseCase,
    useFactory: (repo, outbox) =>
      new PublishVerticalContentUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListPublicVerticalDiscoveryUseCase,
    useFactory: (repo, catalogs) =>
      new ListPublicVerticalDiscoveryUseCase(repo, catalogs),
    inject: [ACQUISITION_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: GetPublicVerticalPageUseCase,
    useFactory: (repo, catalogs) =>
      new GetPublicVerticalPageUseCase(repo, catalogs),
    inject: [ACQUISITION_REPOSITORY_PORT, VERTICAL_CATALOG_REPOSITORY_PORT],
  },
  {
    provide: CreateSegmentPresentationUseCase,
    useFactory: (repo, outbox) =>
      new CreateSegmentPresentationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: GetPlanContentUseCase,
    useFactory: (repo, commercial) => new GetPlanContentUseCase(repo, commercial),
    inject: [ACQUISITION_REPOSITORY_PORT, COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: SavePlanContentUseCase,
    useFactory: (repo, commercial) => new SavePlanContentUseCase(repo, commercial),
    inject: [ACQUISITION_REPOSITORY_PORT, COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: CreatePlanPresentationUseCase,
    useFactory: (repo, outbox) =>
      new CreatePlanPresentationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: PublishPlanPresentationUseCase,
    useFactory: (repo, commercial, outbox) =>
      new PublishPlanPresentationUseCase(repo, commercial, outbox),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      COMMERCIAL_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListPlanPresentationsUseCase,
    useFactory: (repo) => new ListPlanPresentationsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListVerticalPresentationsUseCase,
    useFactory: (repo) => new ListVerticalPresentationsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListSegmentPresentationsUseCase,
    useFactory: (repo) => new ListSegmentPresentationsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListLeadsUseCase,
    useFactory: (repo) => new ListLeadsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListFormSchemasUseCase,
    useFactory: (repo) => new ListFormSchemasUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListFormPublicationsUseCase,
    useFactory: (repo) => new ListFormPublicationsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: UpdateFormPublicationUseCase,
    useFactory: (repo, outbox) =>
      new UpdateFormPublicationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListApplicationsUseCase,
    useFactory: (repo) => new ListApplicationsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: GetJourneyByApplicationUseCase,
    useFactory: (repo) => new GetJourneyByApplicationUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: GetPublicFormBySlugUseCase,
    useFactory: (repo) => new GetPublicFormBySlugUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: CreateProspectUseCase,
    useFactory: (repo, outbox) => new CreateProspectUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: TransitionProspectUseCase,
    useFactory: (repo, outbox) => new TransitionProspectUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: ListProspectsUseCase,
    useFactory: (repo) => new ListProspectsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: IssueAcquisitionChallengeUseCase,
    useFactory: () => new IssueAcquisitionChallengeUseCase(),
    inject: [],
  },
  {
    provide: CaptureAcquisitionLeadUseCase,
    useFactory: (repo, outbox) =>
      new CaptureAcquisitionLeadUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: PromoteLeadUseCase,
    useFactory: (repo, outbox) => new PromoteLeadUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: PublicSubmitApplicationUseCase,
    useFactory: (form, lead, promote, draft, answers, submit) =>
      new PublicSubmitApplicationUseCase(
        form,
        lead,
        promote,
        draft,
        answers,
        submit,
      ),
    inject: [
      GetPublicFormBySlugUseCase,
      CaptureAcquisitionLeadUseCase,
      PromoteLeadUseCase,
      CreateApplicationDraftUseCase,
      SaveApplicationAnswersUseCase,
      SubmitApplicationUseCase,
    ],
  },
  {
    provide: PublicCreateCheckoutUseCase,
    useFactory: (repo, checkout, lead, promote) =>
      new PublicCreateCheckoutUseCase(repo, checkout, lead, promote),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      CreateCheckoutSessionUseCase,
      CaptureAcquisitionLeadUseCase,
      PromoteLeadUseCase,
    ],
  },
  {
    provide: ListPublicSegmentPresentationsUseCase,
    useFactory: (repo) => new ListPublicSegmentPresentationsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: GetPublicEcosystemBundleUseCase,
    useFactory: (profiles, catalogs, compatibilities, experience, commercial) =>
      new GetPublicEcosystemBundleUseCase(
        profiles,
        catalogs,
        compatibilities,
        experience,
        commercial,
      ),
    inject: [
      PROFILE_REPOSITORY_PORT,
      VERTICAL_CATALOG_REPOSITORY_PORT,
      COMPATIBILITY_REPOSITORY_PORT,
      EXPERIENCE_REPOSITORY_PORT,
      COMMERCIAL_REPOSITORY_PORT,
    ],
  },
  {
    provide: GetPublicGetStartedCatalogUseCase,
    useFactory: (ecosystem) => new GetPublicGetStartedCatalogUseCase(ecosystem),
    inject: [GetPublicEcosystemBundleUseCase],
  },
  {
    provide: GetPublicPricingUseCase,
    useFactory: (commercial, billing) => new GetPublicPricingUseCase(commercial, billing),
    inject: [COMMERCIAL_REPOSITORY_PORT, BILLING_REPOSITORY_PORT],
  },
  {
    provide: CreateFormSchemaUseCase,
    useFactory: (repo, outbox, catalogs) =>
      new CreateFormSchemaUseCase(repo, outbox, catalogs),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      VERTICAL_CATALOG_REPOSITORY_PORT,
    ],
  },
  {
    provide: InstantiateVerticalAcquisitionFormUseCase,
    useFactory: (repo, outbox, catalogs) =>
      new InstantiateVerticalAcquisitionFormUseCase(repo, outbox, catalogs),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      VERTICAL_CATALOG_REPOSITORY_PORT,
    ],
  },
  {
    provide: CreateFormVersionUseCase,
    useFactory: (repo, outbox) => new CreateFormVersionUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: PublishFormVersionUseCase,
    useFactory: (repo, outbox, catalogs) =>
      new PublishFormVersionUseCase(repo, outbox, catalogs),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      VERTICAL_CATALOG_REPOSITORY_PORT,
    ],
  },
  {
    provide: GetPublishedFormForVerticalUseCase,
    useFactory: (repo) => new GetPublishedFormForVerticalUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: CreateDocumentRequirementUseCase,
    useFactory: (repo, outbox) =>
      new CreateDocumentRequirementUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: RegisterDocumentUploadUseCase,
    useFactory: (repo, outbox, storage) =>
      new RegisterDocumentUploadUseCase(repo, outbox, storage),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      ACQUISITION_DOCUMENT_STORAGE_PORT,
    ],
  },
  {
    provide: ListDocumentReferencesUseCase,
    useFactory: (repo) => new ListDocumentReferencesUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListQuoteRequestsUseCase,
    useFactory: (repo) => new ListQuoteRequestsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ReviewDocumentUseCase,
    useFactory: (repo, outbox) => new ReviewDocumentUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: StartQualificationUseCase,
    useFactory: (repo, outbox) => new StartQualificationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: DecideQualificationUseCase,
    useFactory: (repo, outbox) => new DecideQualificationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: CreateQuoteRequestUseCase,
    useFactory: (repo, outbox) => new CreateQuoteRequestUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: AttachQuoteReferenceUseCase,
    useFactory: (repo, outbox) => new AttachQuoteReferenceUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: AcceptQuoteUseCase,
    useFactory: (repo, outbox) => new AcceptQuoteUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: CreateApplicationDraftUseCase,
    useFactory: (repo, outbox) =>
      new CreateApplicationDraftUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: SaveApplicationAnswersUseCase,
    useFactory: (repo, outbox) =>
      new SaveApplicationAnswersUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: SubmitApplicationUseCase,
    useFactory: (repo, outbox) => new SubmitApplicationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: TransitionApplicationReviewUseCase,
    useFactory: (repo, outbox) =>
      new TransitionApplicationReviewUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: RequestMissingInformationUseCase,
    useFactory: (repo, outbox) =>
      new RequestMissingInformationUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: CreateCheckoutSessionUseCase,
    useFactory: (repo, outbox) =>
      new CreateCheckoutSessionUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: GetCheckoutSessionUseCase,
    useFactory: (repo) => new GetCheckoutSessionUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: GetPublicCheckoutSessionUseCase,
    useFactory: (repo) => new GetPublicCheckoutSessionUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListCheckoutSessionsUseCase,
    useFactory: (repo) => new ListCheckoutSessionsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: ListSubscriptionHandoffsUseCase,
    useFactory: (repo) => new ListSubscriptionHandoffsUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: AttachPaymentReferenceUseCase,
    useFactory: (repo, outbox) =>
      new AttachPaymentReferenceUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: InitiateAcquisitionPaymentUseCase,
    useFactory: (repo, createPaymentIntent, attachPayment, outbox) =>
      new InitiateAcquisitionPaymentUseCase(
        repo,
        createPaymentIntent,
        attachPayment,
        outbox,
      ),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      CreatePaymentIntentUseCase,
      AttachPaymentReferenceUseCase,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RecordPaymentResultUseCase,
    useFactory: (repo, outbox) => new RecordPaymentResultUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: RequestSubscriptionHandoffUseCase,
    useFactory: (repo, outbox) =>
      new RequestSubscriptionHandoffUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: CompleteSubscriptionHandoffUseCase,
    useFactory: (repo, outbox) =>
      new CompleteSubscriptionHandoffUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: RevalidatePlanBeforeCheckoutUseCase,
    useFactory: (repo, commercial) =>
      new RevalidatePlanBeforeCheckoutUseCase(repo, commercial),
    inject: [ACQUISITION_REPOSITORY_PORT, COMMERCIAL_REPOSITORY_PORT],
  },
  {
    provide: GetOrCreateJourneyInstanceUseCase,
    useFactory: (repo, outbox) =>
      new GetOrCreateJourneyInstanceUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: AdvanceJourneyUseCase,
    useFactory: (repo, outbox) => new AdvanceJourneyUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: TENANT_RUNTIME_STATUS_PORT,
    useFactory: (
      config: EnvironmentConfig,
      bbClient: ControlV1BusinessBackendClient,
    ) => new ResolvingTenantRuntimeStatusAdapter(config, bbClient),
    inject: [APP_CONFIG, CONTROL_V1_BB_CLIENT_PORT],
  },
  {
    provide: GetCustomerPortalSnapshotUseCase,
    useFactory: (repo, tenantRuntime) =>
      new GetCustomerPortalSnapshotUseCase(repo, tenantRuntime),
    inject: [ACQUISITION_REPOSITORY_PORT, TENANT_RUNTIME_STATUS_PORT],
  },
  {
    provide: ACQUISITION_NOTIFICATION_PORT,
    useFactory: (outbox) => new AcquisitionNotificationAdapter(outbox),
    inject: [ControlPlaneOutboxTransactionService],
  },
  {
    provide: QueueAcquisitionCommunicationUseCase,
    useFactory: (repo, outbox, notifications) =>
      new QueueAcquisitionCommunicationUseCase(repo, outbox, notifications),
    inject: [
      ACQUISITION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      ACQUISITION_NOTIFICATION_PORT,
    ],
  },
  {
    provide: MarkCommunicationStatusUseCase,
    useFactory: (repo, outbox) =>
      new MarkCommunicationStatusUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: RecordAnalyticsEventUseCase,
    useFactory: (repo, outbox) => new RecordAnalyticsEventUseCase(repo, outbox),
    inject: [ACQUISITION_REPOSITORY_PORT, ControlPlaneOutboxTransactionService],
  },
  {
    provide: GetConversionFunnelUseCase,
    useFactory: (repo) => new GetConversionFunnelUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  {
    provide: GetAcquisitionOverviewUseCase,
    useFactory: (repo) => new GetAcquisitionOverviewUseCase(repo),
    inject: [ACQUISITION_REPOSITORY_PORT],
  },
  // --- P11.0–P11.1 SaaS Business & Revenue Operations -------------------------
  {
    provide: LiveRevenueProjectionAdapter,
    useFactory: (subs) => new LiveRevenueProjectionAdapter(subs),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    // Prefer live P5 projection (REVENUE_PROJECTION_PORT aliases this same Symbol)
    provide: REVENUE_PROJECTION_INPUT_PORT,
    useExisting: LiveRevenueProjectionAdapter,
  },
  {
    provide: StubRevenueProjectionAdapter,
    useClass: StubRevenueProjectionAdapter,
  },
  {
    provide: P5P6AssuranceAdapter,
    useFactory: (subs, billing) => new P5P6AssuranceAdapter(subs, billing),
    inject: [SUBSCRIPTION_REPOSITORY_PORT, BILLING_REPOSITORY_PORT],
  },
  {
    provide: RegisterMetricDefinitionUseCase,
    useFactory: (repo, outbox) =>
      new RegisterMetricDefinitionUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: PublishMetricDefinitionUseCase,
    useFactory: (repo, outbox) =>
      new PublishMetricDefinitionUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListMetricDefinitionsUseCase,
    useFactory: (repo) => new ListMetricDefinitionsUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: RecordMetricSnapshotUseCase,
    useFactory: (repo, outbox) => new RecordMetricSnapshotUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: GetRevenueOverviewUseCase,
    useFactory: (repo, projection) =>
      new GetRevenueOverviewUseCase(repo, projection),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT, REVENUE_PROJECTION_INPUT_PORT],
  },
  {
    provide: ComputeMrrMovementUseCase,
    useFactory: (repo, projection, outbox) =>
      new ComputeMrrMovementUseCase(repo, projection, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      REVENUE_PROJECTION_INPUT_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ComputeCashRevenueUseCase,
    useFactory: (repo, billing, outbox) =>
      new ComputeCashRevenueUseCase(repo, billing, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      BILLING_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ComputeChurnRatesUseCase,
    useFactory: (repo, outbox) => new ComputeChurnRatesUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: CreateRevenueForecastUseCase,
    useFactory: (repo, outbox) =>
      new CreateRevenueForecastUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListRevenueForecastsUseCase,
    useFactory: (repo) => new ListRevenueForecastsUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: CreateForecastScenarioUseCase,
    useFactory: (repo, outbox) =>
      new CreateForecastScenarioUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: BuildNamedForecastScenariosUseCase,
    useFactory: () => new BuildNamedForecastScenariosUseCase(),
  },
  {
    provide: CreateLeakageCaseUseCase,
    useFactory: (repo, outbox) => new CreateLeakageCaseUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: TransitionLeakageCaseUseCase,
    useFactory: (repo, outbox) =>
      new TransitionLeakageCaseUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: CreateCommissionPlanUseCase,
    useFactory: (repo, outbox) => new CreateCommissionPlanUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: CalculateCommissionUseCase,
    useFactory: (repo, outbox) => new CalculateCommissionUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ApproveCommissionUseCase,
    useFactory: (repo, outbox) => new ApproveCommissionUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: GetRetentionOverviewUseCase,
    useFactory: (repo) => new GetRetentionOverviewUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: RecordRetentionSnapshotUseCase,
    useFactory: (repo, outbox) =>
      new RecordRetentionSnapshotUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RecordVerticalProfitabilitySnapshotUseCase,
    useFactory: (repo, outbox) =>
      new RecordVerticalProfitabilitySnapshotUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RunAssuranceScanUseCase,
    useFactory: (repo, outbox) => new RunAssuranceScanUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: GetBusinessAuditUseCase,
    useFactory: (repo) => new GetBusinessAuditUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: AppendBusinessAuditUseCase,
    useFactory: (repo, outbox) => new AppendBusinessAuditUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: RecordUnitEconomicsSnapshotUseCase,
    useFactory: (repo, outbox) =>
      new RecordUnitEconomicsSnapshotUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: GetRenewalIntelligenceOverviewUseCase,
    useFactory: (subs) => new GetRenewalIntelligenceOverviewUseCase(subs),
    inject: [SUBSCRIPTION_REPOSITORY_PORT],
  },
  {
    provide: CreateBusinessAlertPolicyUseCase,
    useFactory: (repo, outbox) =>
      new CreateBusinessAlertPolicyUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: EvaluateBusinessAlertUseCase,
    useFactory: (repo, outbox) =>
      new EvaluateBusinessAlertUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListCommissionPlansUseCase,
    useFactory: (repo) => new ListCommissionPlansUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: ListBusinessAlertsUseCase,
    useFactory: (repo) => new ListBusinessAlertsUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: AcknowledgeBusinessAlertUseCase,
    useFactory: (repo, outbox) =>
      new AcknowledgeBusinessAlertUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: CreateRevenueTargetUseCase,
    useFactory: (repo, outbox) => new CreateRevenueTargetUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListRevenueTargetsUseCase,
    useFactory: (repo) => new ListRevenueTargetsUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: CreateBusinessDecisionUseCase,
    useFactory: (repo, outbox) =>
      new CreateBusinessDecisionUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: ListBusinessReportsUseCase,
    useFactory: (repo) => new ListBusinessReportsUseCase(repo),
    inject: [REVENUE_OPERATIONS_REPOSITORY_PORT],
  },
  {
    provide: GenerateBusinessReportUseCase,
    useFactory: (repo, outbox) =>
      new GenerateBusinessReportUseCase(repo, outbox),
    inject: [
      REVENUE_OPERATIONS_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
    ],
  },
  {
    provide: GetSiteSettingsUseCase,
    useFactory: (site) => new GetSiteSettingsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteSettingsUseCase,
    useFactory: (site) => new UpsertSiteSettingsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteNavUseCase,
    useFactory: (site) => new ListSiteNavUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteNavItemUseCase,
    useFactory: (site) => new UpsertSiteNavItemUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: DeleteSiteNavItemUseCase,
    useFactory: (site) => new DeleteSiteNavItemUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSitePagesUseCase,
    useFactory: (site) => new ListSitePagesUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: GetSitePageUseCase,
    useFactory: (site) => new GetSitePageUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSitePageUseCase,
    useFactory: (site) => new UpsertSitePageUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteVerticalsUseCase,
    useFactory: (site) => new ListSiteVerticalsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: GetSiteVerticalUseCase,
    useFactory: (site) => new GetSiteVerticalUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteVerticalUseCase,
    useFactory: (site) => new UpsertSiteVerticalUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteIndustriesUseCase,
    useFactory: (site) => new ListSiteIndustriesUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteIndustryUseCase,
    useFactory: (site) => new UpsertSiteIndustryUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteSegmentsUseCase,
    useFactory: (site) => new ListSiteSegmentsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteSegmentUseCase,
    useFactory: (site) => new UpsertSiteSegmentUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteSolutionsUseCase,
    useFactory: (site) => new ListSiteSolutionsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteSolutionUseCase,
    useFactory: (site) => new UpsertSiteSolutionUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteCapabilitiesUseCase,
    useFactory: (site) => new ListSiteCapabilitiesUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteCapabilityUseCase,
    useFactory: (site) => new UpsertSiteCapabilityUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteResourceCategoriesUseCase,
    useFactory: (site) => new ListSiteResourceCategoriesUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteResourceCategoryUseCase,
    useFactory: (site) => new UpsertSiteResourceCategoryUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteResourcesUseCase,
    useFactory: (site) => new ListSiteResourcesUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: GetSiteResourceUseCase,
    useFactory: (site) => new GetSiteResourceUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteResourceUseCase,
    useFactory: (site) => new UpsertSiteResourceUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSitePlanPresentationsUseCase,
    useFactory: (site) => new ListSitePlanPresentationsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSitePlanPresentationUseCase,
    useFactory: (site) => new UpsertSitePlanPresentationUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: GetSitePricingCopyUseCase,
    useFactory: (site) => new GetSitePricingCopyUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSitePricingCopyUseCase,
    useFactory: (site) => new UpsertSitePricingCopyUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteMediaUseCase,
    useFactory: (site) => new ListSiteMediaUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSiteMediaUseCase,
    useFactory: (site) => new UpsertSiteMediaUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: DeleteSiteMediaUseCase,
    useFactory: (site) => new DeleteSiteMediaUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteLeadsUseCase,
    useFactory: (site) => new ListSiteLeadsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpdateSiteLeadStatusUseCase,
    useFactory: (site) => new UpdateSiteLeadStatusUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: CreateSiteLeadUseCase,
    useFactory: (site) => new CreateSiteLeadUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: TransitionSiteEntityUseCase,
    useFactory: (site) => new TransitionSiteEntityUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: GetPublicSiteBundleUseCase,
    useFactory: (site) => new GetPublicSiteBundleUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: GetPublicSiteEntityUseCase,
    useFactory: (site) => new GetPublicSiteEntityUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: PublishSiteEntityUseCase,
    useFactory: (transition) => new PublishSiteEntityUseCase(transition),
    inject: [TransitionSiteEntityUseCase],
  },
  {
    provide: SubscribeSiteNewsletterUseCase,
    useFactory: (site, email, config) =>
      new SubscribeSiteNewsletterUseCase(site, email, config),
    inject: [SITE_REPOSITORY_PORT, EMAIL_SENDER_PORT, APP_CONFIG],
  },
  {
    provide: UnsubscribeSiteNewsletterUseCase,
    useFactory: (site) => new UnsubscribeSiteNewsletterUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteNewsletterSubscribersUseCase,
    useFactory: (site) => new ListSiteNewsletterSubscribersUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpdateSiteNewsletterSubscriberStatusUseCase,
    useFactory: (site) => new UpdateSiteNewsletterSubscriberStatusUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: ListSiteNewsletterCampaignsUseCase,
    useFactory: (site) => new ListSiteNewsletterCampaignsUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: CreateSiteNewsletterCampaignUseCase,
    useFactory: (site) => new CreateSiteNewsletterCampaignUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: SendSiteNewsletterCampaignUseCase,
    useFactory: (site, email, config) =>
      new SendSiteNewsletterCampaignUseCase(site, email, config),
    inject: [SITE_REPOSITORY_PORT, EMAIL_SENDER_PORT, APP_CONFIG],
  },
  {
    provide: ListSitePartnersUseCase,
    useFactory: (site) => new ListSitePartnersUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: GetSitePartnerUseCase,
    useFactory: (site) => new GetSitePartnerUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UpsertSitePartnerUseCase,
    useFactory: (site) => new UpsertSitePartnerUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: DeleteSitePartnerUseCase,
    useFactory: (site) => new DeleteSitePartnerUseCase(site),
    inject: [SITE_REPOSITORY_PORT],
  },
  {
    provide: UploadSiteMediaUseCase,
    useFactory: (site, assets) => new UploadSiteMediaUseCase(site, assets),
    inject: [SITE_REPOSITORY_PORT, SITE_ASSET_STORAGE_PORT],
  },
  {
    provide: UploadSitePartnerLogoUseCase,
    useFactory: (site, assets) =>
      new UploadSitePartnerLogoUseCase(site, assets),
    inject: [SITE_REPOSITORY_PORT, SITE_ASSET_STORAGE_PORT],
  },
  {
    provide: StreamSitePublicAssetUseCase,
    useFactory: (assets) => new StreamSitePublicAssetUseCase(assets),
    inject: [SITE_ASSET_STORAGE_PORT],
  },
  // ---------------------------------------------------------------------------
  // P7 Tenant Provisioning orchestration (master saga over P7 domain workflows)
  // ---------------------------------------------------------------------------
  {
    provide: TENANT_PROVISIONING_RUN_REPOSITORY_PORT,
    useFactory: (db: ControlPlaneDatabaseService) => new PgTenantProvisioningRunRepository(() => db.getPool()),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: StartTenantProvisioningRunUseCase,
    useFactory: (runs, provisioning, audit) => new StartTenantProvisioningRunUseCase(runs, provisioning, audit),
    inject: [TENANT_PROVISIONING_RUN_REPOSITORY_PORT, PROVISIONING_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: TENANT_PROVISIONING_STAGE_EXECUTORS,
    useFactory: (
      db: ControlPlaneDatabaseService,
      provisioning, workflowAuth, workflows, registry, activationRepo, subscriptions, outbox,
      createPlacement, evaluatePlacement, confirmPlacement, healthCheckEndpoint, requestKeycloak,
      createInstance, startInstance, configurationRepo, assignConfiguration, requestConfiguration,
      experienceRepo, assignExperience, requestExperience, createReadiness, requestReadiness, createActivation, requestActivation, createLifecycle, domains: TenantDomainService,
    ) =>
      buildStageExecutors({
        domains,
        provisioning, workflowAuth, workflows, registry, activationRepo, subscriptions,
        createPlacement, evaluatePlacement, confirmPlacement, healthCheckEndpoint, requestKeycloak,
        verticalControlProvision: createVerticalControlProvisionLauncher({ workflows, outbox, createInstance, startInstance }),
        configurationRepo, assignConfiguration, requestConfiguration, experienceRepo, assignExperience, requestExperience,
        createReadiness, requestReadiness, createActivation, requestActivation, createLifecycle,
        lookups: new PgTenantProvisioningLookups(() => db.getPool(), subscriptions),
      }),
    inject: [
      ControlPlaneDatabaseService,
      PROVISIONING_REPOSITORY_PORT,
      WORKFLOW_AUTHORIZATION_PORT,
      WORKFLOW_REPOSITORY_PORT,
      REGISTRY_REPOSITORY_PORT,
      ACTIVATION_REPOSITORY_PORT,
      SUBSCRIPTION_REPOSITORY_PORT,
      ControlPlaneOutboxTransactionService,
      CreatePlacementRequestUseCase,
      EvaluatePlacementUseCase,
      ConfirmPlacementUseCase,
      HealthCheckVerticalControlEndpointUseCase,
      RequestKeycloakProvisioningUseCase,
      CreateWorkflowInstanceUseCase,
      StartWorkflowUseCase,
      P78_CONFIGURATION_REPOSITORY_PORT,
      AssignTenantConfigurationUseCase,
      RequestConfigurationDeploymentUseCase,
      EXPERIENCE_REPOSITORY_PORT,
      AssignTenantExperienceUseCase,
      RequestExperienceProvisionUseCase,
      CreateReadinessEvaluationUseCase,
      RequestReadinessEvaluateUseCase,
      CreateActivationRecordUseCase,
      RequestTechnicalActivationUseCase,
      CreateLifecycleRecordUseCase,
      TenantDomainService,
    ],
  },
  {
    provide: AdvanceTenantProvisioningRunsUseCase,
    useFactory: (runs, stages, audit, start, config: EnvironmentConfig, registry: SyncTenantsFromP7UseCase) =>
      new AdvanceTenantProvisioningRunsUseCase(runs, stages, audit, start, {
        workerId: `tpr-${process.pid}-${Math.random().toString(36).slice(2, 8)}`,
        autoStart: true,
        onSucceeded: (run) =>
          registry.execute({
            actorId: SERVICE_ACTORS.TENANT_PROVISIONING_WORKER,
            verticalTenantId: run.verticalTenantId,
            hostname: typeof run.context.tenantHostname === 'string' ? run.context.tenantHostname : undefined,
          }),
      }),
    inject: [
      TENANT_PROVISIONING_RUN_REPOSITORY_PORT,
      TENANT_PROVISIONING_STAGE_EXECUTORS,
      AUDIT_EVENT_REPOSITORY_PORT,
      StartTenantProvisioningRunUseCase,
      APP_CONFIG,
      SyncTenantsFromP7UseCase,
    ],
  },
  {
    provide: RetryTenantProvisioningRunUseCase,
    useFactory: (runs, audit) => new RetryTenantProvisioningRunUseCase(runs, audit),
    inject: [TENANT_PROVISIONING_RUN_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: CancelTenantProvisioningRunUseCase,
    useFactory: (runs, audit) => new CancelTenantProvisioningRunUseCase(runs, audit),
    inject: [TENANT_PROVISIONING_RUN_REPOSITORY_PORT, AUDIT_EVENT_REPOSITORY_PORT],
  },
  {
    provide: ListTenantProvisioningRunsUseCase,
    useFactory: (runs) => new ListTenantProvisioningRunsUseCase(runs),
    inject: [TENANT_PROVISIONING_RUN_REPOSITORY_PORT],
  },
  {
    provide: GetTenantProvisioningRunUseCase,
    useFactory: (runs) => new GetTenantProvisioningRunUseCase(runs),
    inject: [TENANT_PROVISIONING_RUN_REPOSITORY_PORT],
  },
  TenantProvisioningWorkerBootstrap,
];

export const edgeApplicationProviders: Provider[] = [...firstProviders, ...otherProviders];
