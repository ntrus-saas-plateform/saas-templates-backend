import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import { RevalidatedQuery } from '../../../../shared/database/revalidated-query.js';
import type {
  CreateVerticalParams,
  UpdateVerticalParams,
  VerticalRepositoryPort,
} from '../../domain/ports/vertical-repository.port.js';
import { VerticalStatus, type Vertical } from '../../domain/vertical/vertical.entity.js';

interface Row {
  id: string;
  code: string;
  slug: string;
  display_name: string;
  description: string | null;
  status: VerticalStatus;
  icon_ref: string | null;
  visual_identity_ref: string | null;
  image_ref: string | null;
  theme_colors: Record<string, string> | null;
  translations: Record<string, { displayName?: string; description?: string | null }> | null;
  keycloak_organization_id: string | null;
  configuration_version: number;
  activated_at: Date | null;
  suspended_at: Date | null;
  deactivated_at: Date | null;
  suspension_reason: string | null;
  created_at: Date;
  updated_at: Date;
  created_by: string | null;
  updated_by: string | null;
}

/** The catalogue fields of the same table (metadata, copy) are read by the catalogue repository. */
const VERTICAL_COLUMNS = `
  id, code, slug, display_name, description, status, icon_ref, visual_identity_ref,
  image_ref, theme_colors, translations, keycloak_organization_id,
  configuration_version, activated_at, suspended_at, deactivated_at, suspension_reason,
  created_at, updated_at, created_by, updated_by`;

@Injectable()
export class PgVerticalRepository implements VerticalRepositoryPort {
  constructor(private readonly controlPlaneDatabase: ControlPlaneDatabaseService) {}

  private readonly revalidated = new RevalidatedQuery();

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  async findByIds(ids: readonly string[]): Promise<readonly Vertical[]> {
    if (!ids.length) return [];
    const rows = await this.revalidated.rows<Row>(
      this.pool,
      `SELECT ${VERTICAL_COLUMNS} FROM edge_verticals WHERE id = ANY($1::uuid[]) ORDER BY id`,
      [[...ids].sort()],
    );
    return rows.map((r) => this.map(r));
  }

