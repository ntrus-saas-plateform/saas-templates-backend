import { describe, expect, it } from 'vitest';
import type { BusinessProfileTemplate } from '../../domain/market/business-profile.entity.js';
import type { ProfileRepositoryPort } from '../../domain/ports/profile-repository.port.js';
import type {
  BusinessProfileCatalogEntry,
  ClassifiedVertical,
  IndustryClassificationRepositoryPort,
  IndustrySector,
} from '../../domain/classification/industry-classification.port.js';
import {
  ListPublicBusinessProfilesUseCase,
  ListPublicIndustryVerticalsUseCase,
  projectPublicBusinessProfile,
} from './public-business-profiles.use-cases.js';

function profile(
  partial: Partial<BusinessProfileTemplate> &
    Pick<BusinessProfileTemplate, 'id' | 'code' | 'name'>,
): BusinessProfileTemplate {
  return {
    description: null,
    verticalId: 'vert-1',
    segmentId: null,
    status: 'ACTIVE',
    version: 1,
    attributesSchema: {},
    metadata: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  };
}

function classifiedVertical(
  overrides: Partial<ClassifiedVertical> = {},
): ClassifiedVertical {
  return {
    id: 'vert-1',
    code: 'PHARMACY',
    slug: 'pharmacy',
    displayName: 'Pharmacy vertical',
    description: 'Retail pharmacy operations',
    status: 'ACTIVE',
    iconRef: 'icon:pharmacy',
    visualIdentityRef: null,
    imageRef: 'https://assets.example.test/pharmacy.webp',
    themeColors: { primary: '#123456' },
    translations: { fr: { displayName: 'Verticale pharmacie' } },
    configurationVersion: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    sectors: [{ id: 'sector-health', code: 'HEALTH', name: 'Health', isPrimary: true }],
    profiles: [{ id: 'profile-clinic', code: 'CLINIC', name: 'Clinic', isPrimary: true }],
    applications: [],
    ...overrides,
  };
}

function sector(partial: Partial<IndustrySector> = {}): IndustrySector {
  return {
    id: 'sector-health',
    code: 'HEALTH',
    name: 'Health',
    description: 'Health sector',
    iconRef: 'icon:health',
    imageRef: 'https://assets.example.test/health.webp',
    translations: { fr: { name: 'Santé', description: 'Secteur de la santé' } },
    parentSectorId: null,
    status: 'ACTIVE',
    version: 1,
    externalTaxonomy: null,
    externalCode: null,
    metadata: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  };
}

function catalogProfile(
  partial: Partial<BusinessProfileCatalogEntry> = {},
): BusinessProfileCatalogEntry {
  return {
    id: 'profile-clinic',
    code: 'CLINIC',
    name: 'Clinic',
    description: 'Clinic operations',
    iconRef: null,
    imageRef: null,
    translations: {},
    status: 'ACTIVE',
    version: 1,
    needsReview: false,
    metadata: {},
    sectorIds: ['sector-health'],
    verticalCount: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  };
}

function classificationRepository(
  verticals: ClassifiedVertical[] = [classifiedVertical()],
): Pick<
  IndustryClassificationRepositoryPort,
  'listSectors' | 'listProfiles' | 'listClassifiedVerticals'
> {
  return {
    listSectors: async () => [sector()],
    listProfiles: async () => [catalogProfile()],
    listClassifiedVerticals: async (filter) => {
      const items = verticals.filter(
        (vertical) =>
          (!filter.verticalIds || filter.verticalIds.includes(vertical.id)) &&
          (!filter.status || vertical.status === filter.status),
      );
      return { items, total: items.length };
    },
  };
}

