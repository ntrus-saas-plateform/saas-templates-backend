import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type {
  ClassifiedVerticalFilter,
  ClassificationTranslations,
  ClassificationStatus,
  IndustryClassificationRepositoryPort,
} from '../../domain/classification/industry-classification.port.js';
import {
  APPLICATION_FAMILIES,
  APPLICATION_FITMENTS,
  MOBILE_PLATFORMS,
  type ApplicationFamily,
  type ApplicationFitment,
  type MobilePlatform,
} from '../../domain/market/profile-architecture.js';

const VALID_STATUSES: readonly ClassificationStatus[] = [
  'DRAFT',
  'ACTIVE',
  'INACTIVE',
  'ARCHIVED',
];

function normalizeCode(code: string): string {
  if (typeof code !== 'string') {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Code is required');
  }
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9_-]{1,63}$/.test(normalized)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Code must contain 2 to 64 uppercase letters, numbers, underscores, or hyphens',
    );
  }
  return normalized;
}

function validateStatus(status?: string): ClassificationStatus | undefined {
  if (status === undefined) return undefined;
  if (!VALID_STATUSES.includes(status as ClassificationStatus)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Invalid classification status',
    );
  }
  return status as ClassificationStatus;
}

function validateName(name: string | undefined, required = false): void {
  if (required && (typeof name !== 'string' || !name.trim())) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Name is required');
  }
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Name is required');
  }
}

function uniqueIds(ids: unknown): string[] {
  if (
    !Array.isArray(ids) ||
    !ids.every((id) => typeof id === 'string' && id.trim())
  ) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Assignments must contain valid IDs',
    );
  }
  const values: string[] = ids;
  if (new Set(values).size !== values.length) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Duplicate classification assignments',
    );
  }
  return values;
}

function optionalText(
  value: string | null | undefined,
): string | null | undefined {
  if (value === undefined || value === null) return value;
  if (typeof value !== 'string') {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Optional text fields must be strings',
    );
  }
  return value.trim() || null;
}

function validateExternalCodePair(
  taxonomy: string | null | undefined,
  code: string | null | undefined,
): void {
  if (Boolean(taxonomy) !== Boolean(code)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'External taxonomy and external code must be provided together',
    );
  }
}

function validateTranslations(
  translations?: ClassificationTranslations,
): ClassificationTranslations | undefined {
  if (translations === undefined) return undefined;
  for (const [locale, content] of Object.entries(translations)) {
    if (
      !['en', 'fr', 'sw'].includes(locale) ||
      !content ||
      typeof content !== 'object' ||
      Array.isArray(content) ||
      (content.name !== undefined &&
        (typeof content.name !== 'string' || !content.name.trim())) ||
      (content.description !== undefined &&
        content.description !== null &&
        typeof content.description !== 'string')
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Translations must contain valid en, fr, or sw names and descriptions',
      );
    }
  }
  return translations;
}

export class IndustryClassificationUseCases {
  constructor(
    private readonly repository: IndustryClassificationRepositoryPort,
  ) {}

  listSectors(filter?: {
    status?: string;
    search?: string;
    parentSectorId?: string;
  }) {
    return this.repository.listSectors({
      ...filter,
      status: validateStatus(filter?.status),
    });
  }

