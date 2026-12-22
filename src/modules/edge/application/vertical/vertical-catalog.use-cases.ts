import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  assertCatalogLifecycleTransition,
  CommercialAvailability,
  isCatalogMutable,
  CatalogLifecycleStatus,
  type VerticalCatalog,
} from '../../domain/vertical/vertical-catalog.entity.js';
import {
  assertVerticalAccess,
  resolveVerticalListVerticalFilter,
} from '../../domain/vertical/vertical-access.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import type { VerticalRepositoryPort } from '../../domain/ports/vertical-repository.port.js';

export class CreateVerticalCatalogUseCase {
  constructor(
    private readonly catalogs: VerticalCatalogRepositoryPort,
    private readonly verticals: VerticalRepositoryPort,
  ) {}

  async execute(input: {
    actorId: string;
    scopeVerticalId?: string | null;
    code: string;
    slug: string;
    name: string;
    shortDescription?: string | null;
    description?: string | null;
    verticalId: string;
    verticalType?: string | null;
    technicalStatus?: string | null;
    commercialAvailability?: CommercialAvailability;
    iconRef?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<VerticalCatalog> {
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: input.verticalId,
      action: 'create',
    });
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    if (await this.catalogs.findByCode(input.code)) {
      throw new DomainError(ErrorCode.CONFLICT, 'Vertical code already exists');
    }
    return this.catalogs.create({
      ...input,
      createdBy: input.actorId,
    });
  }
}

export class UpdateVerticalCatalogUseCase {
  constructor(private readonly catalogs: VerticalCatalogRepositoryPort) {}

  async execute(input: {
    id: string;
    actorId: string;
    scopeVerticalId?: string | null;
    name?: string;
    shortDescription?: string | null;
    description?: string | null;
    verticalType?: string | null;
    technicalStatus?: string | null;
    commercialAvailability?: CommercialAvailability;
    iconRef?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<VerticalCatalog> {
    const current = await this.catalogs.findById(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: current.verticalId,
      action: 'update',
    });
    if (!isCatalogMutable(current.lifecycleStatus)) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        `Cannot update vertical in status ${current.lifecycleStatus}`,
      );
    }
    const updated = await this.catalogs.update(input.id, {
      ...input,
      updatedBy: input.actorId,
    });
    if (current.lifecycleStatus === CatalogLifecycleStatus.DRAFT) {
      assertCatalogLifecycleTransition(
        current.lifecycleStatus,
        CatalogLifecycleStatus.CONFIGURING,
      );
      return this.catalogs.updateLifecycle(updated.id, CatalogLifecycleStatus.CONFIGURING, {
        updatedBy: input.actorId,
      });
    }
    return updated;
  }
}

export class GetVerticalCatalogUseCase {
  constructor(private readonly catalogs: VerticalCatalogRepositoryPort) {}

  async execute(
    id: string,
    scopeVerticalId?: string | null,
  ): Promise<VerticalCatalog> {
    const vertical = await this.catalogs.findById(id);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'read',
    });
    return vertical;
  }
}

export class ListVerticalCatalogsUseCase {
  constructor(private readonly catalogs: VerticalCatalogRepositoryPort) {}

  async execute(input: {
    page: number;
    limit: number;
    verticalId?: string;
    status?: CatalogLifecycleStatus;
    scopeVerticalId?: string | null;
  }) {
    const verticalId = resolveVerticalListVerticalFilter({
      scopeVerticalId: input.scopeVerticalId,
      requestedVerticalId: input.verticalId,
    });
    return this.catalogs.list({
      page: input.page,
      limit: input.limit,
      verticalId,
      status: input.status,
    });
  }
}

export class TransitionVerticalLifecycleUseCase {
  constructor(private readonly catalogs: VerticalCatalogRepositoryPort) {}

  async execute(input: {
    id: string;
    actorId: string;
    toStatus: CatalogLifecycleStatus;
    scopeVerticalId?: string | null;
  }): Promise<VerticalCatalog> {
    const current = await this.catalogs.findById(input.id);
    if (!current) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: current.verticalId,
      action: 'lifecycle',
    });
    assertCatalogLifecycleTransition(current.lifecycleStatus, input.toStatus);
    return this.catalogs.updateLifecycle(current.id, input.toStatus, {
      updatedBy: input.actorId,
    });
  }
}
