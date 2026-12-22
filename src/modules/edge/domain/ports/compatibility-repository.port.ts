import type {
  CompatibilityStatus,
  CompatibilityTargetType,
  VerticalCompatibility,
} from '../vertical/vertical-compatibility.entity.js';

export interface UpsertCompatibilityParams {
  verticalId: string;
  verticalVersionId?: string | null;
  targetType: CompatibilityTargetType;
  targetId: string;
  status: CompatibilityStatus;
  justification?: string | null;
  restrictions?: Record<string, unknown>;
  evidence?: Record<string, unknown>;
  validatedBy?: string | null;
  validatedAt?: Date | null;
}

export interface CompatibilityRepositoryPort {
  listByVertical(verticalId: string): Promise<readonly VerticalCompatibility[]>;
  upsert(params: UpsertCompatibilityParams): Promise<VerticalCompatibility>;
}

export const COMPATIBILITY_REPOSITORY_PORT = Symbol('COMPATIBILITY_REPOSITORY_PORT');
