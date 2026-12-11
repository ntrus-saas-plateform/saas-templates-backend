import { describe, expect, it, vi } from 'vitest';
import type { IndustryClassificationRepositoryPort } from '../../domain/classification/industry-classification.port.js';
import { IndustryClassificationUseCases } from './industry-classification.use-cases.js';

function createRepository(): IndustryClassificationRepositoryPort {
  return {
    listSectors: vi.fn().mockResolvedValue([
      {
        id: 'sector-a',
        code: 'A',
        name: 'Sector A',
        description: null,
        iconRef: null,
        imageRef: null,
        translations: {},
        parentSectorId: null,
        status: 'ACTIVE',
        version: 1,
        externalTaxonomy: null,
        externalCode: null,
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'sector-b',
        code: 'B',
        name: 'Sector B',
        description: null,
        iconRef: null,
        imageRef: null,
        translations: {},
        parentSectorId: 'sector-a',
        status: 'ACTIVE',
        version: 1,
        externalTaxonomy: null,
        externalCode: null,
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]),
    createSector: vi.fn(),
    updateSector: vi.fn(),
    deleteSector: vi.fn(),
    listProfiles: vi.fn().mockResolvedValue([]),
    createProfile: vi.fn(),
    updateProfile: vi.fn(),
    deleteProfile: vi.fn(),
    getVerticalClassification: vi.fn().mockImplementation(async (verticalId: string) => ({
      verticalId,
      sectors: [],
      profiles: [],
    })),
    setVerticalClassification: vi.fn().mockResolvedValue({
      verticalId: 'vertical-id',
      sectors: [],
      profiles: [],
    }),
    listGroups: vi.fn(),
    listVerticalsByGroup: vi.fn(),
    listClassifiedVerticals: vi.fn(),
  };
}

describe('IndustryClassificationUseCases', () => {
  it('rejects sector hierarchy cycles before persistence', async () => {
    const repository = createRepository();
    const useCases = new IndustryClassificationUseCases(repository);

    await expect(
      useCases.updateSector({ id: 'sector-a', parentSectorId: 'sector-b' }),
    ).rejects.toThrow('Sector hierarchy cannot contain a cycle');
    expect(repository.updateSector).not.toHaveBeenCalled();
  });

  it('rejects more than one primary sector or profile', async () => {
    const repository = createRepository();
    const useCases = new IndustryClassificationUseCases(repository);

    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [
          { sectorId: 'sector-a', isPrimary: true },
          { sectorId: 'sector-b', isPrimary: true },
        ],
        profiles: [],
      }),
    ).rejects.toThrow('Only one primary sector is allowed');

    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [],
        profiles: [
          { profileId: 'profile-a', isPrimary: true },
          { profileId: 'profile-b', isPrimary: true },
        ],
      }),
    ).rejects.toThrow('Only one primary profile is allowed');
    expect(repository.setVerticalClassification).not.toHaveBeenCalled();
  });

  it('rejects duplicate assignments instead of silently deduplicating them', async () => {
    const repository = createRepository();
    const useCases = new IndustryClassificationUseCases(repository);

    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [
          { sectorId: 'sector-a', isPrimary: false },
          { sectorId: 'sector-a', isPrimary: true },
        ],
        profiles: [],
      }),
    ).rejects.toThrow('Duplicate classification assignments');
    expect(repository.setVerticalClassification).not.toHaveBeenCalled();
  });

  it('requires a primary classification whenever assignments are present', async () => {
    const repository = createRepository();
    const useCases = new IndustryClassificationUseCases(repository);

    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [{ sectorId: 'sector-a', isPrimary: false }],
        profiles: [],
      }),
    ).rejects.toThrow('Exactly one primary sector is required');
    expect(repository.setVerticalClassification).not.toHaveBeenCalled();
  });

  it('keeps already assigned inactive sectors while blocking new assignments', async () => {
    const repository = createRepository();
    const inactiveSector = {
      id: 'sector-inactive',
      code: 'INACTIVE',
      name: 'Inactive sector',
      description: null,
      iconRef: null,
      imageRef: null,
      translations: {},
      parentSectorId: null,
      status: 'INACTIVE' as const,
      version: 1,
      externalTaxonomy: null,
      externalCode: null,
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    vi.mocked(repository.listSectors).mockResolvedValue([
      ...(await repository.listSectors()),
      inactiveSector,
    ]);
    vi.mocked(repository.getVerticalClassification).mockResolvedValue({
      verticalId: 'vertical-id',
      sectors: [
        {
          sectorId: inactiveSector.id,
          isPrimary: true,
          needsReview: false,
        },
      ],
      profiles: [],
    });
    const useCases = new IndustryClassificationUseCases(repository);

    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [{ sectorId: inactiveSector.id, isPrimary: true }],
        profiles: [],
      }),
    ).resolves.toHaveProperty('verticalId', 'vertical-id');
    expect(repository.setVerticalClassification).toHaveBeenCalledOnce();

    vi.mocked(repository.getVerticalClassification).mockResolvedValue({
      verticalId: 'vertical-id',
      sectors: [],
      profiles: [],
    });
    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [{ sectorId: inactiveSector.id, isPrimary: true }],
        profiles: [],
      }),
    ).rejects.toThrow('Only active industry sectors can be newly assigned');
  });

  it('keeps already assigned inactive profiles while blocking new assignments', async () => {
    const repository = createRepository();
    const inactiveProfile = {
      id: 'profile-inactive',
      code: 'INACTIVE',
      name: 'Inactive profile',
      description: null,
      iconRef: null,
      imageRef: null,
      translations: {},
      status: 'INACTIVE' as const,
      version: 1,
      needsReview: false,
      metadata: {},
      sectorIds: [],
      verticalCount: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    vi.mocked(repository.listProfiles).mockResolvedValue([inactiveProfile]);
    vi.mocked(repository.getVerticalClassification).mockResolvedValue({
      verticalId: 'vertical-id',
      sectors: [],
      profiles: [
        {
          profileId: inactiveProfile.id,
          profileTemplateId: null,
          isPrimary: true,
          needsReview: false,
        },
      ],
    });
    const useCases = new IndustryClassificationUseCases(repository);

    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [],
        profiles: [{ profileId: inactiveProfile.id, isPrimary: true }],
      }),
    ).resolves.toHaveProperty('verticalId', 'vertical-id');
    expect(repository.setVerticalClassification).toHaveBeenCalledOnce();

    vi.mocked(repository.getVerticalClassification).mockResolvedValue({
      verticalId: 'vertical-id',
      sectors: [],
      profiles: [],
    });
    await expect(
      useCases.setVerticalClassification({
        verticalId: 'vertical-id',
        sectors: [],
        profiles: [{ profileId: inactiveProfile.id, isPrimary: true }],
      }),
    ).rejects.toThrow('Only active business profiles can be newly assigned');
  });

  it('rejects stale sector edits', async () => {
    const repository = createRepository();
    const useCases = new IndustryClassificationUseCases(repository);

    await expect(
      useCases.updateSector({
        id: 'sector-a',
        name: 'Updated',
        expectedVersion: 2,
      }),
    ).rejects.toThrow('Sector changed since it was loaded');
    expect(repository.updateSector).not.toHaveBeenCalled();
  });

});
