import { describe, expect, it } from 'vitest';
import {
  CompatibilityStatus,
  CompatibilityTargetType,
  type ProductCompatibility,
} from '../../domain/product/product-compatibility.entity.js';
import {
  CommercialAvailability,
  ProductLifecycleStatus,
  type EdgeProduct,
} from '../../domain/product/product.entity.js';
import type { CompatibilityRepositoryPort } from '../../domain/ports/compatibility-repository.port.js';
import type { ProductRepositoryPort } from '../../domain/ports/product-repository.port.js';
import type { ProfileRepositoryPort } from '../../domain/ports/profile-repository.port.js';
import type { ExperienceRepositoryPort } from '../../domain/product-experience/experience-repository.port.js';
import type { BusinessProfileTemplate } from '../../domain/market/business-profile.entity.js';
import {
  GetPublicEcosystemBundleUseCase,
  GetPublicGetStartedCatalogUseCase,
} from './public-ecosystem.use-cases.js';

function product(
  partial: Partial<EdgeProduct> & Pick<EdgeProduct, 'id' | 'code' | 'slug' | 'name'>,
): EdgeProduct {
  return {
    shortDescription: null,
    description: null,
    verticalId: 'vert-1',
    productType: 'SAAS',
    lifecycleStatus: ProductLifecycleStatus.PUBLISHED,
    commercialAvailability: CommercialAvailability.AVAILABLE,
    technicalStatus: null,
    defaultVersionId: null,
    iconRef: null,
    metadata: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: null,
    updatedBy: null,
    rowVersion: 1,
    ...partial,
  };
}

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

function buildUseCases(input: {
  profiles?: BusinessProfileTemplate[];
  products?: EdgeProduct[];
  compat?: ProductCompatibility[];
}) {
  const profiles = input.profiles ?? [];
  const products = input.products ?? [];
  const compat = input.compat ?? [];

  const profileRepo: ProfileRepositoryPort = {
    findById: async (id) => profiles.find((p) => p.id === id) ?? null,
    findByCode: async (code) => profiles.find((p) => p.code === code) ?? null,
    list: async () => profiles,
    create: async () => {
      throw new Error('not used');
    },
    update: async () => {
      throw new Error('not used');
    },
  };

  const productRepo: ProductRepositoryPort = {
    findById: async (id) => products.find((p) => p.id === id) ?? null,
    findByCode: async (code) => products.find((p) => p.code === code) ?? null,
    list: async () => ({ items: products, total: products.length }),
    create: async () => {
      throw new Error('not used');
    },
    update: async () => {
      throw new Error('not used');
    },
    updateLifecycle: async () => {
      throw new Error('not used');
    },
  };

  const compatibilityRepo: CompatibilityRepositoryPort = {
    listByProduct: async (productId) =>
      compat.filter((c) => c.productId === productId),
    upsert: async () => {
      throw new Error('not used');
    },
  };

  const experienceRepo = {
    listApplications: async () => ({ items: [], total: 0 }),
  } as unknown as ExperienceRepositoryPort;

  const ecosystem = new GetPublicEcosystemBundleUseCase(
    profileRepo,
    productRepo,
    compatibilityRepo,
    experienceRepo,
  );
  const getStarted = new GetPublicGetStartedCatalogUseCase(ecosystem);
  return { ecosystem, getStarted };
}

