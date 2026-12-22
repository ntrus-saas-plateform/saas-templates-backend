import { describe, expect, it, vi } from 'vitest';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  CommercialAvailability,
  CatalogLifecycleStatus,
} from '../../domain/vertical/vertical-catalog.entity.js';
import {
  CreateVerticalCatalogUseCase,
  GetVerticalCatalogUseCase,
  ListVerticalCatalogsUseCase,
  UpdateVerticalCatalogUseCase,
} from './vertical-catalog.use-cases.js';

const pharmacyVertical = {
  id: 'prod-pharmacy',
  code: 'PHARM_MGMT',
  slug: 'pharmacy-mgmt',
  name: 'Pharmacy Management',
  shortDescription: null,
  description: null,
  verticalId: 'vertical-pharmacy',
  verticalType: null,
  lifecycleStatus: CatalogLifecycleStatus.CONFIGURING,
  technicalStatus: null,
  commercialAvailability: CommercialAvailability.UNAVAILABLE,
  defaultVersionId: null,
  iconRef: null,
  metadata: {},
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: 'actor-1',
  updatedBy: null,
  rowVersion: 1,
};

describe('Vertical vertical isolation', () => {
  it('blocks restaurant workspace from updating a pharmacy vertical', async () => {
    const catalogs = {
      findById: vi.fn().mockResolvedValue(pharmacyVertical),
      update: vi.fn(),
      updateLifecycle: vi.fn(),
    };
    const useCase = new UpdateVerticalCatalogUseCase(catalogs as never);

    await expect(
      useCase.execute({
        id: pharmacyVertical.id,
        actorId: 'restaurant-admin',
        scopeVerticalId: 'vertical-restaurant',
        name: 'Hijacked',
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
    expect(catalogs.update).not.toHaveBeenCalled();
  });

  it('blocks restaurant workspace from reading a pharmacy vertical', async () => {
    const catalogs = {
      findById: vi.fn().mockResolvedValue(pharmacyVertical),
    };
    const useCase = new GetVerticalCatalogUseCase(catalogs as never);

    await expect(
      useCase.execute(pharmacyVertical.id, 'vertical-restaurant'),
    ).rejects.toBeInstanceOf(DomainError);
  });

  it('forces list filter to workspace vertical', async () => {
    const catalogs = {
      list: vi.fn().mockResolvedValue({ items: [], total: 0 }),
    };
    const useCase = new ListVerticalCatalogsUseCase(catalogs as never);

    await useCase.execute({
      page: 1,
      limit: 20,
      verticalId: 'vertical-restaurant',
      scopeVerticalId: 'vertical-pharmacy',
    }).catch(() => undefined);

    await expect(
      useCase.execute({
        page: 1,
        limit: 20,
        verticalId: 'vertical-restaurant',
        scopeVerticalId: 'vertical-pharmacy',
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
  });

  it('allows global scope to create in any vertical', async () => {
    const verticals = {
      findById: vi.fn().mockResolvedValue({
        id: 'vertical-pharmacy',
        code: 'PHARMACY',
        slug: 'pharmacy',
        displayName: 'Pharmacy',
      }),
    };
    const catalogs = {
      findByCode: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue(pharmacyVertical),
    };
    const useCase = new CreateVerticalCatalogUseCase(catalogs as never, verticals as never);

    await useCase.execute({
      actorId: 'global-admin',
      scopeVerticalId: null,
      code: 'PHARMACY',
      slug: 'pharmacy',
      name: 'Pharmacy',
      verticalId: 'vertical-pharmacy',
    });

    expect(catalogs.create).toHaveBeenCalled();
  });

  it('blocks workspace create into a foreign vertical', async () => {
    const useCase = new CreateVerticalCatalogUseCase(
      { findByCode: vi.fn(), create: vi.fn() } as never,
      { findById: vi.fn() } as never,
    );

    await expect(
      useCase.execute({
        actorId: 'restaurant-admin',
        scopeVerticalId: 'vertical-restaurant',
        code: 'X',
        slug: 'x',
        name: 'X',
        verticalId: 'vertical-pharmacy',
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
  });
});
