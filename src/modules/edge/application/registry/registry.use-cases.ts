import { randomUUID } from 'node:crypto';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { IntegrationEvent } from '../../../../core/domain/events/integration-event.js';
import type { ControlPlaneOutboxTransactionService } from '../../../../shared/messaging/control-plane-outbox-transaction.service.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import { evaluateRegistryCompatibility } from '../../domain/registry/compatibility-engine.js';
import {
  assertContractTransition,
  assertEnvironmentTransition,
  assertMutableContract,
  assertMutableTechnicalVersion,
  assertPlatformTransition,
  assertVerticalRegistryTransition,
  assertProfileTransition,
  assertTechnicalVersionTransition,
  isProvisionable,
} from '../../domain/registry/registry-lifecycle.js';
import type { RegistryRepositoryPort } from '../../domain/registry/registry-repository.port.js';
import {
  createCompatibilityEvaluatedEvent,
  createControlContractPublishedEvent,
  createDeploymentProfileUpdatedEvent,
  createEnvironmentRegisteredEvent,
  createPlatformRegisteredEvent,
  createVerticalCertifiedEvent,
  createVerticalDeprecatedEvent,
  createVerticalRegisteredEvent,
  createVerticalUpdatedEvent,
  createTechnicalVersionRegisteredEvent,
  createTechnicalVersionTransitionedEvent,
} from '../../domain/registry/registry.events.js';
import {
  CertificationStatus,
  ControlContractStatus,
  EnvironmentStatus,
  PlatformOperationalStatus,
  PlatformType,
  ProfileStatus,
  RegistryLifecycleStatus,
  RegistryResourceType,
  TechnicalVersionStatus,
  type DeploymentProfile,
  type VerticalControlContract,
  type VerticalPlatform,
  type VerticalRegistryRecord,
  type VerticalTechnicalVersion,
  type RuntimeEnvironment,
  RuntimeEnvironmentType,
} from '../../domain/registry/registry.types.js';
import { EDGE_P7_OUTBOX_TENANT } from '../../domain/provisioning/provisioning.events.js';

async function requireAudit(
  audit: AuditEventRepositoryPort,
  input: {
    eventType: string;
    actorId: string;
    subjectType: string;
    subjectId: string;
    details: Record<string, unknown>;
  },
  client: unknown,
): Promise<void> {
  try {
    await audit.create(input, client);
  } catch (err) {
    throw new DomainError(
      ErrorCode.DEPENDENCY_UNAVAILABLE,
      'Durable audit required for registry mutation',
      [{ eventType: input.eventType }],
      err instanceof Error ? err : undefined,
    );
  }
}

export class RegisterVerticalUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    verticalId: string;
    code: string;
    name: string;
    description?: string | null;
    verticalCategory?: string | null;
  }) {
    const catalogVertical = await this.verticals.findById(input.verticalId);
    if (!catalogVertical) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Canonical P1 verticalId does not exist — refuse orphan registry entry',
        [{ verticalId: input.verticalId }],
      );
    }
    const existing = await this.repo.getVerticalRegistryByVerticalId(input.verticalId);
    if (existing) {
      throw new DomainError(ErrorCode.CONFLICT, 'Vertical already registered in P7.2 registry');
    }
    const correlationId = randomUUID();
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const record = await this.repo.createVerticalRegistry(
        {
          verticalId: input.verticalId,
          code: input.code.trim(),
          name: input.name.trim(),
          description: input.description ?? null,
          verticalCategory: input.verticalCategory ?? null,
          registryStatus: RegistryLifecycleStatus.DRAFT,
          certificationStatus: CertificationStatus.UNCERTIFIED,
          technicalConstraints: {},
          declaredCapabilities: [],
          compatiblePlatformIds: [],
          compatibleEnvironmentIds: [],
          compatibleProfileIds: [],
          compatibleContractIds: [],
          metadata: {},
          createdBy: input.actorId,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_REGISTRY,
          resourceId: record.id,
          fromStatus: null,
          toStatus: record.registryStatus,
          action: 'REGISTER',
          reason: null,
          actorId: input.actorId,
          details: { verticalId: input.verticalId },
        },
        client,
      );
      await enqueue(
        createVerticalRegisteredEvent({
          actorId: input.actorId,
          correlationId,
          verticalRegistryId: record.id,
          verticalId: input.verticalId,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.vertical.registered',
          actorId: input.actorId,
          subjectType: 'VERTICAL_REGISTRY',
          subjectId: record.id,
          details: { verticalId: input.verticalId, code: record.code },
        },
        client,
      );
      return record;
    });
  }
}

export class UpdateVerticalRegistryUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    expectedVersion: number;
    patch: Partial<
      Pick<
        VerticalRegistryRecord,
        | 'name'
        | 'description'
        | 'verticalCategory'
        | 'technicalConstraints'
        | 'declaredCapabilities'
        | 'compatiblePlatformIds'
        | 'compatibleEnvironmentIds'
        | 'compatibleProfileIds'
        | 'compatibleContractIds'
        | 'metadata'
      >
    >;
  }) {
    const current = await this.repo.getVerticalRegistry(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical registry not found');
    if (
      current.registryStatus === RegistryLifecycleStatus.RETIRED ||
      current.registryStatus === RegistryLifecycleStatus.DEPRECATED
    ) {
      throw new DomainError(
        ErrorCode.INVALID_STATE_TRANSITION,
        'Cannot update deprecated/retired vertical registry',
      );
    }
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updateVerticalRegistry(
        input.id,
        { ...input.patch, updatedBy: input.actorId },
        input.expectedVersion,
        client,
      );
      await enqueue(
        createVerticalUpdatedEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          verticalRegistryId: updated.id,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.vertical.updated',
          actorId: input.actorId,
          subjectType: 'VERTICAL_REGISTRY',
          subjectId: updated.id,
          details: { version: updated.version },
        },
        client,
      );
      return updated;
    });
  }
}

export class TransitionVerticalRegistryUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: RegistryLifecycleStatus;
    reason?: string;
  }) {
    const current = await this.repo.getVerticalRegistry(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical registry not found');
    assertVerticalRegistryTransition(current.registryStatus, input.toStatus, input.reason);

    let certificationStatus = current.certificationStatus;
    if (input.toStatus === RegistryLifecycleStatus.CERTIFIED) {
      certificationStatus = CertificationStatus.CERTIFIED;
    } else if (input.toStatus === RegistryLifecycleStatus.VALIDATING) {
      certificationStatus = CertificationStatus.PENDING;
    } else if (
      input.toStatus === RegistryLifecycleStatus.SUSPENDED ||
      input.toStatus === RegistryLifecycleStatus.RETIRED
    ) {
      certificationStatus =
        input.toStatus === RegistryLifecycleStatus.RETIRED
          ? CertificationStatus.REVOKED
          : current.certificationStatus;
    }

    const provisionable = isProvisionable(input.toStatus, certificationStatus);
    const correlationId = randomUUID();

    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updateVerticalRegistry(
        input.id,
        {
          registryStatus: input.toStatus,
          certificationStatus,
          provisionable,
          updatedBy: input.actorId,
        },
        current.version,
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_REGISTRY,
          resourceId: updated.id,
          fromStatus: current.registryStatus,
          toStatus: input.toStatus,
          action: 'TRANSITION',
          reason: input.reason ?? null,
          actorId: input.actorId,
          details: { provisionable },
        },
        client,
      );

      let event: IntegrationEvent<unknown>;
      if (input.toStatus === RegistryLifecycleStatus.CERTIFIED) {
        event = createVerticalCertifiedEvent({
          actorId: input.actorId,
          correlationId,
          verticalRegistryId: updated.id,
        });
      } else if (input.toStatus === RegistryLifecycleStatus.DEPRECATED) {
        event = createVerticalDeprecatedEvent({
          actorId: input.actorId,
          correlationId,
          verticalRegistryId: updated.id,
          reason: input.reason ?? '',
        });
      } else {
        event = createVerticalUpdatedEvent({
          actorId: input.actorId,
          correlationId,
          verticalRegistryId: updated.id,
        });
      }
      await enqueue(event);
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.vertical.transitioned',
          actorId: input.actorId,
          subjectType: 'VERTICAL_REGISTRY',
          subjectId: updated.id,
          details: {
            from: current.registryStatus,
            to: input.toStatus,
            reason: input.reason ?? null,
            provisionable,
          },
        },
        client,
      );
      return updated;
    });
  }
}