  async createSector(input: {
    code: string;
    name: string;
    description?: string | null;
    parentSectorId?: string | null;
    status?: string;
    externalTaxonomy?: string | null;
    externalCode?: string | null;
    metadata?: Record<string, unknown>;
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }) {
    validateName(input.name, true);
    const externalTaxonomy = optionalText(input.externalTaxonomy);
    const externalCode = optionalText(input.externalCode);
    validateExternalCodePair(externalTaxonomy, externalCode);
    const sectors = await this.repository.listSectors();
    if (
      input.parentSectorId &&
      !sectors.some((sector) => sector.id === input.parentSectorId)
    ) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Parent sector not found',
      );
    }
    return this.repository.createSector({
      ...input,
      code: normalizeCode(input.code),
      externalTaxonomy,
      externalCode,
      status: validateStatus(input.status),
      iconRef: optionalText(input.iconRef),
      imageRef: optionalText(input.imageRef),
      translations: validateTranslations(input.translations),
    });
  }

  async updateSector(input: {
    id: string;
    name?: string;
    description?: string | null;
    parentSectorId?: string | null;
    status?: string;
    expectedVersion?: number;
    externalTaxonomy?: string | null;
    externalCode?: string | null;
    metadata?: Record<string, unknown>;
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }) {
    validateName(input.name);
    const sectors = await this.repository.listSectors();
    const current = sectors.find((sector) => sector.id === input.id);
    if (!current)
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Sector not found');
    if (
      input.expectedVersion !== undefined &&
      input.expectedVersion !== current.version
    ) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Sector changed since it was loaded',
      );
    }
    const externalTaxonomy =
      input.externalTaxonomy !== undefined
        ? optionalText(input.externalTaxonomy)
        : current.externalTaxonomy;
    const externalCode =
      input.externalCode !== undefined
        ? optionalText(input.externalCode)
        : current.externalCode;
    validateExternalCodePair(externalTaxonomy, externalCode);
    if (input.parentSectorId) {
      let parentId: string | null = input.parentSectorId;
      const visited = new Set<string>();
      while (parentId) {
        if (parentId === current.id || visited.has(parentId)) {
          throw new DomainError(
            ErrorCode.VALIDATION_ERROR,
            'Sector hierarchy cannot contain a cycle',
          );
        }
        visited.add(parentId);
        const parent = sectors.find((sector) => sector.id === parentId);
        if (!parent)
          throw new DomainError(
            ErrorCode.RESOURCE_NOT_FOUND,
            'Parent sector not found',
          );
        parentId = parent.parentSectorId;
      }
    }
    return this.repository.updateSector({
      ...input,
      externalTaxonomy,
      externalCode,
      status: validateStatus(input.status),
      expectedVersion: input.expectedVersion,
      iconRef:
        input.iconRef !== undefined ? optionalText(input.iconRef) : undefined,
      imageRef:
        input.imageRef !== undefined ? optionalText(input.imageRef) : undefined,
      translations: validateTranslations(input.translations),
    });
  }

  deleteSector(id: string) {
    return this.repository.deleteSector(id);
  }

  listProfiles(filter?: {
    status?: string;
    search?: string;
    sectorId?: string;
  }) {
    return this.repository.listProfiles({
      ...filter,
      status: validateStatus(filter?.status),
    });
  }

  async createProfile(input: {
    code: string;
    name: string;
    description?: string | null;
    status?: string;
    metadata?: Record<string, unknown>;
    sectorIds?: string[];
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }) {
    validateName(input.name, true);
    const sectorIds = uniqueIds(input.sectorIds ?? []);
    await this.assertSectorsExist(sectorIds, true);
    return this.repository.createProfile({
      ...input,
      code: normalizeCode(input.code),
      status: validateStatus(input.status),
      sectorIds,
      iconRef: optionalText(input.iconRef),
      imageRef: optionalText(input.imageRef),
      translations: validateTranslations(input.translations),
    });
  }

  async updateProfile(input: {
    id: string;
    name?: string;
    description?: string | null;
    status?: string;
    expectedVersion?: number;
    metadata?: Record<string, unknown>;
    sectorIds?: string[];
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }) {
    validateName(input.name);
    if (input.sectorIds) {
      const sectorIds = uniqueIds(input.sectorIds);
      await this.assertSectorsExist(sectorIds, true);
      input.sectorIds = sectorIds;
    }
    const profile = await this.repository.updateProfile({
      ...input,
      status: validateStatus(input.status),
      iconRef:
        input.iconRef !== undefined ? optionalText(input.iconRef) : undefined,
      imageRef:
        input.imageRef !== undefined ? optionalText(input.imageRef) : undefined,
      translations: validateTranslations(input.translations),
    });
    if (!profile)
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Profile not found');
    return profile;
  }

  deleteProfile(id: string) {
    return this.repository.deleteProfile(id);
  }

  getVerticalClassification(verticalId: string) {
    return this.repository.getVerticalClassification(verticalId);
  }

  async setVerticalClassification(input: {
    verticalId: string;
    sectors: Array<{ sectorId: string; isPrimary: boolean }>;
    profiles: Array<{
      profileId: string;
      profileTemplateId?: string | null;
      isPrimary: boolean;
    }>;
  }) {
    if (!Array.isArray(input.sectors) || !Array.isArray(input.profiles)) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Sector and business profile assignments must be arrays',
      );
    }
    const sectors = input.sectors.map((item) => {
      if (
        !item ||
        typeof item.sectorId !== 'string' ||
        !item.sectorId.trim() ||
        typeof item.isPrimary !== 'boolean'
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Invalid sector assignment',
        );
      }
      return item;
    });
    const profiles = input.profiles.map((item) => {
      if (
        !item ||
        typeof item.profileId !== 'string' ||
        !item.profileId.trim() ||
        typeof item.isPrimary !== 'boolean'
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Invalid business profile assignment',
        );
      }
      if (
        item.profileTemplateId !== undefined &&
        item.profileTemplateId !== null &&
        (typeof item.profileTemplateId !== 'string' ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            item.profileTemplateId,
          ))
      ) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Invalid vertical profile template ID',
        );
      }
      return item;
    });
    const sectorIds = uniqueIds(sectors.map((item) => item.sectorId));
    const profileIds = uniqueIds(profiles.map((item) => item.profileId));
    if (sectors.filter((item) => item.isPrimary).length > 1) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Only one primary sector is allowed',
      );
    }
    if (
      sectors.length > 0 &&
      sectors.filter((item) => item.isPrimary).length !== 1
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Exactly one primary sector is required when assigning sectors',
      );
    }
    if (profiles.filter((item) => item.isPrimary).length > 1) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Only one primary profile is allowed',
      );
    }
    if (
      profiles.length > 0 &&
      profiles.filter((item) => item.isPrimary).length !== 1
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Exactly one primary profile is required when assigning profiles',
      );
    }
    const currentClassification = await this.repository.getVerticalClassification(
      input.verticalId,
    );
    const previouslyAssignedSectorIds = new Set(
      currentClassification.sectors.map((item) => item.sectorId),
    );
    const availableSectors = await this.repository.listSectors();
    const sectorsById = new Map(
      availableSectors.map((sector) => [sector.id, sector]),
    );
    if (sectorIds.some((id) => !sectorsById.has(id))) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Industry sector not found',
      );
    }
    if (
      sectorIds.some(
        (id) =>
          sectorsById.get(id)?.status !== 'ACTIVE' &&
          !previouslyAssignedSectorIds.has(id),
      )
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Only active industry sectors can be newly assigned',
      );
    }
    const previouslyAssignedProfileIds = new Set(
      currentClassification.profiles.map((item) => item.profileId),
    );
    const availableProfiles = await this.repository.listProfiles();
    const profilesById = new Map(
      availableProfiles.map((profile) => [profile.id, profile]),
    );
    if (profileIds.some((id) => !profilesById.has(id))) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Business profile not found',
      );
    }
    if (
      profileIds.some(
        (id) =>
          profilesById.get(id)?.status !== 'ACTIVE' &&
          !previouslyAssignedProfileIds.has(id),
      )
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Only active business profiles can be newly assigned',
      );
    }
    return this.repository.setVerticalClassification({
      ...input,
      sectors,
      profiles,
    });
  }

  listGroups(by: 'sector' | 'profile') {
    return this.repository.listGroups(by);
  }

  listVerticalsByGroup(input: {
    by: 'sector' | 'profile';
    groupId: string;
    page: number;
    limit: number;
  }) {
    return this.repository.listVerticalsByGroup(input);
  }

  listClassifiedVerticals(input: ClassifiedVerticalFilter) {
    if (
      input.applicationFamily &&
      !APPLICATION_FAMILIES.includes(input.applicationFamily as ApplicationFamily)
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid application family filter',
      );
    }
    if (
      input.applicationFitment &&
      !APPLICATION_FITMENTS.includes(input.applicationFitment as ApplicationFitment)
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid application fitment filter',
      );
    }
    if (
      input.mobileAssessment &&
      input.mobileAssessment !== 'not_assessed' &&
      !APPLICATION_FITMENTS.includes(
        input.mobileAssessment as ApplicationFitment,
      )
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid mobile assessment filter',
      );
    }
    if (
      input.mobilePlatform &&
      !MOBILE_PLATFORMS.includes(input.mobilePlatform as MobilePlatform)
    ) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid mobile platform filter',
      );
    }
    return this.repository.listClassifiedVerticals(input);
  }

  private async assertSectorsExist(
    ids: string[],
    activeOnly = false,
  ): Promise<void> {
    const sectors = await this.repository.listSectors();
    const existing = new Set(
      sectors
        .filter((sector) => !activeOnly || sector.status === 'ACTIVE')
        .map((sector) => sector.id),
    );
    if (ids.some((id) => !existing.has(id))) {
      throw new DomainError(
        activeOnly ? ErrorCode.VALIDATION_ERROR : ErrorCode.RESOURCE_NOT_FOUND,
        activeOnly
          ? 'Only active industry sectors can be assigned'
          : 'Industry sector not found',
      );
    }
  }
}
