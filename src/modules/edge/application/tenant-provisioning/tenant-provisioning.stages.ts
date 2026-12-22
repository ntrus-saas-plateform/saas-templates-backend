import { DomainError } from '../../../../core/domain/errors/domain-error.js';
import type { RegistryRepositoryPort } from '../../domain/registry/registry-repository.port.js';
import type { TenantOrganizationSpec } from '../../domain/tenant-provisioning/tenant-organizations.js';
import type { ProvisioningRepositoryPort } from '../../domain/provisioning/provisioning-repository.port.js';
import type { WorkflowAuthorizationPort } from '../../domain/workflow/workflow-authorization.port.js';
import type { WorkflowRepositoryPort } from '../../domain/workflow/workflow-repository.port.js';
import type { ActivationRepositoryPort } from '../../domain/readiness-activation/activation-repository.port.js';
import type { SubscriptionRepositoryPort } from '../../domain/ports/subscription-repository.port.js';
import {
  type StageTickResult,
  type TenantProvisioningRun,
  TenantProvisioningStage,
  stageIdempotencyKey,
} from '../../domain/tenant-provisioning/tenant-provisioning-run.js';
import type {
  ConfirmPlacementUseCase,
  CreatePlacementRequestUseCase,
  EvaluatePlacementUseCase,
} from '../placement/placement.use-cases.js';
import type { RequestKeycloakProvisioningUseCase } from '../keycloak-topology/keycloak.use-cases.js';
import type {
  CreateActivationRecordUseCase,
  CreateReadinessEvaluationUseCase,
  RequestReadinessEvaluateUseCase,
  RequestTechnicalActivationUseCase,
} from '../readiness-activation/activation.use-cases.js';
import type { CreateLifecycleRecordUseCase } from '../tenant-lifecycle/lifecycle.use-cases.js';
import type {
  AssignTenantConfigurationUseCase,
  RequestConfigurationDeploymentUseCase,
} from '../configuration-entitlement/configuration.use-cases.js';
import type { ConfigurationRepositoryPort } from '../../domain/configuration-entitlement/configuration-repository.port.js';
import type { EntitlementProjection } from '../../domain/configuration-entitlement/configuration-remote.port.js';
import type { ExperienceRepositoryPort } from '../../domain/vertical-experience/experience-repository.port.js';
import type {
  AssignTenantExperienceUseCase,
  RequestExperienceProvisionUseCase,
} from '../vertical-experience/experience.use-cases.js';
import type { TenantDomainService } from '../tenant-domain/tenant-domain.service.js';
import type { HealthCheckVerticalControlEndpointUseCase } from '../vertical-control/vertical-control.use-cases.js';

/** Starts a single-step P7.4 workflow bound to the run's authorization (BB provisioning). */
export type VerticalControlProvisionLauncher = {
  launch(input: {
    actorId: string;
    idempotencyKey: string;
    provisioningRequestId: string;
    inputSnapshot: Record<string, unknown>;
  }): Promise<{ workflowId: string }>;
};

export type OidcClientSpec = {
  clientId: string;
  clientKind: string;
  ownerFunction: string;
  usage: string;
  redirectUris: string[];
  webOrigins: string[];
  scopes: string[];
  /** Token audience: the Business Backend resource server declared by the application. */
  audience: string | null;
};

/** Lookups needed by stages that are not owned by a single domain use case. */
export type TenantProvisioningLookups = {
  verticalControlEndpointFor(verticalId: string): Promise<{ id: string; status: string } | null>;
  keycloakServerFor(verticalId: string): Promise<{ id: string; providerId: string; organizationsSupported: boolean } | null>;
  deploymentProfileCodeFor(run: TenantProvisioningRun): Promise<string>;
  /** Organizations of the tenant, already bounded by its plan (fail-closed on the quota). */
  organizationsFor(run: TenantProvisioningRun): Promise<TenantOrganizationSpec[]>;
  businessProvisioningPayload(run: TenantProvisioningRun): Promise<Record<string, unknown>>;
  forSubscription(subscriptionId: string): Promise<EntitlementProjection | null>;
  /** Latest PUBLISHED configuration bundle of the vertical. */
  configurationBundleFor(verticalId: string): Promise<{ bundleId: string; version: number; payload: Record<string, unknown> } | null>;
  /** PUBLISHED applications of the vertical, with the OIDC client each one declares for this tenant. */
  experienceApplicationsFor(run: TenantProvisioningRun): Promise<Array<{ applicationId: string; version: number; client: OidcClientSpec | null }>>;
};

