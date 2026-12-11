import type { ProfileApplicationTarget } from '../market/profile-architecture.js';

export type ClassificationStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'ARCHIVED';

export type ClassificationTranslations = Partial<
  Record<
    'en' | 'fr' | 'sw',
    { name?: string; description?: string | null }
  >
>;

export interface IndustrySector {
  id: string;
  code: string;
  name: string;
  description: string | null;
  iconRef: string | null;
  imageRef: string | null;
  translations: ClassificationTranslations;
  parentSectorId: string | null;
  status: ClassificationStatus;
  version: number;
  externalTaxonomy: string | null;
  externalCode: string | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessProfileCatalogEntry {
  id: string;
  code: string;
  name: string;
  description: string | null;
  iconRef: string | null;
  imageRef: string | null;
  translations: ClassificationTranslations;
  status: ClassificationStatus;
  version: number;
  needsReview: boolean;
  metadata: Record<string, unknown>;
  sectorIds: string[];
  verticalCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface VerticalClassification {
  verticalId: string;
  sectors: Array<{
    sectorId: string;
    isPrimary: boolean;
    needsReview: boolean;
  }>;
  profiles: Array<{
    profileId: string;
    profileTemplateId: string | null;
    isPrimary: boolean;
    needsReview: boolean;
  }>;
}

export interface VerticalGroup {
  id: string;
  code: string;
  name: string;
  translations: ClassificationTranslations;
  verticalCount: number;
}

export interface ClassifiedVertical {
  id: string;
  code: string;
  slug: string;
  displayName: string;
  description: string | null;
  status: string;
  iconRef: string | null;
  visualIdentityRef: string | null;
  imageRef: string | null;
  themeColors: Record<string, string>;
  translations: Record<string, { displayName?: string; description?: string | null }>;
  configurationVersion: number;
  createdAt: Date;
  updatedAt: Date;
  sectors: Array<{ id: string; code: string; name: string; isPrimary: boolean }>;
  profiles: Array<{ id: string; code: string; name: string; isPrimary: boolean }>;
  applications: Array<{
    profileId: string;
    profileCode: string;
    orientation?: string | null;
    application: ProfileApplicationTarget;
  }>;
}

export interface ClassifiedVerticalFilter {
  page: number;
  limit: number;
  verticalId?: string;
  verticalIds?: string[];
  sectorId?: string;
  profileId?: string;
  groupBy?: 'sector' | 'profile';
  groupId?: string;
  status?: string;
  search?: string;
  applicationSlug?: string;
  applicationFamily?: string;
  applicationFitment?: string;
  mobileAssessment?: string;
  mobilePlatform?: string;
  mobileCapability?: string;
  orientation?: string;
}

export interface IndustryClassificationRepositoryPort {
  listSectors(filter?: {
    status?: ClassificationStatus;
    search?: string;
    parentSectorId?: string;
  }): Promise<IndustrySector[]>;
  createSector(input: {
    code: string;
    name: string;
    description?: string | null;
    parentSectorId?: string | null;
    status?: ClassificationStatus;
    externalTaxonomy?: string | null;
    externalCode?: string | null;
    metadata?: Record<string, unknown>;
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }): Promise<IndustrySector>;
  updateSector(input: {
    id: string;
    name?: string;
    description?: string | null;
    parentSectorId?: string | null;
    status?: ClassificationStatus;
    expectedVersion?: number;
    externalTaxonomy?: string | null;
    externalCode?: string | null;
    metadata?: Record<string, unknown>;
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }): Promise<IndustrySector>;
  deleteSector(id: string): Promise<void>;
  listProfiles(filter?: {
    status?: ClassificationStatus;
    search?: string;
    sectorId?: string;
  }): Promise<BusinessProfileCatalogEntry[]>;
  createProfile(input: {
    code: string;
    name: string;
    description?: string | null;
    status?: ClassificationStatus;
    metadata?: Record<string, unknown>;
    sectorIds: string[];
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }): Promise<BusinessProfileCatalogEntry>;
  updateProfile(input: {
    id: string;
    name?: string;
    description?: string | null;
    status?: ClassificationStatus;
    expectedVersion?: number;
    metadata?: Record<string, unknown>;
    sectorIds?: string[];
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: ClassificationTranslations;
  }): Promise<BusinessProfileCatalogEntry | null>;
  deleteProfile(id: string): Promise<void>;
  getVerticalClassification(
    verticalId: string,
  ): Promise<VerticalClassification>;
  setVerticalClassification(input: {
    verticalId: string;
    sectors: Array<{ sectorId: string; isPrimary: boolean }>;
    profiles: Array<{
      profileId: string;
      profileTemplateId?: string | null;
      isPrimary: boolean;
    }>;
  }): Promise<VerticalClassification>;
  listGroups(by: 'sector' | 'profile'): Promise<VerticalGroup[]>;
  listVerticalsByGroup(input: {
    by: 'sector' | 'profile';
    groupId: string;
    page: number;
    limit: number;
  }): Promise<{ items: ClassifiedVertical[]; total: number }>;
  listClassifiedVerticals(
    input: ClassifiedVerticalFilter,
  ): Promise<{ items: ClassifiedVertical[]; total: number }>;
}

export const INDUSTRY_CLASSIFICATION_REPOSITORY_PORT = Symbol(
  'INDUSTRY_CLASSIFICATION_REPOSITORY_PORT',
);