const ALLOWED_RELEASE_CHANNELS = new Set(['DEV', 'BETA', 'STABLE', 'LTS', 'HOTFIX']);

export class CreateTechnicalVersionUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    verticalRegistryId: string;
    technicalVersion: string;
    releaseChannel?: string;
    changeSummary?: string | null;
  }) {
    const vertical = await this.repo.getVerticalRegistry(input.verticalRegistryId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical registry not found');
    const channel = (input.releaseChannel ?? 'STABLE').trim().toUpperCase();
    if (!ALLOWED_RELEASE_CHANNELS.has(channel)) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        `Invalid release channel ${input.releaseChannel}; expected DEV|BETA|STABLE|LTS|HOTFIX`,
      );
    }
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const version = await this.repo.createTechnicalVersion(
        {
          verticalRegistryId: input.verticalRegistryId,
          technicalVersion: input.technicalVersion.trim(),
          releaseChannel: channel,
          versionStatus: TechnicalVersionStatus.DRAFT,
          compatibleContractVersions: [],
          compatibleProfileCodes: [],
          compatibleRuntimeTypes: [],
          schemaCompatibility: {},
          apiCompatibility: {},
          availableFrom: null,
          supportEndsAt: null,
          certificationMetadata: {},
          changeSummary: input.changeSummary ?? null,
          immutableAfterPublish: true,
          metadata: {},
          createdBy: input.actorId,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_TECHNICAL_VERSION,
          resourceId: version.id,
          fromStatus: null,
          toStatus: version.versionStatus,
          action: 'REGISTER',
          reason: null,
          actorId: input.actorId,
          details: { technicalVersion: version.technicalVersion },
        },
        client,
      );
      await enqueue(
        createTechnicalVersionRegisteredEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          versionId: version.id,
          verticalRegistryId: input.verticalRegistryId,
          technicalVersion: version.technicalVersion,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.technical_version.created',
          actorId: input.actorId,
          subjectType: 'VERTICAL_TECHNICAL_VERSION',
          subjectId: version.id,
          details: { verticalRegistryId: input.verticalRegistryId },
        },
        client,
      );
      return version;
    });
  }
}

export class TransitionTechnicalVersionUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: TechnicalVersionStatus;
  }) {
    const current = await this.repo.getTechnicalVersion(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Technical version not found');
    assertTechnicalVersionTransition(current.versionStatus, input.toStatus);
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updateTechnicalVersion(
        input.id,
        {
          versionStatus: input.toStatus,
          updatedBy: input.actorId,
          availableFrom:
            input.toStatus === TechnicalVersionStatus.PUBLISHED
              ? new Date()
              : current.availableFrom,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_TECHNICAL_VERSION,
          resourceId: updated.id,
          fromStatus: current.versionStatus,
          toStatus: input.toStatus,
          action: 'TRANSITION',
          reason: null,
          actorId: input.actorId,
          details: {},
        },
        client,
      );
      await enqueue(
        createTechnicalVersionTransitionedEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          versionId: updated.id,
          fromStatus: current.versionStatus,
          toStatus: input.toStatus,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.technical_version.transitioned',
          actorId: input.actorId,
          subjectType: 'VERTICAL_TECHNICAL_VERSION',
          subjectId: updated.id,
          details: { from: current.versionStatus, to: input.toStatus },
        },
        client,
      );
      return updated;
    });
  }
}

export class UpdateTechnicalVersionDraftUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    patch: Partial<VerticalTechnicalVersion>;
  }) {
    const current = await this.repo.getTechnicalVersion(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Technical version not found');
    assertMutableTechnicalVersion(current.versionStatus);
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updateTechnicalVersion(
        input.id,
        {
          ...input.patch,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_TECHNICAL_VERSION,
          resourceId: updated.id,
          fromStatus: current.versionStatus,
          toStatus: updated.versionStatus,
          action: 'UPDATE',
          reason: null,
          actorId: input.actorId,
          details: {},
        },
        client,
      );
      await enqueue(
        createTechnicalVersionTransitionedEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          versionId: updated.id,
          fromStatus: current.versionStatus,
          toStatus: updated.versionStatus,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.technical_version.updated',
          actorId: input.actorId,
          subjectType: 'VERTICAL_TECHNICAL_VERSION',
          subjectId: updated.id,
          details: { technicalVersion: updated.technicalVersion },
        },
        client,
      );
      return updated;
    });
  }
}

export class RegisterPlatformUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    code: string;
    name: string;
    description?: string | null;
    platformType: PlatformType;
    businessBackendId?: string | null;
    allowedVerticalIds?: string[];
    supportedEnvironmentTypes?: string[];
    supportedProfileCodes?: string[];
    connectivityReference?: string | null;
    secureConfigRef?: string | null;
  }) {
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const platform = await this.repo.createPlatform(
        {
          code: input.code.trim(),
          name: input.name.trim(),
          description: input.description ?? null,
          platformType: input.platformType,
          businessBackendId: input.businessBackendId ?? null,
          allowedVerticalIds: input.allowedVerticalIds ?? [],
          supportedEnvironmentTypes: input.supportedEnvironmentTypes ?? [],
          supportedProfileCodes: input.supportedProfileCodes ?? [],
          connectivityReference: input.connectivityReference ?? null,
          secureConfigRef: input.secureConfigRef ?? null,
          integrationProtocolVersion: null,
          controlContractVersion: null,
          certificationStatus: CertificationStatus.UNCERTIFIED,
          operationalStatus: PlatformOperationalStatus.DRAFT,
          declaredCapabilities: [],
          constraints: {},
          metadata: {},
          createdBy: input.actorId,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_PLATFORM,
          resourceId: platform.id,
          fromStatus: null,
          toStatus: platform.operationalStatus,
          action: 'REGISTER',
          reason: null,
          actorId: input.actorId,
          details: { code: platform.code },
        },
        client,
      );
      await enqueue(
        createPlatformRegisteredEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          platformId: platform.id,
          code: platform.code,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.platform.registered',
          actorId: input.actorId,
          subjectType: 'VERTICAL_PLATFORM',
          subjectId: platform.id,
          details: { code: platform.code },
        },
        client,
      );
      return platform;
    });
  }
}

export class TransitionPlatformUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: PlatformOperationalStatus;
    reason?: string;
  }) {
    const current = await this.repo.getPlatform(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Platform not found');
    assertPlatformTransition(current.operationalStatus, input.toStatus, input.reason);

    if (
      input.toStatus === PlatformOperationalStatus.RETIRED ||
      input.toStatus === PlatformOperationalStatus.DEPRECATED
    ) {
      const deps = await this.repo.countActiveDependenciesOnPlatform(input.id);
      if (deps > 0 && !input.reason?.includes('FORCE_DEPENDENCY_REVIEW')) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Platform has active environments/contracts; complete dependency review first',
          [{ dependencyCount: deps }],
        );
      }
    }

    let certificationStatus = current.certificationStatus;
    if (input.toStatus === PlatformOperationalStatus.ACTIVE) {
      certificationStatus = CertificationStatus.CERTIFIED;
    } else if (input.toStatus === PlatformOperationalStatus.VALIDATING) {
      certificationStatus = CertificationStatus.PENDING;
    }

    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updatePlatform(
        input.id,
        {
          operationalStatus: input.toStatus,
          certificationStatus,
          updatedBy: input.actorId,
        },
        current.version,
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_PLATFORM,
          resourceId: updated.id,
          fromStatus: current.operationalStatus,
          toStatus: input.toStatus,
          action: 'TRANSITION',
          reason: input.reason ?? null,
          actorId: input.actorId,
          details: {},
        },
        client,
      );
      await enqueue(
        createPlatformRegisteredEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          platformId: updated.id,
          code: updated.code,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.platform.transitioned',
          actorId: input.actorId,
          subjectType: 'VERTICAL_PLATFORM',
          subjectId: updated.id,
          details: { from: current.operationalStatus, to: input.toStatus },
        },
        client,
      );
      return updated;
    });
  }
}