describe('GetPublicEcosystemBundleUseCase / GetPublicGetStartedCatalogUseCase', () => {
  it('exposes marketingSlug on products and profile_product relationships', async () => {
    const pharmacy = profile({
      id: 'prof-pharmacy',
      code: 'INDEPENDENT_RETAIL_PHARMACY',
      name: 'Independent retail pharmacy',
      metadata: {
        slug: 'pharmacy',
        getStarted: true,
        getStartedActivity: {
          enabled: true,
          id: 'pharmacy',
          sortOrder: 10,
          labels: { en: 'Pharmacy', fr: 'Pharmacie', sw: 'Duka la dawa' },
        },
        headline: { en: 'Run your pharmacy', fr: 'Gérez votre pharmacie' },
      },
    });
    const syntix = product({
      id: 'prod-syntix',
      code: 'SYNTIX_PHARMA',
      slug: 'syntix-pharma',
      name: 'Syntix Pharma',
      shortDescription: 'Pharmacy ops',
      metadata: {
        hasPricing: true,
        configurable: true,
        copy: { fr: { name: 'Syntix Pharma (FR)', shortDescription: 'Opérations officine' } },
      },
    });
    const restaurantProduct = product({
      id: 'prod-rest',
      code: 'OKAPI_RESTAURANT',
      slug: 'okapi-restaurant',
      name: 'Okapi Restaurant',
      metadata: { marketingSlug: 'restaurant', hasPricing: true, configurable: true },
    });
    const restaurantProfile = profile({
      id: 'prof-rest',
      code: 'INDEPENDENT_RESTAURANT',
      name: 'Independent restaurant',
      metadata: {
        slug: 'restaurant',
        getStarted: true,
        getStartedActivity: {
          enabled: true,
          id: 'restaurant',
          sortOrder: 20,
          labels: { en: 'Restaurant', fr: 'Restaurant', sw: 'Mgahawa' },
        },
      },
    });

    const { ecosystem, getStarted } = buildUseCases({
      profiles: [pharmacy, restaurantProfile],
      products: [syntix, restaurantProduct],
      compat: [
        {
          id: 'c1',
          productId: syntix.id,
          productVersionId: null,
          targetType: CompatibilityTargetType.PROFILE,
          targetId: pharmacy.id,
          status: CompatibilityStatus.COMPATIBLE,
          justification: null,
          restrictions: {},
          evidence: {},
          validatedBy: null,
          validatedAt: null,
          createdAt: new Date(),
        },
        {
          id: 'c2',
          productId: restaurantProduct.id,
          productVersionId: null,
          targetType: CompatibilityTargetType.PROFILE,
          targetId: restaurantProfile.id,
          status: CompatibilityStatus.COMPATIBLE,
          justification: null,
          restrictions: {},
          evidence: {},
          validatedBy: null,
          validatedAt: null,
          createdAt: new Date(),
        },
      ],
    });

    const bundle = await ecosystem.execute();
    expect(bundle.products.map((p) => p.slug).sort()).toEqual([
      'restaurant',
      'syntix-pharma',
    ]);
    expect(
      bundle.relationships.filter((r) => r.type === 'profile_product'),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          fromSlug: 'pharmacy',
          toSlug: 'syntix-pharma',
        }),
        expect.objectContaining({
          fromSlug: 'restaurant',
          toSlug: 'restaurant',
        }),
      ]),
    );

    const catalog = await getStarted.execute({ locale: 'fr' });
    expect(catalog.locale).toBe('fr');
    const pharmacyCard = catalog.activities.find((a) => a.id === 'pharmacy');
    expect(pharmacyCard?.label).toBe('Pharmacie');
    expect(pharmacyCard?.headline).toBe('Gérez votre pharmacie');
    expect(pharmacyCard?.products.map((p) => p.slug)).toContain('syntix-pharma');
    // Product cards use the requested locale from metadata.copy, else the base copy
    const syntixCard = pharmacyCard?.products.find((p) => p.slug === 'syntix-pharma');
    expect(syntixCard?.name).toBe('Syntix Pharma (FR)');
    expect(syntixCard?.shortDescription).toBe('Opérations officine');
    expect(
      catalog.activities.find((a) => a.id === 'restaurant')?.products[0]?.name,
    ).toBe('Okapi Restaurant');

    // Only activities described by published metadata are offered
    expect(catalog.activities.some((a) => a.id === 'construction')).toBe(false);
    expect(catalog.activities.find((a) => a.id === 'restaurant')?.products[0]?.slug).toBe(
      'restaurant',
    );
  });

  it('uses only the latest compatibility decision per profile', async () => {
    const boutique = profile({ id: 'prof-boutique', code: 'BOUTIQUE', name: 'Boutique' });
    const shared = product({ id: 'prod-retail', code: 'OKAPI_RETAIL', slug: 'okapi-retail', name: 'Okapi Retail' });
    const own = product({ id: 'prod-boutique', code: 'OKAPI_BOUTIQUE', slug: 'okapi-boutique', name: 'Okapi Boutique' });
    const row = (id: string, productId: string, status: CompatibilityStatus, at: string) => ({
      id,
      productId,
      productVersionId: null,
      targetType: CompatibilityTargetType.PROFILE,
      targetId: boutique.id,
      status,
      justification: null,
      restrictions: {},
      evidence: {},
      validatedBy: null,
      validatedAt: null,
      createdAt: new Date(at),
    });
    const { ecosystem } = buildUseCases({
      profiles: [boutique],
      products: [shared, own],
      compat: [
        row('old', shared.id, CompatibilityStatus.COMPATIBLE, '2026-12-01T00:00:00Z'),
        row('new', shared.id, CompatibilityStatus.DEPRECATED, '2026-12-22T00:00:00Z'),
        row('own', own.id, CompatibilityStatus.COMPATIBLE, '2026-12-22T00:00:00Z'),
      ],
    });
    const bundle = await ecosystem.execute();
    expect(
      bundle.relationships.filter((r) => r.type === 'profile_product').map((r) => r.toSlug),
    ).toEqual(['okapi-boutique']);
  });

  it('offers every active profile when no getStarted metadata exists', async () => {
    const { getStarted } = buildUseCases({
      profiles: [
        profile({ id: 'p1', code: 'SOME_PROFILE', name: 'Some profile', metadata: {} }),
        profile({
          id: 'p2',
          code: 'RETIRED_PROFILE',
          name: 'Retired profile',
          status: 'ARCHIVED',
          metadata: {},
        }),
      ],
      products: [],
    });
    const catalog = await getStarted.execute({ locale: 'en' });
    expect(catalog.activities.map((a) => a.label)).toEqual(['Some profile']);
  });

  it('keeps only flagged profiles once at least one is flagged', async () => {
    const { getStarted } = buildUseCases({
      profiles: [
        profile({ id: 'p1', code: 'FLAGGED', name: 'Flagged', metadata: { getStarted: true } }),
        profile({ id: 'p2', code: 'NOT_FLAGGED', name: 'Not flagged', metadata: {} }),
      ],
      products: [],
    });
    const catalog = await getStarted.execute({ locale: 'en' });
    expect(catalog.activities.map((a) => a.label)).toEqual(['Flagged']);
  });
});
