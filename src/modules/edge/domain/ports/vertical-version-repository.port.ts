import type {
  EdgeVerticalVersion,
  VerticalReleaseType,
  VerticalVersionStatus,
} from '../vertical/vertical-version.entity.js';

export interface CreateVerticalVersionParams {
  verticalId: string;
  version: string;
  releaseName?: string | null;
  description?: string | null;
  releaseType: VerticalReleaseType;
  apiCompatibility?: string | null;
  eventCompatibility?: string | null;
  minimumBackendVersion?: string | null;
  metadata?: Record<string, unknown>;
  createdBy?: string | null;
}

export interface UpdateVerticalVersionParams {
  releaseName?: string | null;
  description?: string | null;
  apiCompatibility?: string | null;
  eventCompatibility?: string | null;
  minimumBackendVersion?: string | null;
  metadata?: Record<string, unknown>;
}

export interface VerticalVersionRepositoryPort {
  findById(id: string): Promise<EdgeVerticalVersion | null>;
  listByVertical(verticalId: string): Promise<readonly EdgeVerticalVersion[]>;
  create(params: CreateVerticalVersionParams): Promise<EdgeVerticalVersion>;
  update(id: string, params: UpdateVerticalVersionParams): Promise<EdgeVerticalVersion>;
  updateStatus(
    id: string,
    status: VerticalVersionStatus,
    extras?: {
      releaseDate?: Date | null;
      effectiveFrom?: Date | null;
      deprecatedAt?: Date | null;
      retiredAt?: Date | null;
    },
  ): Promise<EdgeVerticalVersion>;
}

export const VERTICAL_VERSION_REPOSITORY_PORT = Symbol('VERTICAL_VERSION_REPOSITORY_PORT');