export type TenantProvisioningStageDeps = {
  provisioning: ProvisioningRepositoryPort;
  workflowAuth: WorkflowAuthorizationPort;
  workflows: WorkflowRepositoryPort;
  registry: RegistryRepositoryPort;
  activationRepo: ActivationRepositoryPort;
  subscriptions: SubscriptionRepositoryPort;
  createPlacement: CreatePlacementRequestUseCase;
  evaluatePlacement: EvaluatePlacementUseCase;
  confirmPlacement: ConfirmPlacementUseCase;
  healthCheckEndpoint: HealthCheckVerticalControlEndpointUseCase;
  requestKeycloak: RequestKeycloakProvisioningUseCase;
  verticalControlProvision: VerticalControlProvisionLauncher;
  configurationRepo: ConfigurationRepositoryPort;
  assignConfiguration: AssignTenantConfigurationUseCase;
  requestConfiguration: RequestConfigurationDeploymentUseCase;
  experienceRepo: ExperienceRepositoryPort;
  assignExperience: AssignTenantExperienceUseCase;
  requestExperience: RequestExperienceProvisionUseCase;
  createReadiness: CreateReadinessEvaluationUseCase;
  requestReadiness: RequestReadinessEvaluateUseCase;
  createActivation: CreateActivationRecordUseCase;
  requestActivation: RequestTechnicalActivationUseCase;
  createLifecycle: CreateLifecycleRecordUseCase;
  lookups: TenantProvisioningLookups;
  domains: Pick<TenantDomainService, 'reserveSubdomain' | 'activateSubdomain'>;
};

export type StageExecutor = (run: TenantProvisioningRun, actorId: string) => Promise<StageTickResult>;

const str = (v: unknown): string | null => (typeof v === 'string' && v.length > 0 ? v : null);

function fromError(err: unknown, fallbackCode: string, retryableDefault = true): StageTickResult {
  if (err instanceof DomainError) {
    const code = String(err.details?.[0]?.['code'] ?? err.code ?? fallbackCode);
    const nonRetryable = ['FORBIDDEN', 'VALIDATION_ERROR', 'RESOURCE_NOT_FOUND', 'INVALID_STATE_TRANSITION'].includes(String(err.code));
    return { kind: 'FAILED', errorCode: code, errorMessage: err.message, retryable: nonRetryable ? false : retryableDefault };
  }
  return { kind: 'FAILED', errorCode: fallbackCode, errorMessage: err instanceof Error ? err.message : String(err), retryable: retryableDefault };
}

/** Fallback only: the end of a child workflow resumes the run immediately. */
const CHILD_WORKFLOW_POLL_MS = 5000;

