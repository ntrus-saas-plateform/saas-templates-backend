import { randomUUID } from 'node:crypto';
import type { IntegrationEvent } from '../../../../core/domain/events/integration-event.js';
import { EDGE_P7_OUTBOX_TENANT } from '../provisioning/provisioning.events.js';

function registryEvent<T>(params: {
  eventType: string;
  actorId: string;
  correlationId: string;
  aggregateType: string;
  aggregateId: string;
  payload: T;
}): IntegrationEvent<T> {
  return {
    eventId: randomUUID(),
    eventType: params.eventType,
    version: 1,
    occurredAt: new Date().toISOString(),
    tenantId: EDGE_P7_OUTBOX_TENANT,
    organizationId: null,
    correlationId: params.correlationId,
    causationId: null,
    traceId: null,
    actor: { type: 'service', id: params.actorId },
    source: 'okapi.edge.p7',
    aggregateType: params.aggregateType,
    aggregateId: params.aggregateId,
    payload: params.payload,
  };
}

export function createVerticalRegisteredEvent(p: {
  actorId: string;
  correlationId: string;
  verticalRegistryId: string;
  verticalId: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.vertical.registered.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_REGISTRY',
    aggregateId: p.verticalRegistryId,
    payload: { verticalRegistryId: p.verticalRegistryId, verticalId: p.verticalId },
  });
}

export function createVerticalUpdatedEvent(p: {
  actorId: string;
  correlationId: string;
  verticalRegistryId: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.vertical.updated.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_REGISTRY',
    aggregateId: p.verticalRegistryId,
    payload: { verticalRegistryId: p.verticalRegistryId },
  });
}

export function createVerticalCertifiedEvent(p: {
  actorId: string;
  correlationId: string;
  verticalRegistryId: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.vertical.certified.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_REGISTRY',
    aggregateId: p.verticalRegistryId,
    payload: { verticalRegistryId: p.verticalRegistryId },
  });
}

export function createVerticalDeprecatedEvent(p: {
  actorId: string;
  correlationId: string;
  verticalRegistryId: string;
  reason: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.vertical.deprecated.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_REGISTRY',
    aggregateId: p.verticalRegistryId,
    payload: { verticalRegistryId: p.verticalRegistryId, reason: p.reason },
  });
}

export function createPlatformRegisteredEvent(p: {
  actorId: string;
  correlationId: string;
  platformId: string;
  code: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.platform.registered.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_PLATFORM',
    aggregateId: p.platformId,
    payload: { platformId: p.platformId, code: p.code },
  });
}

export function createEnvironmentRegisteredEvent(p: {
  actorId: string;
  correlationId: string;
  environmentId: string;
  platformId: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.environment.registered.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'RUNTIME_ENVIRONMENT',
    aggregateId: p.environmentId,
    payload: { environmentId: p.environmentId, platformId: p.platformId },
  });
}

export function createDeploymentProfileUpdatedEvent(p: {
  actorId: string;
  correlationId: string;
  profileId: string;
  code: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.deployment_profile.updated.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'DEPLOYMENT_PROFILE',
    aggregateId: p.profileId,
    payload: { profileId: p.profileId, code: p.code },
  });
}

export function createControlContractPublishedEvent(p: {
  actorId: string;
  correlationId: string;
  contractId: string;
  contractVersion: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.control_contract.published.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_CONTROL_CONTRACT',
    aggregateId: p.contractId,
    payload: { contractId: p.contractId, contractVersion: p.contractVersion },
  });
}

export function createCompatibilityEvaluatedEvent(p: {
  actorId: string;
  correlationId: string;
  evaluationId: string;
  result: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.compatibility.evaluated.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'COMPATIBILITY_EVALUATION',
    aggregateId: p.evaluationId,
    payload: { evaluationId: p.evaluationId, result: p.result },
  });
}

export function createTechnicalVersionRegisteredEvent(p: {
  actorId: string;
  correlationId: string;
  versionId: string;
  verticalRegistryId: string;
  technicalVersion: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.technical_version.registered.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_TECHNICAL_VERSION',
    aggregateId: p.versionId,
    payload: {
      versionId: p.versionId,
      verticalRegistryId: p.verticalRegistryId,
      technicalVersion: p.technicalVersion,
    },
  });
}

export function createTechnicalVersionTransitionedEvent(p: {
  actorId: string;
  correlationId: string;
  versionId: string;
  fromStatus: string;
  toStatus: string;
}) {
  return registryEvent({
    eventType: 'p7.registry.technical_version.transitioned.v1',
    actorId: p.actorId,
    correlationId: p.correlationId,
    aggregateType: 'VERTICAL_TECHNICAL_VERSION',
    aggregateId: p.versionId,
    payload: {
      versionId: p.versionId,
      fromStatus: p.fromStatus,
      toStatus: p.toStatus,
    },
  });
}