  async findById(id: string): Promise<Vertical | null> {
    const result = await this.pool.query<Row>(`SELECT ${VERTICAL_COLUMNS} FROM edge_verticals WHERE id = $1`, [id]);
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async findByCode(code: string): Promise<Vertical | null> {
    const result = await this.pool.query<Row>(`SELECT ${VERTICAL_COLUMNS} FROM edge_verticals WHERE code = $1`, [
      code,
    ]);
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async findBySlug(slug: string): Promise<Vertical | null> {
    const result = await this.pool.query<Row>(`SELECT ${VERTICAL_COLUMNS} FROM edge_verticals WHERE slug = $1`, [
      slug,
    ]);
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async list(params: {
    page: number;
    limit: number;
    status?: VerticalStatus;
    search?: string;
  }): Promise<{ items: readonly Vertical[]; total: number }> {
    const offset = (params.page - 1) * params.limit;
    const clauses: string[] = [];
    const values: unknown[] = [];
    if (params.status) {
      values.push(params.status);
      clauses.push(`status = $${values.length}`);
    }
    if (params.search?.trim()) {
      values.push(`%${params.search.trim()}%`);
      clauses.push(
        `(code ILIKE $${values.length} OR slug ILIKE $${values.length} OR display_name ILIKE $${values.length}
          OR translations->'fr'->>'displayName' ILIKE $${values.length}
          OR translations->'sw'->>'displayName' ILIKE $${values.length})`,
      );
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
        `SELECT ${VERTICAL_COLUMNS} FROM edge_verticals ${where}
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

  async create(params: CreateVerticalParams): Promise<Vertical> {
    const id = randomUUID();
    const result = await this.pool.query<Row>(
      `INSERT INTO edge_verticals (
         id, code, slug, display_name, description, status, icon_ref, visual_identity_ref,
         image_ref, theme_colors, translations, keycloak_organization_id, created_by, updated_by
       ) VALUES ($1,$2,$3,$4,$5,'DRAFT',$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12,$12)
       RETURNING *`,
      [
        id,
        params.code,
        params.slug,
        params.displayName,
        params.description ?? null,
        params.iconRef ?? null,
        params.visualIdentityRef ?? null,
        params.imageRef ?? null,
        JSON.stringify(params.themeColors ?? {}),
        JSON.stringify(params.translations ?? {}),
        params.keycloakOrganizationId ?? null,
        params.createdBy ?? null,
      ],
    );
    return this.map(result.rows[0]);
  }

  async update(id: string, params: UpdateVerticalParams): Promise<Vertical> {
    const current = await this.findById(id);
    if (!current) throw new Error(`Vertical not found: ${id}`);
    const result = await this.pool.query<Row>(
      `UPDATE edge_verticals SET
         display_name = $2,
         description = $3,
         icon_ref = $4,
         visual_identity_ref = $5,
         image_ref = $6,
         theme_colors = $7::jsonb,
         translations = $8::jsonb,
         keycloak_organization_id = $9,
         configuration_version = $10,
         updated_by = $11,
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        params.displayName ?? current.displayName,
        params.description !== undefined ? params.description : current.description,
        params.iconRef !== undefined ? params.iconRef : current.iconRef,
        params.visualIdentityRef !== undefined
          ? params.visualIdentityRef
          : current.visualIdentityRef,
        params.imageRef !== undefined ? params.imageRef : current.imageRef,
        JSON.stringify(params.themeColors ?? current.themeColors),
        JSON.stringify(params.translations ?? current.translations),
        params.keycloakOrganizationId !== undefined
          ? params.keycloakOrganizationId
          : current.keycloakOrganizationId,
        params.configurationVersion ?? current.configurationVersion,
        params.updatedBy ?? current.updatedBy,
      ],
    );
    return this.map(result.rows[0]);
  }

  async updateStatus(
    id: string,
    status: VerticalStatus,
    extras?: {
      suspensionReason?: string | null;
      activatedAt?: Date | null;
      suspendedAt?: Date | null;
      deactivatedAt?: Date | null;
      updatedBy?: string | null;
      configurationVersion?: number;
    },
  ): Promise<Vertical> {
    const current = await this.findById(id);
    if (!current) throw new Error(`Vertical not found: ${id}`);
    const result = await this.pool.query<Row>(
      `UPDATE edge_verticals SET
         status = $2,
         suspension_reason = $3,
         activated_at = $4,
         suspended_at = $5,
         deactivated_at = $6,
         updated_by = $7,
         configuration_version = $8,
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        status,
        extras?.suspensionReason !== undefined
          ? extras.suspensionReason
          : current.suspensionReason,
        extras?.activatedAt !== undefined ? extras.activatedAt : current.activatedAt,
        extras?.suspendedAt !== undefined ? extras.suspendedAt : current.suspendedAt,
        extras?.deactivatedAt !== undefined ? extras.deactivatedAt : current.deactivatedAt,
        extras?.updatedBy !== undefined ? extras.updatedBy : current.updatedBy,
        extras?.configurationVersion ?? current.configurationVersion,
      ],
    );
    return this.map(result.rows[0]);
  }

  private map(row: Row): Vertical {
    return {
      id: row.id,
      code: row.code,
      slug: row.slug,
      displayName: row.display_name,
      description: row.description,
      status: row.status,
      iconRef: row.icon_ref,
      visualIdentityRef: row.visual_identity_ref,
      imageRef: row.image_ref,
      themeColors: row.theme_colors ?? {},
      translations: row.translations ?? {},
      keycloakOrganizationId: row.keycloak_organization_id,
      configurationVersion: row.configuration_version,
      activatedAt: row.activated_at && new Date(row.activated_at),
      suspendedAt: row.suspended_at && new Date(row.suspended_at),
      deactivatedAt: row.deactivated_at && new Date(row.deactivated_at),
      suspensionReason: row.suspension_reason,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      createdBy: row.created_by,
      updatedBy: row.updated_by,
    };
  }
}