/** Maps a child P7.4 workflow state onto a stage tick. */
async function followWorkflow(
  deps: TenantProvisioningStageDeps,
  workflowId: string,
  label: string,
): Promise<StageTickResult> {
  const wf = await deps.workflows.getInstance(workflowId);
  if (!wf) return { kind: 'FAILED', errorCode: 'WORKFLOW_NOT_FOUND', errorMessage: `${label} workflow ${workflowId} not found`, retryable: false };
  const state = String(wf.state);
  if (state === 'SUCCEEDED') return { kind: 'DONE', refs: { [`${label}WorkflowState`]: state } };
  if (['FAILED', 'CANCELLED', 'TIMED_OUT', 'COMPENSATION_FAILED'].includes(state)) {
    const details = (wf.failureDetails ?? {}) as Record<string, unknown>;
    const failed = (await deps.workflows.listAttempts(workflowId))
      .filter((a) => a.errorClass)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];
    const cause = (failed?.diagnostics as { message?: unknown } | undefined)?.message;
    return {
      kind: 'FAILED',
      errorCode: String(details.errorClass ?? details.code ?? `${label.toUpperCase()}_WORKFLOW_${state}`),
      errorMessage: String(details.message ?? cause ?? `${label} workflow ended ${state}`),
      // A failed child workflow is not silently re-run: operator retry creates a new attempt.
      retryable: false,
      refs: { [`${label}WorkflowState`]: state },
    };
  }
  return { kind: 'WAITING', refs: { [`${label}WorkflowState`]: state }, pollAfterMs: CHILD_WORKFLOW_POLL_MS };
}

/** Binds the vertical's published applications (P7.9 workflow). Needs the identity topology only. */
async function launchExperience(
  deps: TenantProvisioningStageDeps,
  run: TenantProvisioningRun,
  actorId: string,
): Promise<StageTickResult> {
  try {
    const apps = await deps.lookups.experienceApplicationsFor(run);
    if (apps.length === 0) return { kind: 'FAILED', errorCode: 'EXPERIENCE_APPLICATION_MISSING', errorMessage: 'No PUBLISHED application for this vertical', retryable: false };
    const assignment =
      (await deps.experienceRepo.getActiveAssignment(run.verticalTenantId, run.verticalId)) ??
      (await deps.assignExperience.execute({
        actorId, tenantId: run.verticalTenantId, verticalId: run.verticalId, provisioningRequestId: run.provisioningRequestId,
        desiredManifest: {
          applications: apps.map((a) => ({ applicationId: a.applicationId, applicationVersion: a.version })),
          clients: apps.flatMap((a) => (a.client ? [{ clientId: a.client.clientId, clientKind: a.client.clientKind, redirectUris: a.client.redirectUris, webOrigins: a.client.webOrigins, scopes: a.client.scopes }] : [])),
          // Hostnames are bound later by an operator (ownership + certificate required).
          domains: [],
        },
        subscriptionId: run.subscriptionId, accountId: run.accountId, metadata: { tenantProvisioningRunId: run.id },
      }));
    const res = await deps.requestExperience.execute({
      actorId, correlationId: run.correlationId, idempotencyKey: stageIdempotencyKey(run, 'experience'), assignmentId: assignment.id, provisioningRequestId: run.provisioningRequestId,
    });
    const ids = { experienceAssignmentId: assignment.id, experienceWorkflowId: res.workflow.id };
    return { kind: 'WAITING', pollAfterMs: CHILD_WORKFLOW_POLL_MS, context: ids, refs: { ...ids, applications: apps.length, domains: 0 } };
  } catch (err) {
    return fromError(err, 'EXPERIENCE_REQUEST_FAILED');
  }
}