export class UpdatePlatformUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    expectedVersion: number;
    patch: Partial<VerticalPlatform>;
  }) {
    const current = await this.repo.getPlatform(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Platform not found');
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, _enqueue) => {
      const updated = await this.repo.updatePlatform(
        input.id,
        { ...input.patch, updatedBy: input.actorId },
        input.expectedVersion,
        client,
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.platform.updated',
          actorId: input.actorId,
          subjectType: 'VERTICAL_PLATFORM',
          subjectId: updated.id,
          details: { version: updated.version },
        },
        client,
      );
      return updated;
    });
  }
}

export class RegisterEnvironmentUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    platformId: string;
    code: string;
    name: string;
    environmentType: RuntimeEnvironmentType;
    region?: string | null;
    geoZone?: string | null;
    securityClassification?: string | null;
    dataClassification?: string | null;
    allowedProfileCodes?: string[];
    dataResidencyConstraints?: Record<string, unknown>;
  }) {
    const platform = await this.repo.getPlatform(input.platformId);
    if (!platform) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Platform not found');
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const env = await this.repo.createEnvironment(
        {
          platformId: input.platformId,
          code: input.code.trim(),
          name: input.name.trim(),
          environmentType: input.environmentType,
          region: input.region ?? null,
          geoZone: input.geoZone ?? null,
          securityClassification: input.securityClassification ?? null,
          dataClassification: input.dataClassification ?? null,
          availableCapabilities: [],
          dataResidencyConstraints: input.dataResidencyConstraints ?? {},
          backupPolicy: {},
          availabilityPolicy: {},
          allowedProfileCodes: input.allowedProfileCodes ?? [],
          environmentStatus: EnvironmentStatus.DRAFT,
          governanceMetadata: {},
          metadata: {},
          createdBy: input.actorId,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.RUNTIME_ENVIRONMENT,
          resourceId: env.id,
          fromStatus: null,
          toStatus: env.environmentStatus,
          action: 'REGISTER',
          reason: null,
          actorId: input.actorId,
          details: { platformId: input.platformId },
        },
        client,
      );
      await enqueue(
        createEnvironmentRegisteredEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          environmentId: env.id,
          platformId: input.platformId,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.environment.registered',
          actorId: input.actorId,
          subjectType: 'RUNTIME_ENVIRONMENT',
          subjectId: env.id,
          details: { code: env.code },
        },
        client,
      );
      return env;
    });
  }
}

export class TransitionEnvironmentUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: EnvironmentStatus;
    reason?: string;
  }) {
    const current = await this.repo.getEnvironment(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Environment not found');
    assertEnvironmentTransition(current.environmentStatus, input.toStatus, input.reason);
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, _enqueue) => {
      const updated = await this.repo.updateEnvironment(
        input.id,
        { environmentStatus: input.toStatus, updatedBy: input.actorId },
        current.version,
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.RUNTIME_ENVIRONMENT,
          resourceId: updated.id,
          fromStatus: current.environmentStatus,
          toStatus: input.toStatus,
          action: 'TRANSITION',
          reason: input.reason ?? null,
          actorId: input.actorId,
          details: {},
        },
        client,
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.environment.transitioned',
          actorId: input.actorId,
          subjectType: 'RUNTIME_ENVIRONMENT',
          subjectId: updated.id,
          details: { from: current.environmentStatus, to: input.toStatus },
        },
        client,
      );
      return updated;
    });
  }
}

export class UpdateEnvironmentUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    expectedVersion: number;
    patch: Partial<RuntimeEnvironment>;
  }) {
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, _enqueue) => {
      const updated = await this.repo.updateEnvironment(
        input.id,
        { ...input.patch, updatedBy: input.actorId },
        input.expectedVersion,
        client,
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.environment.updated',
          actorId: input.actorId,
          subjectType: 'RUNTIME_ENVIRONMENT',
          subjectId: updated.id,
          details: { version: updated.version },
        },
        client,
      );
      return updated;
    });
  }
}

export class UpdateDeploymentProfileUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    patch: Partial<DeploymentProfile>;
  }) {
    const current = await this.repo.getProfile(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Profile not found');
    assertProfileCertificationEvidence(input.actorId, input.patch);
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updateProfile(
        input.id,
        {
          ...input.patch,
          updatedBy: input.actorId,
        },
        client,
      );
      await enqueue(
        createDeploymentProfileUpdatedEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          profileId: updated.id,
          code: String(updated.code),
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.deployment_profile.updated',
          actorId: input.actorId,
          subjectType: 'DEPLOYMENT_PROFILE',
          subjectId: updated.id,
          details: {
            code: updated.code,
            ...(input.patch.certificationStatus
              ? {
                  certificationStatus: input.patch.certificationStatus,
                  certificationBasis: input.patch.metadata?.certificationBasis ?? null,
                  certificationEvidence: input.patch.metadata?.certificationEvidence ?? null,
                }
              : {}),
          },
        },
        client,
      );
      return updated;
    });
  }
}

/** A profile is never CERTIFIED without who, when, on which basis and which evidence. */
function assertProfileCertificationEvidence(
  actorId: string,
  patch: Partial<DeploymentProfile>,
): void {
  if (patch.certificationStatus !== CertificationStatus.CERTIFIED) return;
  const meta = patch.metadata ?? {};
  const evidence = meta.certificationEvidence;
  const missing = [
    typeof meta.certificationBasis === 'string' && meta.certificationBasis.trim()
      ? null
      : 'certificationBasis',
    meta.certifiedBy === actorId ? null : 'certifiedBy',
    Number.isNaN(Date.parse(String(meta.certifiedAt ?? ''))) ? 'certifiedAt' : null,
    Array.isArray(evidence) &&
    evidence.length > 0 &&
    evidence.every((e) => typeof e === 'string' && e.trim())
      ? null
      : 'certificationEvidence',
  ].filter(Boolean);
  if (missing.length > 0) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `A deployment profile cannot be certified without evidence: missing ${missing.join(', ')}`,
      [{ code: 'PROFILE_CERTIFICATION_EVIDENCE_REQUIRED', missing }],
    );
  }
}

export class TransitionDeploymentProfileUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: ProfileStatus;
    reason?: string;
  }) {
    const current = await this.repo.getProfile(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Profile not found');
    assertProfileTransition(current.profileStatus, input.toStatus, input.reason);
    // ACTIVE ≠ CERTIFIED: availability in registry is independent of certification.
    // Certification requires an explicit certify path with evidence — never auto-set here.
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updateProfile(
        input.id,
        {
          profileStatus: input.toStatus,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.DEPLOYMENT_PROFILE,
          resourceId: updated.id,
          fromStatus: current.profileStatus,
          toStatus: input.toStatus,
          action: 'TRANSITION',
          reason: input.reason ?? null,
          actorId: input.actorId,
          details: {},
        },
        client,
      );
      await enqueue(
        createDeploymentProfileUpdatedEvent({
          actorId: input.actorId,
          correlationId: randomUUID(),
          profileId: updated.id,
          code: String(updated.code),
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.deployment_profile.transitioned',
          actorId: input.actorId,
          subjectType: 'DEPLOYMENT_PROFILE',
          subjectId: updated.id,
          details: { from: current.profileStatus, to: input.toStatus },
        },
        client,
      );
      return updated;
    });
  }
}

