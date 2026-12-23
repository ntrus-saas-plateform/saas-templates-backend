import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PublicReadsInterceptor } from './presentation/interceptors/public-reads.interceptor.js';
import { MessagingModule } from '../../shared/messaging/messaging.module.js';
import { EXTRA_INTEGRATION_EVENT_HANDLERS } from '../../core/domain/ports/integration-event-handler.port.js';
import { EdgePersistenceModule } from './infrastructure/persistence/edge-persistence.module.js';
import { verticalWorkspaceProviders } from './infrastructure/vertical-workspace/vertical-workspace.providers.js';
import {
  EdgeVerticalWorkspaceController,
  EdgeVerticalWorkspacePublicController,
} from './presentation/controllers/vertical-workspace.controller.js';
import { tenantDomainProviders } from './infrastructure/tenant-domain/tenant-domain.providers.js';
import { edgeApplicationProviders } from './infrastructure/edge-application.providers.js';
import { MarketingLeadQualifiedSalesHandler } from './infrastructure/sales/marketing-lead-qualified.handler.js';
import { SubscriptionActivationWorkerBootstrap } from './infrastructure/subscription/subscription-activation-worker.bootstrap.js';
import { SalesHandoffRequestedHandler } from './infrastructure/subscription/sales-handoff-requested.handler.js';
import { P10SubscriptionHandoffHandler } from './infrastructure/acquisition/p10-subscription-handoff.handler.js';
import { BillingCoordinationRequestedHandler } from './infrastructure/billing/billing-coordination-requested.handler.js';
import { BillingJobsBootstrap } from './infrastructure/billing/billing-jobs.bootstrap.js';
import { ProvisioningJobsBootstrap } from './infrastructure/provisioning/provisioning-jobs.bootstrap.js';
import { ReceiveSalesLeadUseCase } from './application/sales/sales.use-cases.js';
import {
  EdgeAdministratorsController,
  EdgeInvitationsController,
} from './presentation/controllers/administrators.controller.js';
import {
  EdgeMembershipsController,
  EdgeVerticalsController,
} from './presentation/controllers/verticals.controller.js';
import { EdgeAuthorizationController } from './presentation/controllers/authorization.controller.js';
import { EdgeWorkspacesController } from './presentation/controllers/workspaces.controller.js';
import { EdgeSecurityController } from './presentation/controllers/security.controller.js';
import { EdgeIamGovernanceController } from './presentation/controllers/iam-governance.controller.js';
import { EdgeVerticalCatalogController } from './presentation/controllers/vertical-catalog.controller.js';
import {
  EdgeBackendsController,
  EdgeBusinessProfilesController,
  EdgeCapabilitiesController,
  EdgeIntegrationContractsController,
  EdgeMarketSegmentsController,
  EdgeOperatingModelsController,
  EdgeReadinessEvaluationsController,
} from './presentation/controllers/catalog.controller.js';
import { EdgeCommercialController } from './presentation/controllers/commercial.controller.js';
import { EdgeVerticalMarketController } from './presentation/controllers/vertical-market.controller.js';
import { EdgeMarketingController } from './presentation/controllers/marketing.controller.js';
import { EdgeSalesController } from './presentation/controllers/sales.controller.js';
import { EdgeSalesPlatformController } from './presentation/controllers/sales-platform.controller.js';
import { EdgeSubscriptionController } from './presentation/controllers/subscription.controller.js';
import { EdgeBillingController } from './presentation/controllers/billing.controller.js';
import { EdgeProvisioningController } from './presentation/controllers/provisioning.controller.js';
import { EdgeProvisioningOverviewController } from './presentation/controllers/provisioning-overview.controller.js';
import { EdgeTenantDomainController } from './presentation/controllers/tenant-domain.controller.js';
import { EdgeTenantProvisioningController } from './presentation/controllers/tenant-provisioning.controller.js';
import { EdgeProvisioningJobsController } from './presentation/controllers/provisioning-jobs.controller.js';
import { EdgeP5ProvisioningIntegrationController } from './presentation/controllers/p5-provisioning-integration.controller.js';
import { EdgeRegistryController } from './presentation/controllers/registry.controller.js';
import {
  EdgeCapacityController,
  EdgePlacementController,
} from './presentation/controllers/placement.controller.js';
import {
  EdgeWorkflowController,
  EdgeWorkflowTasksController,
} from './presentation/controllers/workflow.controller.js';
import { EdgeWorkflowWorkerController } from './presentation/controllers/workflow-worker.controller.js';
import { EdgeVerticalControlController } from './presentation/controllers/vertical-control.controller.js';
import { EdgeInfrastructureController } from './presentation/controllers/infrastructure.controller.js';
import { EdgeKeycloakController } from './presentation/controllers/keycloak.controller.js';
import { EdgeConfigurationController } from './presentation/controllers/configuration.controller.js';
import { EdgeExperienceController } from './presentation/controllers/experience.controller.js';
import { EdgeActivationController } from './presentation/controllers/activation.controller.js';
import { EdgeLifecycleController } from './presentation/controllers/lifecycle.controller.js';
import { EdgeOnboardingController } from './presentation/controllers/onboarding.controller.js';
import { EdgeReconciliationController } from './presentation/controllers/reconciliation.controller.js';
import { EdgeConnectivityAgentController } from './presentation/controllers/connectivity-agent.controller.js';
import { EdgeCertificationController } from './presentation/controllers/certification.controller.js';
import { EdgeTenantManagementController } from './presentation/controllers/tenant-management.controller.js';
import { EdgePlatformOperationsController } from './presentation/controllers/platform-operations.controller.js';
import { EdgeRuntimeStatusController } from './presentation/controllers/runtime-status.controller.js';
import { AcquisitionController } from './presentation/controllers/acquisition.controller.js';
import { AcquisitionPublicController } from './presentation/controllers/acquisition-public.controller.js';
import { EdgeSiteController } from './presentation/controllers/site.controller.js';
import { EdgeSitePublicController } from './presentation/controllers/site-public.controller.js';
import {
  BusinessProfileCategoriesPublicController,
  BusinessProfilesPublicController,
  IndustryVerticalsPublicController,
  IndustrySectorsPublicController,
} from './presentation/controllers/business-profiles-public.controller.js';
import { EdgeRevenueOperationsController } from './presentation/controllers/revenue-operations.controller.js';
import { EdgeLiveCompleteController } from './presentation/controllers/live-complete.controller.js';
import { EdgeCustomerSuccessController } from './presentation/controllers/customer-success.controller.js';
import { EdgePartnerOpportunityController } from './presentation/controllers/partner-opportunity.controller.js';
import { WorkflowWorkerBootstrap } from './infrastructure/workflow/workflow-worker.bootstrap.js';
import { IamNotificationDeliveryBootstrap } from './infrastructure/iam-notification-delivery.bootstrap.js';
import { INDUSTRY_CLASSIFICATION_REPOSITORY_PORT } from './domain/classification/industry-classification.port.js';
import type { IndustryClassificationRepositoryPort } from './domain/classification/industry-classification.port.js';
import { IndustryClassificationUseCases } from './application/classification/industry-classification.use-cases.js';
import { EdgeIndustryClassificationController } from './presentation/controllers/industry-classification.controller.js';

