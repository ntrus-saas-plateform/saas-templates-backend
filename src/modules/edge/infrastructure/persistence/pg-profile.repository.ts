import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { RevalidatedQuery } from '../../../../shared/database/revalidated-query.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type {
  CreateProfileParams,
  ProfileRepositoryPort,
  UpdateProfileParams,
} from '../../domain/ports/profile-repository.port.js';
import type { BusinessProfileTemplate } from '../../domain/market/business-profile.entity.js';

interface Row {
  id: string;
  code: string;
  name: string;
  description: string | null;
  vertical_id: string;
  segment_id: string | null;
  status: string;
  version: number;
  attributes_schema: Record<string, unknown>;
  metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class PgProfileRepository implements ProfileRepositoryPort {
  private readonly revalidated = new RevalidatedQuery();

  constructor(private readonly controlPlaneDatabase: ControlPlaneDatabaseService) {}

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  async findById(id: string): Promise<BusinessProfileTemplate | null> {
    const result = await this.pool.query<Row>(
      `SELECT * FROM edge_business_profile_templates WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async findByCode(code: string): Promise<BusinessProfileTemplate | null> {
    const result = await this.pool.query<Row>(
      `SELECT * FROM edge_business_profile_templates WHERE code = $1`,
      [code],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async list(params?: {
    verticalId?: string;
    locale?: string;
  }): Promise<readonly BusinessProfileTemplate[]> {
    if (params?.verticalId) {
      const result = await this.pool.query<Row>(
        `SELECT * FROM edge_business_profile_templates WHERE vertical_id = $1 ORDER BY code`,
        [params.verticalId],
      );
      return result.rows.map((r) => this.map(r));
    }
    if (params?.locale) {
      // The editorial is most of the weight, in every language: only the one shown travels.
      const locale = params.locale.trim().toLowerCase().slice(0, 2);
      const rows = await this.revalidated.rows<Row>(
        this.pool,
        `SELECT id, code, name, description, vertical_id, segment_id, status, version, attributes_schema,
                CASE WHEN jsonb_typeof(metadata->'editorial') = 'object'
                  THEN jsonb_set(metadata, '{editorial}',
                    CASE WHEN COALESCE(metadata #> ARRAY['editorial', $1::text], '{}'::jsonb) NOT IN ('{}'::jsonb, 'null'::jsonb)
                      THEN jsonb_build_object($1::text, metadata #> ARRAY['editorial', $1::text])
                      ELSE jsonb_build_object('en', metadata #> '{editorial,en}')
                    END)
                  ELSE metadata
                END AS metadata,
                created_at, updated_at
         FROM edge_business_profile_templates ORDER BY code`,
        [locale],
      );
      return rows.map((row) =>
        this.map({
          ...row,
          created_at: new Date(row.created_at),
          updated_at: new Date(row.updated_at),
        }),
      );
    }
    const result = await this.pool.query<Row>(
      `SELECT * FROM edge_business_profile_templates ORDER BY code`,
    );
    return result.rows.map((r) => this.map(r));
  }

  async create(params: CreateProfileParams): Promise<BusinessProfileTemplate> {
    const id = randomUUID();
    const result = await this.pool.query<Row>(
      `INSERT INTO edge_business_profile_templates (
         id, code, name, description, vertical_id, segment_id, status, attributes_schema, metadata
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb)
       RETURNING *`,
      [
        id,
        params.code,
        params.name,
        params.description ?? null,
        params.verticalId,
        params.segmentId ?? null,
        params.status ?? 'ACTIVE',
        JSON.stringify(params.attributesSchema ?? {}),
        JSON.stringify(params.metadata ?? {}),
      ],
    );
    return this.map(result.rows[0]);
  }

  async update(id: string, params: UpdateProfileParams): Promise<BusinessProfileTemplate> {
    const current = await this.findById(id);
    if (!current) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Business profile not found');
    }
    if (
      params.expectedVersion != null &&
      params.expectedVersion !== current.version
    ) {
      throw new DomainError(ErrorCode.CONFLICT, 'Business profile version conflict');
    }

    const nextMetadata = params.metadata
      ? params.replaceMetadata
        ? params.metadata
        : { ...current.metadata, ...params.metadata }
      : current.metadata;

    const result = await this.pool.query<Row>(
      `UPDATE edge_business_profile_templates SET
         name = $2,
         description = $3,
         segment_id = $4,
         status = $5,
         attributes_schema = $6::jsonb,
         metadata = $7::jsonb,
         version = version + 1,
         updated_at = NOW()
       WHERE id = $1 AND version = $8
       RETURNING *`,
      [
        id,
        params.name ?? current.name,
        params.description !== undefined ? params.description : current.description,
        params.segmentId !== undefined ? params.segmentId : current.segmentId,
        params.status ?? current.status,
        JSON.stringify(params.attributesSchema ?? current.attributesSchema),
        JSON.stringify(nextMetadata),
        current.version,
      ],
    );
    if (!result.rows[0]) {
      throw new DomainError(ErrorCode.CONFLICT, 'Business profile version conflict');
    }
    return this.map(result.rows[0]);
  }

  private map(row: Row): BusinessProfileTemplate {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      verticalId: row.vertical_id,
      segmentId: row.segment_id,
      status: row.status,
      version: row.version,
      attributesSchema: row.attributes_schema ?? {},
      metadata: row.metadata ?? {},
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