export class CreateControlContractUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    verticalId: string;
    platformId: string;
    contractCode: string;
    contractVersion: string;
    schemaVersion: string;
    connectivityModel: string;
    supportedCapabilities?: unknown[];
    supportedControlOperations?: unknown[];
    s2sAuthPolicy?: Record<string, unknown>;
  }) {
    const platform = await this.repo.getPlatform(input.platformId);
    if (!platform) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Platform not found');
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, _enqueue) => {
      const contract = await this.repo.createContract(
        {
          verticalId: input.verticalId,
          platformId: input.platformId,
          contractCode: input.contractCode.trim(),
          contractVersion: input.contractVersion.trim(),
          schemaVersion: input.schemaVersion.trim(),
          supportedCapabilities: input.supportedCapabilities ?? [],
          supportedControlOperations: input.supportedControlOperations ?? [],
          connectivityModel: input.connectivityModel,
          s2sAuthPolicy: input.s2sAuthPolicy ?? {},
          signatureRequirements: {},
          publishedEvents: [],
          consumedEvents: [],
          backwardCompatible: true,
          forwardCompatible: false,
          versioningPolicy: {},
          effectiveFrom: null,
          deprecatedAt: null,
          contractStatus: ControlContractStatus.DRAFT,
          certificationEvidence: {},
          immutable: false,
          metadata: {},
          createdBy: input.actorId,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_CONTROL_CONTRACT,
          resourceId: contract.id,
          fromStatus: null,
          toStatus: contract.contractStatus,
          action: 'REGISTER',
          reason: null,
          actorId: input.actorId,
          details: { contractVersion: contract.contractVersion },
        },
        client,
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.control_contract.created',
          actorId: input.actorId,
          subjectType: 'VERTICAL_CONTROL_CONTRACT',
          subjectId: contract.id,
          details: { contractCode: contract.contractCode },
        },
        client,
      );
      return contract;
    });
  }
}

export class TransitionControlContractUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    toStatus: ControlContractStatus;
    reason?: string;
  }) {
    const current = await this.repo.getContract(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Control contract not found');
    assertContractTransition(current.contractStatus, input.toStatus, input.reason);
    const immutable =
      input.toStatus === ControlContractStatus.PUBLISHED ||
      input.toStatus === ControlContractStatus.DEPRECATED ||
      input.toStatus === ControlContractStatus.RETIRED;
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const updated = await this.repo.updateContract(
        input.id,
        {
          contractStatus: input.toStatus,
          immutable,
          effectiveFrom:
            input.toStatus === ControlContractStatus.PUBLISHED
              ? new Date()
              : current.effectiveFrom,
          deprecatedAt:
            input.toStatus === ControlContractStatus.DEPRECATED
              ? new Date()
              : current.deprecatedAt,
          updatedBy: input.actorId,
        },
        client,
      );
      await this.repo.appendHistory(
        {
          resourceType: RegistryResourceType.VERTICAL_CONTROL_CONTRACT,
          resourceId: updated.id,
          fromStatus: current.contractStatus,
          toStatus: input.toStatus,
          action: 'TRANSITION',
          reason: input.reason ?? null,
          actorId: input.actorId,
          details: { immutable },
        },
        client,
      );
      if (input.toStatus === ControlContractStatus.PUBLISHED) {
        await enqueue(
          createControlContractPublishedEvent({
            actorId: input.actorId,
            correlationId: randomUUID(),
            contractId: updated.id,
            contractVersion: updated.contractVersion,
          }),
        );
      }
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.control_contract.transitioned',
          actorId: input.actorId,
          subjectType: 'VERTICAL_CONTROL_CONTRACT',
          subjectId: updated.id,
          details: { from: current.contractStatus, to: input.toStatus },
        },
        client,
      );
      return updated;
    });
  }
}

export class UpdateControlContractDraftUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    id: string;
    patch: Partial<VerticalControlContract>;
  }) {
    const current = await this.repo.getContract(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Control contract not found');
    assertMutableContract(current.immutable, current.contractStatus);
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, _enqueue) => {
      const updated = await this.repo.updateContract(
        input.id,
        { ...input.patch, updatedBy: input.actorId },
        client,
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.control_contract.updated',
          actorId: input.actorId,
          subjectType: 'VERTICAL_CONTROL_CONTRACT',
          subjectId: updated.id,
          details: { contractCode: updated.contractCode },
        },
        client,
      );
      return updated;
    });
  }
}