export function buildStageExecutors(deps: TenantProvisioningStageDeps): Record<TenantProvisioningStage, StageExecutor> {
  return {
    // 1. P5 authorization must still be valid (fail-closed revalidation).
    [TenantProvisioningStage.AUTHORIZATION]: async (run) => {
      const req = await deps.provisioning.getRequestById(run.provisioningRequestId);
      if (!req) return { kind: 'FAILED', errorCode: 'REQUEST_NOT_FOUND', errorMessage: 'Provisioning request not found', retryable: false };
      if (String(req.requestStatus) !== 'ACCEPTED') {
        return { kind: 'FAILED', errorCode: 'REQUEST_NOT_ACCEPTED', errorMessage: `Provisioning request is ${req.requestStatus}`, retryable: false };
      }
      const view = await deps.workflowAuth.revalidateBoundAuthorization({
        authorizationRowId: run.authorizationRowId,
        authorizationVersion: run.authorizationVersion,
        provisioningRequestId: run.provisioningRequestId,
      });
      if (!view) {
        return { kind: 'FAILED', errorCode: 'AUTHORIZATION_NOT_VALID', errorMessage: 'P5 authorization revoked, expired or unverifiable (fail-closed)', retryable: false };
      }
      return { kind: 'DONE', refs: { authorizationId: run.authorizationId, authorizationVersion: run.authorizationVersion, revalidated: true } };
    },

    // 2. Placement: request → evaluate → confirm (capacity reservation COMMITTED).
    [TenantProvisioningStage.PLACEMENT]: async (run, actorId) => {
      try {
        let placementRequestId = str(run.context.placementRequestId);
        if (!placementRequestId) {
          const reg = await deps.registry.getVerticalRegistryByVerticalId(run.verticalId);
          if (!reg) return { kind: 'FAILED', errorCode: 'VERTICAL_NOT_REGISTERED', errorMessage: 'Vertical has no P7 registry entry', retryable: false };
          const profileCode = await deps.lookups.deploymentProfileCodeFor(run);
          const [versions, contracts, profile] = await Promise.all([
            deps.registry.listTechnicalVersions(reg.id, { limit: 50 }),
            deps.registry.listContracts({ verticalId: run.verticalId, limit: 50 }),
            deps.registry.getProfileByCode(profileCode),
          ]);
          const version = [...versions.items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).find((v) => String((v as { status?: string; versionStatus?: string }).status ?? (v as { versionStatus?: string }).versionStatus) === 'PUBLISHED');
          const contract = contracts.items.find((c) => String((c as { contractStatus?: string; status?: string }).contractStatus ?? (c as { status?: string }).status) === 'PUBLISHED');
          if (!version || !contract || !profile) {
            return {
              kind: 'FAILED', errorCode: 'REGISTRY_INCOMPLETE', retryable: false,
              errorMessage: `Published technical version: ${Boolean(version)}, published contract: ${Boolean(contract)}, profile ${profileCode}: ${Boolean(profile)}`,
            };
          }
          const created = await deps.createPlacement.execute({
            actorId,
            idempotencyKey: stageIdempotencyKey(run, 'placement'),
            provisioningRequestId: run.provisioningRequestId,
            verticalRegistryId: reg.id,
            technicalVersionId: version.id,
            contractId: contract.id,
            deploymentProfileId: profile.id,
            requestedEnvironmentType: 'PRODUCTION',
            requestedDeploymentModel: profileCode,
            platformId: (contract as { platformId?: string }).platformId ?? null,
            capacityRequirements: { TENANT_SLOT: 1 },
            metadata: { tenantProvisioningRunId: run.id, verticalTenantId: run.verticalTenantId },
          });
          placementRequestId = (created as { id: string }).id;
          return { kind: 'WAITING', pollAfterMs: 0, context: { placementRequestId, deploymentProfileId: profile.id, deploymentProfileCode: profileCode }, refs: { placementRequestId } };
        }
        let decisionId = str(run.context.placementDecisionId);
        if (!decisionId) {
          const evaluated = await deps.evaluatePlacement.execute({ actorId, placementRequestId, idempotencyKey: stageIdempotencyKey(run, `evaluate:${run.stages.PLACEMENT.attempts}`) });
          const decision = (evaluated as { decision: { id: string; decisionStatus: string; rejectionSummary?: string | null } }).decision;
          if (String(decision.decisionStatus) !== 'PLACED') {
            const candidates = (evaluated as { candidates?: Array<{ hardConstraintFailures?: string[]; exclusionReason?: string | null }> }).candidates ?? [];
            const reasons = [...new Set(candidates.flatMap((c) => [...(c.hardConstraintFailures ?? []), ...(c.exclusionReason ? [c.exclusionReason] : [])]))];
            return {
              kind: 'FAILED', errorCode: `PLACEMENT_${decision.decisionStatus}`,
              // Capacity may free up; a review or an incompatibility needs an operator.
              retryable: String(decision.decisionStatus) === 'NO_CAPACITY',
              errorMessage: `Placement ${decision.decisionStatus}: ${reasons.join(', ') || decision.rejectionSummary || 'no reason recorded'}`,
              refs: { placementDecisionId: decision.id },
            };
          }
          decisionId = decision.id;
          return { kind: 'WAITING', pollAfterMs: 0, context: { placementDecisionId: decisionId }, refs: { placementDecisionId: decisionId } };
        }
        const confirmed = await deps.confirmPlacement.execute({ actorId, placementRequestId, decisionId });
        const reservation = (confirmed as { reservation: { id: string; platformId: string; environmentId: string; reservationStatus?: string } }).reservation;
        return {
          kind: 'DONE',
          context: { reservationId: reservation.id, platformId: reservation.platformId, environmentId: reservation.environmentId },
          refs: { reservationId: reservation.id, reservationStatus: reservation.reservationStatus ?? 'COMMITTED' },
        };
      } catch (err) {
        return fromError(err, 'PLACEMENT_FAILED');
      }
    },

    // 3. Infrastructure — profile-driven.
    [TenantProvisioningStage.INFRASTRUCTURE]: async (run, actorId) => {
      const profileCode = str(run.context.deploymentProfileCode) ?? 'SHARED_SAAS';
      if (profileCode !== 'SHARED_SAAS') {
        // Dedicated data planes need a BB contract field to bind the database; it does not exist yet.
        return {
          kind: 'FAILED', errorCode: 'DEDICATED_DATA_PLANE_UNAVAILABLE', retryable: false,
          errorMessage: `Profile ${profileCode}: the Business Backend control contract cannot bind a dedicated data plane yet — explicitly unavailable, nothing provisioned.`,
        };
      }
      // Shared SaaS = logical isolation on the vertical's shared runtime: prove that runtime is healthy.
      const endpoint = await deps.lookups.verticalControlEndpointFor(run.verticalId);
      if (!endpoint || endpoint.status !== 'ACTIVE') {
        return { kind: 'FAILED', errorCode: 'VERTICAL_RUNTIME_UNAVAILABLE', errorMessage: 'No ACTIVE Vertical Control endpoint for the shared runtime', retryable: true };
      }
      try {
        const [health, domain] = await Promise.all([
          deps.healthCheckEndpoint.execute({
          actorId, correlationId: run.correlationId, endpointId: endpoint.id, idempotencyKey: `tpr:${run.id}:runtime-health:${Date.now()}`,
        }),
          // One subdomain for the whole tenant, needed by the identity stage.
          deps.domains.reserveSubdomain(run.verticalTenantId, actorId),
        ]);
        const status = String((health as { status?: string })?.status ?? '');
        if (status !== 'SUCCEEDED') {
          return { kind: 'FAILED', errorCode: 'SHARED_RUNTIME_UNHEALTHY', errorMessage: `Shared runtime health check ${status || 'failed'}`, retryable: true };
        }
        return { kind: 'DONE', refs: { mode: 'SHARED_RUNTIME', verticalControlEndpointId: endpoint.id, runtimeHealth: status, tenantDomain: domain?.hostname ?? 'BASE_DOMAIN_NOT_CONFIGURED' }, context: { verticalControlEndpointId: endpoint.id, tenantHostname: domain?.hostname ?? null } };
      } catch (err) {
        return fromError(err, 'SHARED_RUNTIME_UNHEALTHY');
      }
    },

    // 4. Identity topology (P7.7 workflow) — shared realm, 1..N organizations per tenant (plan quota).
    [TenantProvisioningStage.IDENTITY]: async (run, actorId) => {
      const wfId = str(run.context.identityWorkflowId);
      if (wfId) {
        const r = await followWorkflow(deps, wfId, 'identity');
        return r.kind === 'DONE' ? { ...r, refs: { ...r.refs, keycloakTopologyId: str(run.context.keycloakTopologyId) } } : r;
      }
      const server = await deps.lookups.keycloakServerFor(run.verticalId);
      if (!server) return { kind: 'FAILED', errorCode: 'KEYCLOAK_SERVER_UNAVAILABLE', errorMessage: 'No ACTIVE Keycloak server registered for identity topology', retryable: false };
      try {
        const [organizations, applications] = await Promise.all([
          deps.lookups.organizationsFor(run),
          deps.lookups.experienceApplicationsFor(run),
        ]);
        const clientSpecs = applications.flatMap((a) => (a.client ? [a.client] : []));
        const res = await deps.requestKeycloak.execute({
          actorId,
          correlationId: run.correlationId,
          idempotencyKey: stageIdempotencyKey(run, 'identity'),
          provisioningRequestId: run.provisioningRequestId,
          plan: {
            tenantId: run.verticalTenantId,
            verticalId: run.verticalId,
            subscriptionId: run.subscriptionId,
            placementDecisionId: str(run.context.placementDecisionId),
            deploymentProfileId: str(run.context.deploymentProfileId),
            providerId: server.providerId,
            serverId: server.id,
            topologyType: 'SHARED_REALM_ORGANIZATIONS',
            profileOptions: { clientSpecs, organizations },
          },
          // Not trusted as authorization: the use case re-validates the bound P7.1 authorization.
          validationContext: {
            authorizationValid: true,
            authorizationExpired: false,
            authorizationRevoked: false,
            placementValid: true,
            tlsRequiredByProfile: false,
            organizationsSupportedByServer: server.organizationsSupported,
            profileOptions: {},
          },
          start: true,
        });
        const workflowId = (res as { workflow: { id: string } }).workflow.id;
        const topologyId = (res as { topology: { id: string } }).topology.id;
        return { kind: 'WAITING', pollAfterMs: CHILD_WORKFLOW_POLL_MS, context: { identityWorkflowId: workflowId, keycloakTopologyId: topologyId }, refs: { identityWorkflowId: workflowId, keycloakTopologyId: topologyId, organizations: organizations.length } };
      } catch (err) {
        return fromError(err, 'IDENTITY_REQUEST_FAILED');
      }
    },

    // 5. Business Backend tenant (P7.5 vertical_control.provision via BB /control/v1/provision).
    [TenantProvisioningStage.BUSINESS_BACKEND]: async (run, actorId) => {
      const wfId = str(run.context.businessWorkflowId);
      if (wfId) return followWorkflow(deps, wfId, 'business');
      try {
        // The experience only depends on the identity topology: it runs while the Business Backend
        // works. Its own stage still proves it; if this early launch fails, that stage launches it.
        const [launched, experience] = await Promise.all([
          deps.lookups.businessProvisioningPayload(run).then((inputSnapshot) =>
            deps.verticalControlProvision.launch({
              actorId,
              idempotencyKey: stageIdempotencyKey(run, 'business'),
              provisioningRequestId: run.provisioningRequestId,
              inputSnapshot,
            }),
          ),
          str(run.context.experienceWorkflowId) ? null : launchExperience(deps, run, actorId),
        ]);
        const { workflowId } = launched;
        return {
          kind: 'WAITING',
          pollAfterMs: CHILD_WORKFLOW_POLL_MS,
          context: { businessWorkflowId: workflowId, ...(experience?.kind === 'WAITING' ? experience.context : {}) },
          refs: { businessWorkflowId: workflowId },
        };
      } catch (err) {
        return fromError(err, 'BUSINESS_PROVISION_REQUEST_FAILED');
      }
    },

    // 6. Configuration + entitlements (P7.8 workflow): pushed to the Business Backend, then read back.
    [TenantProvisioningStage.CONFIGURATION]: async (run, actorId) => {
      const wfId = str(run.context.configurationWorkflowId);
      if (wfId) return followWorkflow(deps, wfId, 'configuration');
      try {
        let assignment = await deps.configurationRepo.getActiveAssignment(run.verticalTenantId, run.verticalId);
        if (!assignment) {
          const bundle = await deps.lookups.configurationBundleFor(run.verticalId);
          if (!bundle) return { kind: 'FAILED', errorCode: 'CONFIGURATION_BUNDLE_MISSING', errorMessage: 'No PUBLISHED configuration bundle for this vertical', retryable: false };
          const projection = await deps.lookups.forSubscription(run.subscriptionId);
          if (!projection) return { kind: 'FAILED', errorCode: 'EMPTY_ENTITLEMENTS', errorMessage: 'No P5 entitlement projection for this subscription', retryable: false };
          assignment = await deps.assignConfiguration.execute({
            actorId, tenantId: run.verticalTenantId, verticalId: run.verticalId, provisioningRequestId: run.provisioningRequestId,
            bundleId: bundle.bundleId, bundleVersion: bundle.version, desiredConfig: { configs: bundle.payload.configs ?? {} },
            // Entitlements are loaded server-side by the workflow, never carried by the assignment.
            grantedEntitlements: { capabilities: {}, featureFlags: {}, quotas: {}, limits: {} },
            entitlementSnapshotRef: run.authorizationId, entitlementVersion: String(projection.version),
            subscriptionId: run.subscriptionId, accountId: run.accountId, metadata: { tenantProvisioningRunId: run.id },
          });
        }
        const res = await deps.requestConfiguration.execute({
          actorId, correlationId: run.correlationId, idempotencyKey: stageIdempotencyKey(run, 'configuration'), assignmentId: assignment.id, provisioningRequestId: run.provisioningRequestId,
        });
        const ids = { configurationAssignmentId: assignment.id, configurationWorkflowId: res.workflow.id };
        return { kind: 'WAITING', pollAfterMs: CHILD_WORKFLOW_POLL_MS, context: ids, refs: ids };
      } catch (err) {
        return fromError(err, 'CONFIGURATION_REQUEST_FAILED');
      }
    },

    // 7. Vertical experience (P7.9 workflow): published applications bound to their real Keycloak client.
    [TenantProvisioningStage.EXPERIENCE]: async (run, actorId) => {
      const wfId = str(run.context.experienceWorkflowId);
      if (wfId) {
        const r = await followWorkflow(deps, wfId, 'experience');
        return { ...r, refs: { experienceAssignmentId: str(run.context.experienceAssignmentId), experienceWorkflowId: wfId, ...r.refs } } as StageTickResult;
      }
      return launchExperience(deps, run, actorId);
    },

    // 8. Readiness evaluation (P7.10 workflow) — required checks must PASS.
    [TenantProvisioningStage.READINESS]: async (run, actorId) => {
      const evaluationId = str(run.context.readinessEvaluationId);
      const wfId = str(run.context.readinessWorkflowId);
      if (wfId && evaluationId) {
        const r = await followWorkflow(deps, wfId, 'readiness');
        const evaluation = await deps.activationRepo.getEvaluation(evaluationId);
        const refs = { evaluationStatus: String(evaluation?.evaluationStatus ?? 'UNKNOWN'), overallScore: evaluation?.overallScore ?? null };
        if (r.kind === 'DONE' && String(evaluation?.evaluationStatus) !== 'READY') {
          return { kind: 'FAILED', errorCode: 'READINESS_NOT_READY', retryable: false, errorMessage: `Readiness ${evaluation?.evaluationStatus}: ${(evaluation?.blockingCodes ?? []).join(', ') || 'no blocking code'}`, refs };
        }
        return { ...r, refs: { ...(r.refs ?? {}), ...refs } } as StageTickResult;
      }
      try {
        const evaluation = evaluationId
          ? { id: evaluationId }
          : await deps.createReadiness.execute({
              actorId, tenantId: run.verticalTenantId, verticalId: run.verticalId, provisioningRequestId: run.provisioningRequestId,
              subscriptionId: run.subscriptionId, accountId: run.accountId, metadata: { tenantProvisioningRunId: run.id },
            });
        const res = await deps.requestReadiness.execute({
          actorId, correlationId: run.correlationId, idempotencyKey: stageIdempotencyKey(run, 'readiness'), evaluationId: evaluation.id, provisioningRequestId: run.provisioningRequestId,
        });
        const workflowId = (res as { workflow: { id: string } }).workflow.id;
        return { kind: 'WAITING', pollAfterMs: CHILD_WORKFLOW_POLL_MS, context: { readinessEvaluationId: evaluation.id, readinessWorkflowId: workflowId }, refs: { readinessEvaluationId: evaluation.id, readinessWorkflowId: workflowId } };
      } catch (err) {
        return fromError(err, 'READINESS_REQUEST_FAILED');
      }
    },

    // 9. Technical activation (P7.10 workflow) — only after proven readiness.
    [TenantProvisioningStage.ACTIVATION]: async (run, actorId) => {
      const recordId = str(run.context.activationRecordId);
      const wfId = str(run.context.activationWorkflowId);
      if (wfId && recordId) {
        const r = await followWorkflow(deps, wfId, 'activation');
        const record = await deps.activationRepo.getActivationRecord(recordId);
        if (r.kind === 'DONE' && String(record?.activationStatus) !== 'ACTIVE') {
          return { kind: 'FAILED', errorCode: 'ACTIVATION_NOT_ACTIVE', retryable: false, errorMessage: `Activation record is ${record?.activationStatus}` };
        }
        return { ...r, refs: { ...(r.refs ?? {}), activationStatus: String(record?.activationStatus ?? 'UNKNOWN') } } as StageTickResult;
      }
      try {
        const record = recordId
          ? { id: recordId }
          : await deps.createActivation.execute({
              actorId, tenantId: run.verticalTenantId, verticalId: run.verticalId, provisioningRequestId: run.provisioningRequestId,
              readinessEvaluationId: str(run.context.readinessEvaluationId), subscriptionId: run.subscriptionId, accountId: run.accountId,
              metadata: { tenantProvisioningRunId: run.id },
            });
        const res = await deps.requestActivation.execute({
          actorId, correlationId: run.correlationId, idempotencyKey: stageIdempotencyKey(run, 'activation'), activationRecordId: record.id, provisioningRequestId: run.provisioningRequestId,
        });
        const workflowId = (res as { workflow: { id: string } }).workflow.id;
        return { kind: 'WAITING', pollAfterMs: CHILD_WORKFLOW_POLL_MS, context: { activationRecordId: record.id, activationWorkflowId: workflowId }, refs: { activationRecordId: record.id, activationWorkflowId: workflowId } };
      } catch (err) {
        return fromError(err, 'ACTIVATION_REQUEST_FAILED');
      }
    },

    // 10. Tenant registry: lifecycle record (ACTIVE) — the Vertical Tenant now exists technically.
    [TenantProvisioningStage.REGISTRY]: async (run, actorId) => {
      const recordId = str(run.context.activationRecordId);
      if (!recordId) return { kind: 'FAILED', errorCode: 'ACTIVATION_RECORD_MISSING', errorMessage: 'No activation record to register', retryable: false };
      try {
        const [lifecycle, domain] = await Promise.all([
          deps.createLifecycle.execute({
            actorId, activationRecordId: recordId, metadata: { tenantProvisioningRunId: run.id, provisioningRequestId: run.provisioningRequestId },
          }),
          // The Business Backend registered it with the tenant (stage 5).
          str(run.context.tenantHostname) ? deps.domains.activateSubdomain(run.verticalTenantId, actorId) : null,
        ]);
        const id = (lifecycle as { id?: string; record?: { id: string } }).id ?? (lifecycle as { record?: { id: string } }).record?.id ?? null;
        return { kind: 'DONE', refs: { lifecycleRecordId: id, tenantDomain: domain?.hostname ?? null }, context: { lifecycleRecordId: id } };
      } catch (err) {
        return fromError(err, 'REGISTRY_FAILED');
      }
    },
  };
}