/**
 * Okapi Edge Admin bounded context — Hexagonal / DDD layout:
 * - domain/          entities, ports, lifecycle rules
 * - application/     use cases
 * - infrastructure/  DI providers + CP persistence
 * - presentation/    /api/v1/edge/** controllers
 */
@Module({
  imports: [EdgePersistenceModule, MessagingModule],
  controllers: [
    EdgeAdministratorsController,
    EdgeInvitationsController,
    EdgeVerticalsController,
    EdgeMembershipsController,
    EdgeAuthorizationController,
    EdgeWorkspacesController,
    EdgeSecurityController,
    EdgeIamGovernanceController,
    EdgeVerticalCatalogController,
    EdgeMarketSegmentsController,
    EdgeIndustryClassificationController,
    EdgeBusinessProfilesController,
    EdgeOperatingModelsController,
    EdgeCapabilitiesController,
    EdgeBackendsController,
    EdgeIntegrationContractsController,
    EdgeReadinessEvaluationsController,
    EdgeCommercialController,
    EdgeVerticalMarketController,
    EdgeMarketingController,
    EdgeSalesController,
    EdgeSalesPlatformController,
    EdgeSubscriptionController,
    EdgeBillingController,
    EdgeProvisioningController,
    EdgeProvisioningOverviewController,
    EdgeTenantProvisioningController,
    EdgeTenantDomainController,
    EdgeVerticalWorkspaceController,
    EdgeVerticalWorkspacePublicController,
    EdgeProvisioningJobsController,
    EdgeP5ProvisioningIntegrationController,
    EdgeRegistryController,
    EdgePlacementController,
    EdgeCapacityController,
    EdgeWorkflowController,
    EdgeWorkflowTasksController,
    EdgeWorkflowWorkerController,
    EdgeVerticalControlController,
    EdgeInfrastructureController,
    EdgeKeycloakController,
    EdgeConfigurationController,
    EdgeExperienceController,
    EdgeActivationController,
    EdgeLifecycleController,
    EdgeOnboardingController,
    EdgeReconciliationController,
    EdgeConnectivityAgentController,
    EdgeCertificationController,
    EdgeTenantManagementController,
    EdgePlatformOperationsController,
    EdgeRuntimeStatusController,
    AcquisitionController,
    AcquisitionPublicController,
    EdgeSiteController,
    EdgeSitePublicController,
    BusinessProfilesPublicController,
    BusinessProfileCategoriesPublicController,
    IndustryVerticalsPublicController,
    IndustrySectorsPublicController,
    EdgeRevenueOperationsController,
    EdgeLiveCompleteController,
    EdgeCustomerSuccessController,
    EdgePartnerOpportunityController,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: PublicReadsInterceptor },
    ...edgeApplicationProviders,
    ...tenantDomainProviders,
    ...verticalWorkspaceProviders,
    {
      provide: IndustryClassificationUseCases,
      useFactory: (repository: IndustryClassificationRepositoryPort) =>
        new IndustryClassificationUseCases(repository),
      inject: [INDUSTRY_CLASSIFICATION_REPOSITORY_PORT],
    },
    MarketingLeadQualifiedSalesHandler,
    SalesHandoffRequestedHandler,
    P10SubscriptionHandoffHandler,
    BillingCoordinationRequestedHandler,
    SubscriptionActivationWorkerBootstrap,
    BillingJobsBootstrap,
    ProvisioningJobsBootstrap,
    WorkflowWorkerBootstrap,
    IamNotificationDeliveryBootstrap,
    {
      provide: EXTRA_INTEGRATION_EVENT_HANDLERS,
      useFactory: (
        marketing: MarketingLeadQualifiedSalesHandler,
        handoff: SalesHandoffRequestedHandler,
        p10Handoff: P10SubscriptionHandoffHandler,
        billingCoordination: BillingCoordinationRequestedHandler,
      ) => [marketing, handoff, p10Handoff, billingCoordination],
      inject: [
        MarketingLeadQualifiedSalesHandler,
        SalesHandoffRequestedHandler,
        P10SubscriptionHandoffHandler,
        BillingCoordinationRequestedHandler,
      ],
    },
  ],
  exports: [
    EdgePersistenceModule,
    EXTRA_INTEGRATION_EVENT_HANDLERS,
    ReceiveSalesLeadUseCase,
    MarketingLeadQualifiedSalesHandler,
    SalesHandoffRequestedHandler,
    P10SubscriptionHandoffHandler,
    BillingCoordinationRequestedHandler,
  ],
})
export class EdgeModule {}
