import { Injectable } from '@nestjs/common';
import type { Pool } from 'pg';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import { RevalidatedQuery } from '../../../../shared/database/revalidated-query.js';
import type {
  CreateVerticalCatalogParams,
  VerticalCatalogRepositoryPort,
  UpdateVerticalCatalogParams,
} from '../../domain/ports/vertical-catalog-repository.port.js';
import {
  CommercialAvailability,
  CatalogLifecycleStatus,
  type VerticalCatalog,
} from '../../domain/vertical/vertical-catalog.entity.js';

interface Row {
  id: string;
  code: string;
  slug: string;
  name: string;
  short_description: string | null;
  description: string | null;
  vertical_id: string;
  vertical_type: string | null;
  lifecycle_status: CatalogLifecycleStatus;
  technical_status: string | null;
  commercial_availability: CommercialAvailability;
  default_version_id: string | null;
  icon_ref: string | null;
  metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
  created_by: string | null;
  updated_by: string | null;
  row_version: number;
}

const CATALOG_COLUMNS = `
  id, COALESCE(brand_code, code) AS code, slug, COALESCE(name, display_name) AS name,
  short_description, description, id AS vertical_id, vertical_type,
  COALESCE(lifecycle_status, 'DRAFT') AS lifecycle_status, technical_status,
  COALESCE(commercial_availability, 'UNAVAILABLE') AS commercial_availability,
  default_version_id, icon_ref, COALESCE(metadata, '{}'::jsonb) AS metadata,
  created_at, updated_at, created_by, updated_by, COALESCE(row_version, 1) AS row_version`;

/**
 * The catalogue face of a vertical (brand name, publication lifecycle,
 * commercial availability, default version). Stored on edge_verticals:
 * a vertical and its catalogue entry share one id.
 */
@Injectable()
export class PgVerticalCatalogRepository implements VerticalCatalogRepositoryPort {
  constructor(private readonly controlPlaneDatabase: ControlPlaneDatabaseService) {}

