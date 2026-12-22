import type {
  CommercialAvailability,
  VerticalCatalog,
  CatalogLifecycleStatus,
} from '../vertical/vertical-catalog.entity.js';

export interface CreateVerticalCatalogParams {
  code: string;
  slug: string;
  name: string;
  shortDescription?: string | null;
  description?: string | null;
  verticalId: string;
  verticalType?: string | null;
  technicalStatus?: string | null;
  commercialAvailability?: CommercialAvailability;
  iconRef?: string | null;
  metadata?: Record<string, unknown>;
  createdBy?: string | null;
}

export interface UpdateVerticalCatalogParams {
  name?: string;
  shortDescription?: string | null;
  description?: string | null;
  verticalType?: string | null;
  technicalStatus?: string | null;
  commercialAvailability?: CommercialAvailability;
  defaultVersionId?: string | null;
  iconRef?: string | null;
  metadata?: Record<string, unknown>;
  updatedBy?: string | null;
}

export interface VerticalCatalogRepositoryPort {
  findById(id: string): Promise<VerticalCatalog | null>;
  findByCode(code: string): Promise<VerticalCatalog | null>;
  list(params: {
    page: number;
    limit: number;
    verticalId?: string;
    status?: CatalogLifecycleStatus;
  }): Promise<{ items: readonly VerticalCatalog[]; total: number }>;
  create(params: CreateVerticalCatalogParams): Promise<VerticalCatalog>;
  update(id: string, params: UpdateVerticalCatalogParams): Promise<VerticalCatalog>;
  updateLifecycle(
    id: string,
    status: CatalogLifecycleStatus,
    extras?: { updatedBy?: string | null; defaultVersionId?: string | null },
  ): Promise<VerticalCatalog>;
}

export const VERTICAL_CATALOG_REPOSITORY_PORT = Symbol('VERTICAL_CATALOG_REPOSITORY_PORT');