describe('public-business-profiles projection', () => {
  it('projects orientation + architecture from metadata', () => {
    const row = profile({
      id: 'p1',
      code: 'PHARMACY',
      name: 'Pharmacy',
      metadata: {
        slug: 'pharmacy',
        category: 'pharmaceutical',
        architecture: {
          orientation: 'hybrid',
          status: 'target_to_validate',
          essentialDomains: { en: ['Dispensation'] },
          applications: [{ applicationSlug: 'pos-pharmacy', fitment: 'required' }],
        },
      },
    });
    const projected = projectPublicBusinessProfile(row, 'en');
    expect(projected.slug).toBe('pharmacy');
    expect(projected.category).toBe('pharmaceutical');
    expect(projected.orientation).toBe('hybrid');
    expect(projected.architectureStatus).toBe('target_to_validate');
    expect(projected.architecture?.applications[0]?.fitment).toBe('required');
  });

  it('filters list by orientation', async () => {
    const rows = [
      profile({
        id: 'p1',
        code: 'PHARMACY',
        name: 'Pharmacy',
        metadata: {
          slug: 'pharmacy',
          architecture: {
            orientation: 'hybrid',
            status: 'target_to_validate',
            essentialDomains: { en: ['A'] },
            applications: [],
          },
        },
      }),
      profile({
        id: 'p2',
        code: 'RESTAURANT',
        name: 'Restaurant',
        metadata: {
          slug: 'restaurant',
          architecture: {
            orientation: 'operations_first',
            status: 'target_to_validate',
            essentialDomains: { en: ['B'] },
            applications: [],
          },
        },
      }),
    ];
    const repo: ProfileRepositoryPort = {
      findById: async () => null,
      findByCode: async () => null,
      list: async () => rows,
      create: async () => {
        throw new Error('unused');
      },
      update: async () => {
        throw new Error('unused');
      },
    };
    const useCase = new ListPublicBusinessProfilesUseCase(
      repo,
      classificationRepository(),
    );
    const result = await useCase.execute({ orientation: 'operations_first' });
    expect(result.total).toBe(1);
    expect(result.items[0]?.code).toBe('RESTAURANT');
    expect(result.items[0]?.vertical?.displayName).toBe('Pharmacy vertical');
  });

  it('localizes classifications and filters profiles by assigned sector', async () => {
    const repo: ProfileRepositoryPort = {
      findById: async () => null,
      findByCode: async () => null,
      list: async () => [
        profile({
          id: 'p1',
          code: 'PHARMACY',
          name: 'Pharmacy',
          metadata: { slug: 'pharmacy' },
        }),
      ],
      create: async () => {
        throw new Error('unused');
      },
      update: async () => {
        throw new Error('unused');
      },
    };
    const useCase = new ListPublicBusinessProfilesUseCase(
      repo,
      classificationRepository(),
    );
    const result = await useCase.execute({
      locale: 'fr',
      sectorId: 'sector-health',
    });
    expect(result.total).toBe(1);
    expect(result.items[0]?.vertical?.displayName).toBe('Verticale pharmacie');
    expect(result.items[0]?.vertical?.sectors[0]?.name).toBe('Santé');
    expect(result.items[0]?.vertical?.profiles[0]?.id).toBe('profile-clinic');
  });

  it('filters by the profile own sector before falling back to its vertical sectors', async () => {
    const repo: ProfileRepositoryPort = {
      findById: async () => null,
      findByCode: async () => null,
      list: async () => [
        profile({ id: 'p-dental', code: 'DENTAL_CLINIC', name: 'Dental', metadata: { sectorCode: 'HEALTH' } }),
        profile({ id: 'p-fuel', code: 'FUEL_STATION', name: 'Fuel', metadata: { sectorCode: 'AUTOMOTIVE' } }),
        profile({ id: 'p-none', code: 'CAFE', name: 'Cafe' }),
      ],
      create: async () => {
        throw new Error('unused');
      },
      update: async () => {
        throw new Error('unused');
      },
    };
    const useCase = new ListPublicBusinessProfilesUseCase(repo, classificationRepository());
    const result = await useCase.execute({ sectorId: 'sector-health' });
    // FUEL_STATION shares the vertical (which touches HEALTH) but declares its own sector.
    expect(result.items.map((item) => item.code).sort()).toEqual(['CAFE', 'DENTAL_CLINIC']);
  });

  it('does not publish profiles attached to inactive verticals', async () => {
    const repo: ProfileRepositoryPort = {
      findById: async () => null,
      findByCode: async () => null,
      list: async () => [profile({ id: 'p1', code: 'PHARMACY', name: 'Pharmacy' })],
      create: async () => {
        throw new Error('unused');
      },
      update: async () => {
        throw new Error('unused');
      },
    };
    const useCase = new ListPublicBusinessProfilesUseCase(
      repo,
      classificationRepository([classifiedVertical({ status: 'INACTIVE' })]),
    );
    const result = await useCase.execute();
    expect(result.total).toBe(0);
  });

  it('lists active verticals with localized managed classifications', async () => {
    const useCase = new ListPublicIndustryVerticalsUseCase(
      classificationRepository([
        classifiedVertical(),
        classifiedVertical({
          id: 'vert-2',
          status: 'INACTIVE',
          slug: 'inactive',
        }),
      ]),
    );
    const result = await useCase.execute({ locale: 'fr', page: 1, pageSize: 1 });
    expect(result.total).toBe(1);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.displayName).toBe('Verticale pharmacie');
    expect(result.items[0]?.sectors[0]?.name).toBe('Santé');
    expect(result.items[0]?.profiles[0]?.id).toBe('profile-clinic');
    expect(result.pageSize).toBe(1);
  });

  it('serves the console editorial pack for the requested locale, falling back to EN', () => {
    const row = profile({
      id: 'p-ed',
      code: 'PHARMACY',
      name: 'Pharmacy',
      metadata: {
        editorial: {
          en: { headline: 'Run the counter', introduction: 'Intro', workflows: ['Receive'] },
          fr: { headline: 'Tenir le comptoir', introduction: 'Intro FR', workflows: ['Réceptionner'] },
        },
      },
    });

    const fr = projectPublicBusinessProfile(row, 'fr');
    expect(fr.editorialLocale).toBe('fr');
    expect(fr.editorial?.headline).toBe('Tenir le comptoir');
    expect(fr.metadata).not.toHaveProperty('editorial');

    const sw = projectPublicBusinessProfile(row, 'sw');
    expect(sw.editorialLocale).toBe('en');
    expect(sw.editorial?.headline).toBe('Run the counter');

    const none = projectPublicBusinessProfile(profile({ id: 'p-0', code: 'CAFE', name: 'Cafe' }), 'en');
    expect(none.editorial).toBeNull();
    expect(none.editorialLocale).toBeNull();
  });

  it('infers category from PROFILE_CATEGORY_BY_CODE when metadata.category missing', () => {
    const projected = projectPublicBusinessProfile(
      profile({
        id: 'p3',
        code: 'SUPERMARKET',
        name: 'Supermarket',
        metadata: { slug: 'supermarket' },
      }),
      'en',
    );
    expect(projected.category).toBe('retail_commerce');
  });
});
