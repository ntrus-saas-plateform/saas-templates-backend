import type { BusinessProfileTemplate } from '../market/business-profile.entity.js';

export interface CreateProfileParams {
  code: string;
  name: string;
  description?: string | null;
  verticalId: string;
  segmentId?: string | null;
  status?: string;
  attributesSchema?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface UpdateProfileParams {
  name?: string;
  description?: string | null;
  segmentId?: string | null;
  status?: string;
  attributesSchema?: Record<string, unknown>;
  /** Shallow-merged into existing metadata (getStarted, slug, labels, …). */
  metadata?: Record<string, unknown>;
  /** When true, replace metadata entirely instead of merging. */
  replaceMetadata?: boolean;
  expectedVersion?: number;
}

export interface ProfileRepositoryPort {
  findById(id: string): Promise<BusinessProfileTemplate | null>;
  findByCode(code: string): Promise<BusinessProfileTemplate | null>;
  list(params?: {
    verticalId?: string;
    /** Only the editorial of this language (English when it has none). */
    locale?: string;
  }): Promise<readonly BusinessProfileTemplate[]>;
  create(params: CreateProfileParams): Promise<BusinessProfileTemplate>;
  update(id: string, params: UpdateProfileParams): Promise<BusinessProfileTemplate>;
}

export const PROFILE_REPOSITORY_PORT = Symbol('PROFILE_REPOSITORY_PORT');
