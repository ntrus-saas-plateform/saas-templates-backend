import type {
  CompatibilityEvaluation,
  DeploymentProfile,
  VerticalControlContract,
  VerticalPlatform,
  VerticalRegistryRecord,
  VerticalTechnicalVersion,
  RegistryHistoryEntry,
  RegistryResourceType,
  RuntimeEnvironment,
} from './registry.types.js';

export const REGISTRY_REPOSITORY_PORT = Symbol('REGISTRY_REPOSITORY_PORT');

export type ListFilter = {
  limit?: number;
  offset?: number;
  status?: string;
  q?: string;
};

export interface RegistryRepositoryPort {
  // Vertical registry
  createVerticalRegistry(
    input: Omit<VerticalRegistryRecord, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'provisionable'> & {
      provisionable?: boolean;
    },
    client?: unknown,
  ): Promise<VerticalRegistryRecord>;
  updateVerticalRegistry(
    id: string,
    patch: Partial<VerticalRegistryRecord>,
    expectedVersion: number,
    client?: unknown,
  ): Promise<VerticalRegistryRecord>;
  getVerticalRegistry(id: string): Promise<VerticalRegistryRecord | null>;
  getVerticalRegistryByVerticalId(verticalId: string): Promise<VerticalRegistryRecord | null>;
  listVerticalRegistries(filter: ListFilter): Promise<{ items: VerticalRegistryRecord[]; total: number }>;

  createTechnicalVersion(
    input: Omit<VerticalTechnicalVersion, 'id' | 'createdAt' | 'updatedAt'>,
    client?: unknown,
  ): Promise<VerticalTechnicalVersion>;
  updateTechnicalVersion(
    id: string,
    patch: Partial<VerticalTechnicalVersion>,
    client?: unknown,
  ): Promise<VerticalTechnicalVersion>;
  getTechnicalVersion(id: string): Promise<VerticalTechnicalVersion | null>;
  listTechnicalVersions(
    verticalRegistryId: string,
    filter?: ListFilter,
  ): Promise<{ items: VerticalTechnicalVersion[]; total: number }>;

  createPlatform(
    input: Omit<VerticalPlatform, 'id' | 'createdAt' | 'updatedAt' | 'version'>,
    client?: unknown,
  ): Promise<VerticalPlatform>;
  updatePlatform(
    id: string,
    patch: Partial<VerticalPlatform>,
    expectedVersion: number,
    client?: unknown,
  ): Promise<VerticalPlatform>;
  getPlatform(id: string): Promise<VerticalPlatform | null>;
  listPlatforms(filter: ListFilter): Promise<{ items: VerticalPlatform[]; total: number }>;
  countActiveDependenciesOnPlatform(platformId: string, client?: unknown): Promise<number>;

  createEnvironment(
    input: Omit<RuntimeEnvironment, 'id' | 'createdAt' | 'updatedAt' | 'version'>,
    client?: unknown,
  ): Promise<RuntimeEnvironment>;
  updateEnvironment(
    id: string,
    patch: Partial<RuntimeEnvironment>,
    expectedVersion: number,
    client?: unknown,
  ): Promise<RuntimeEnvironment>;
  getEnvironment(id: string): Promise<RuntimeEnvironment | null>;
  listEnvironments(
    filter: ListFilter & { platformId?: string },
  ): Promise<{ items: RuntimeEnvironment[]; total: number }>;

  updateProfile(
    id: string,
    patch: Partial<DeploymentProfile>,
    client?: unknown,
  ): Promise<DeploymentProfile>;
  getProfile(id: string): Promise<DeploymentProfile | null>;
  getProfileByCode(code: string): Promise<DeploymentProfile | null>;
  listProfiles(filter: ListFilter): Promise<{ items: DeploymentProfile[]; total: number }>;

  createContract(
    input: Omit<VerticalControlContract, 'id' | 'createdAt' | 'updatedAt'>,
    client?: unknown,
  ): Promise<VerticalControlContract>;
  updateContract(
    id: string,
    patch: Partial<VerticalControlContract>,
    client?: unknown,
  ): Promise<VerticalControlContract>;
  getContract(id: string): Promise<VerticalControlContract | null>;
  listContracts(
    filter: ListFilter & { verticalId?: string; platformId?: string },
  ): Promise<{ items: VerticalControlContract[]; total: number }>;
  countPublishedContractsForPlatform(platformId: string, client?: unknown): Promise<number>;

  saveCompatibilityEvaluation(
    input: Omit<CompatibilityEvaluation, 'id' | 'createdAt'>,
    client?: unknown,
  ): Promise<CompatibilityEvaluation>;
  listCompatibilityEvaluations(
    filter: ListFilter,
  ): Promise<{ items: CompatibilityEvaluation[]; total: number }>;
  getCompatibilityEvaluation(id: string): Promise<CompatibilityEvaluation | null>;

  appendHistory(
    entry: Omit<RegistryHistoryEntry, 'id' | 'createdAt'>,
    client?: unknown,
  ): Promise<RegistryHistoryEntry>;
  listHistory(
    filter: ListFilter & { resourceType?: RegistryResourceType; resourceId?: string },
  ): Promise<{ items: RegistryHistoryEntry[]; total: number }>;
}
