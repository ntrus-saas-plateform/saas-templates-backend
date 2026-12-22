import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  assertVerticalVersionTransition,
  assertPublishedImmutable,
  VerticalReleaseType,
  VerticalVersionStatus,
  type EdgeVerticalVersion,
} from '../../domain/vertical/vertical-version.entity.js';
import { assertVerticalAccess } from '../../domain/vertical/vertical-access.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import type { VerticalVersionRepositoryPort } from '../../domain/ports/vertical-version-repository.port.js';

export class CreateVerticalVersionUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    scopeVerticalId?: string | null;
    verticalId: string;
    version: string;
    releaseName?: string | null;
    description?: string | null;
    releaseType: VerticalReleaseType;
    apiCompatibility?: string | null;
    eventCompatibility?: string | null;
    minimumBackendVersion?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<EdgeVerticalVersion> {
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'create_version',
    });
    const existing = await this.versions.listByVertical(input.verticalId);
    if (existing.some((v) => v.version === input.version)) {
      throw new DomainError(ErrorCode.CONFLICT, 'Vertical version already exists');
    }
    return this.versions.create({
      verticalId: input.verticalId,
      version: input.version,
      releaseName: input.releaseName,
      description: input.description,
      releaseType: input.releaseType,
      apiCompatibility: input.apiCompatibility,
      eventCompatibility: input.eventCompatibility,
      minimumBackendVersion: input.minimumBackendVersion,
      metadata: input.metadata,
      createdBy: input.actorId,
    });
  }
}

export class UpdateVerticalVersionDraftUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
  ) {}

  async execute(input: {
    id: string;
    scopeVerticalId?: string | null;
    releaseName?: string | null;
    description?: string | null;
    apiCompatibility?: string | null;
    eventCompatibility?: string | null;
    minimumBackendVersion?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<EdgeVerticalVersion> {
    const current = await this.versions.findById(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical version not found');
    const vertical = await this.verticals.findById(current.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'update_version',
    });
    assertPublishedImmutable(current.status);
    return this.versions.update(input.id, input);
  }
}

export class GetVerticalVersionUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
  ) {}

  async execute(
    id: string,
    scopeVerticalId?: string | null,
  ): Promise<EdgeVerticalVersion> {
    const version = await this.versions.findById(id);
    if (!version) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical version not found');
    const vertical = await this.verticals.findById(version.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'read_version',
    });
    return version;
  }
}

export class ListVerticalVersionsUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
  ) {}

  async execute(verticalId: string, scopeVerticalId?: string | null) {
    const vertical = await this.verticals.findById(verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'list_versions',
    });
    return this.versions.listByVertical(verticalId);
  }
}

export class TransitionVerticalVersionUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
  ) {}

  async execute(input: {
    verticalId: string;
    versionId: string;
    toStatus: VerticalVersionStatus | string;
    actorId: string;
    scopeVerticalId?: string | null;
  }): Promise<EdgeVerticalVersion> {
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'transition_version',
    });
    const version = await this.versions.findById(input.versionId);
    if (!version || version.verticalId !== input.verticalId) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical version not found');
    }
    const to = input.toStatus as VerticalVersionStatus;
    if (version.status === to) return version;
    if (to === VerticalVersionStatus.PUBLISHED) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Use the dedicated publish endpoint to publish a vertical version',
      );
    }
    assertVerticalVersionTransition(version.status, to);
    return this.versions.updateStatus(version.id, to);
  }
}

export class PublishVerticalVersionUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
  ) {}

  async execute(input: {
    verticalId: string;
    versionId: string;
    actorId: string;
    scopeVerticalId?: string | null;
  }): Promise<EdgeVerticalVersion> {
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'publish_version',
    });
    const version = await this.versions.findById(input.versionId);
    if (!version || version.verticalId !== input.verticalId) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical version not found');
    }
    if (version.status === VerticalVersionStatus.PUBLISHED) {
      return version;
    }
    assertVerticalVersionTransition(version.status, VerticalVersionStatus.PUBLISHED);
    const published = await this.versions.updateStatus(version.id, VerticalVersionStatus.PUBLISHED, {
      releaseDate: new Date(),
      effectiveFrom: new Date(),
    });
    if (!vertical.defaultVersionId) {
      await this.verticals.update(vertical.id, {
        defaultVersionId: published.id,
        updatedBy: input.actorId,
      });
    }
    return published;
  }
}