export class EvaluateCompatibilityUseCase {
  constructor(
    private readonly repo: RegistryRepositoryPort,
    private readonly outbox: ControlPlaneOutboxTransactionService,
    private readonly audit: AuditEventRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    verticalRegistryId: string;
    technicalVersionId: string;
    platformId: string;
    environmentId: string;
    profileId: string;
    contractId: string;
    correlationId?: string;
  }) {
    const [vertical, version, platform, environment, profile, contract] = await Promise.all([
      this.repo.getVerticalRegistry(input.verticalRegistryId),
      this.repo.getTechnicalVersion(input.technicalVersionId),
      this.repo.getPlatform(input.platformId),
      this.repo.getEnvironment(input.environmentId),
      this.repo.getProfile(input.profileId),
      this.repo.getContract(input.contractId),
    ]);
    if (!vertical || !version || !platform || !environment || !profile || !contract) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'All compatibility references must exist',
        [
          {
            vertical: Boolean(vertical),
            version: Boolean(version),
            platform: Boolean(platform),
            environment: Boolean(environment),
            profile: Boolean(profile),
            contract: Boolean(contract),
          },
        ],
      );
    }

    const evaluation = evaluateRegistryCompatibility({
      vertical,
      technicalVersion: version,
      platform,
      environment,
      profile,
      contract,
      evaluatedBy: input.actorId,
      correlationId: input.correlationId,
    });
    return this.outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client, enqueue) => {
      const saved = await this.repo.saveCompatibilityEvaluation(evaluation, client);
      await enqueue(
        createCompatibilityEvaluatedEvent({
          actorId: input.actorId,
          correlationId: saved.correlationId,
          evaluationId: saved.id,
          result: saved.result,
        }),
      );
      await requireAudit(
        this.audit,
        {
          eventType: 'registry.compatibility.evaluated',
          actorId: input.actorId,
          subjectType: 'COMPATIBILITY_EVALUATION',
          subjectId: saved.id,
          details: { result: saved.result, reasons: saved.reasons },
        },
        client,
      );
      return saved;
    });
  }
}

export class ListRegistryResourcesUseCase {
  constructor(private readonly repo: RegistryRepositoryPort) {}

  listVerticals(filter: Parameters<RegistryRepositoryPort['listVerticalRegistries']>[0]) {
    return this.repo.listVerticalRegistries(filter);
  }
  getVertical(id: string) {
    return this.repo.getVerticalRegistry(id);
  }
  listVersions(verticalRegistryId: string, filter?: { limit?: number; offset?: number; status?: string }) {
    return this.repo.listTechnicalVersions(verticalRegistryId, filter);
  }
  getVersion(id: string) {
    return this.repo.getTechnicalVersion(id);
  }
  listPlatforms(filter: Parameters<RegistryRepositoryPort['listPlatforms']>[0]) {
    return this.repo.listPlatforms(filter);
  }
  getPlatform(id: string) {
    return this.repo.getPlatform(id);
  }
  listEnvironments(filter: Parameters<RegistryRepositoryPort['listEnvironments']>[0]) {
    return this.repo.listEnvironments(filter);
  }
  getEnvironment(id: string) {
    return this.repo.getEnvironment(id);
  }
  listProfiles(filter: Parameters<RegistryRepositoryPort['listProfiles']>[0]) {
    return this.repo.listProfiles(filter);
  }
  getProfile(id: string) {
    return this.repo.getProfile(id);
  }
  listContracts(filter: Parameters<RegistryRepositoryPort['listContracts']>[0]) {
    return this.repo.listContracts(filter);
  }
  getContract(id: string) {
    return this.repo.getContract(id);
  }
  listEvaluations(filter: Parameters<RegistryRepositoryPort['listCompatibilityEvaluations']>[0]) {
    return this.repo.listCompatibilityEvaluations(filter);
  }
  getEvaluation(id: string) {
    return this.repo.getCompatibilityEvaluation(id);
  }
  listHistory(filter: Parameters<RegistryRepositoryPort['listHistory']>[0]) {
    return this.repo.listHistory(filter);
  }
}