  private readonly revalidated = new RevalidatedQuery();

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  async findById(id: string): Promise<VerticalCatalog | null> {
    const result = await this.pool.query<Row>(`SELECT ${CATALOG_COLUMNS} FROM edge_verticals WHERE id = $1`, [id]);
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async findByCode(code: string): Promise<VerticalCatalog | null> {
    const result = await this.pool.query<Row>(`SELECT ${CATALOG_COLUMNS} FROM edge_verticals WHERE brand_code = $1 OR code = $1
       ORDER BY (brand_code = $1) DESC LIMIT 1`, [
      code,
    ]);
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async list(params: {
    page: number;
    limit: number;
    verticalId?: string;
    status?: CatalogLifecycleStatus;
  }): Promise<{ items: readonly VerticalCatalog[]; total: number }> {
    const offset = (params.page - 1) * params.limit;
    const clauses: string[] = [];
    const values: unknown[] = [];
    if (params.verticalId) {
      values.push(params.verticalId);
      clauses.push(`id = $${values.length}`);
    }
    if (params.status) {
      values.push(params.status);
      clauses.push(`COALESCE(lifecycle_status, 'DRAFT') = $${values.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const countParams = [...values];
    values.push(params.limit, offset);
    const [count, rows] = await Promise.all([
      this.pool.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM edge_verticals ${where}`,
        countParams,
      ),
      this.revalidated.rows<Row>(
        this.pool,
        `SELECT ${CATALOG_COLUMNS} FROM edge_verticals ${where}
         ORDER BY created_at DESC
         LIMIT $${values.length - 1} OFFSET $${values.length}`,
        values,
      ),
    ]);
    return {
      items: rows.map((r) => this.map(r)),
      total: Number(count.rows[0]?.count ?? 0),
    };
  }

  /** Fills the catalogue fields of an existing vertical (one vertical, one catalogue entry). */
  async create(params: CreateVerticalCatalogParams): Promise<VerticalCatalog> {
    const result = await this.pool.query<{ id: string }>(
      `UPDATE edge_verticals SET
         brand_code = $1, slug = $2, name = $3, short_description = $4,
         description = COALESCE($5, description), vertical_type = $7,
         lifecycle_status = 'DRAFT', technical_status = $8, commercial_availability = $9,
         icon_ref = COALESCE($10, icon_ref), metadata = $11::jsonb,
         updated_by = $12, updated_at = NOW()
       WHERE id = $6
       RETURNING id`,
      [
        params.code,
        params.slug,
        params.name,
        params.shortDescription ?? null,
        params.description ?? null,
        params.verticalId,
        params.verticalType ?? null,
        params.technicalStatus ?? null,
        params.commercialAvailability ?? CommercialAvailability.UNAVAILABLE,
        params.iconRef ?? null,
        JSON.stringify(params.metadata ?? {}),
        params.createdBy ?? null,
      ],
    );
    if (!result.rows[0]) throw new Error(`Vertical not found: ${params.verticalId}`);
    const created = await this.findById(result.rows[0].id);
    if (!created) throw new Error(`Vertical not found: ${params.verticalId}`);
    return created;
  }

  async update(id: string, params: UpdateVerticalCatalogParams): Promise<VerticalCatalog> {
    const current = await this.findById(id);
    if (!current) throw new Error(`Vertical not found: ${id}`);
    const result = await this.pool.query<Row>(
      `UPDATE edge_verticals SET
         name = $2,
         short_description = $3,
         description = $4,
         vertical_type = $5,
         technical_status = $6,
         commercial_availability = $7,
         default_version_id = $8,
         icon_ref = $9,
         metadata = $10::jsonb,
         updated_by = $11,
         row_version = COALESCE(row_version, 1) + 1,
         updated_at = NOW()
       WHERE id = $1
       RETURNING ${CATALOG_COLUMNS}`,
      [
        id,
        params.name ?? current.name,
        params.shortDescription !== undefined
          ? params.shortDescription
          : current.shortDescription,
        params.description !== undefined ? params.description : current.description,
        params.verticalType !== undefined ? params.verticalType : current.verticalType,
        params.technicalStatus !== undefined ? params.technicalStatus : current.technicalStatus,
        params.commercialAvailability ?? current.commercialAvailability,
        params.defaultVersionId !== undefined
          ? params.defaultVersionId
          : current.defaultVersionId,
        params.iconRef !== undefined ? params.iconRef : current.iconRef,
        JSON.stringify(params.metadata ?? current.metadata),
        params.updatedBy ?? current.updatedBy,
      ],
    );
    return this.map(result.rows[0]);
  }

  async updateLifecycle(
    id: string,
    status: CatalogLifecycleStatus,
    extras?: { updatedBy?: string | null; defaultVersionId?: string | null },
  ): Promise<VerticalCatalog> {
    const current = await this.findById(id);
    if (!current) throw new Error(`Vertical not found: ${id}`);
    const result = await this.pool.query<Row>(
      `UPDATE edge_verticals SET
         lifecycle_status = $2,
         default_version_id = $3,
         updated_by = $4,
         row_version = COALESCE(row_version, 1) + 1,
         updated_at = NOW()
       WHERE id = $1
       RETURNING ${CATALOG_COLUMNS}`,
      [
        id,
        status,
        extras?.defaultVersionId !== undefined
          ? extras.defaultVersionId
          : current.defaultVersionId,
        extras?.updatedBy !== undefined ? extras.updatedBy : current.updatedBy,
      ],
    );
    return this.map(result.rows[0]);
  }

  private map(row: Row): VerticalCatalog {
    return {
      id: row.id,
      code: row.code,
      slug: row.slug,
      name: row.name,
      shortDescription: row.short_description,
      description: row.description,
      verticalId: row.vertical_id,
      verticalType: row.vertical_type,
      lifecycleStatus: row.lifecycle_status,
      technicalStatus: row.technical_status,
      commercialAvailability: row.commercial_availability,
      defaultVersionId: row.default_version_id,
      iconRef: row.icon_ref,
      metadata: row.metadata ?? {},
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      createdBy: row.created_by,
      updatedBy: row.updated_by,
      rowVersion: row.row_version,
    };
  }
}
