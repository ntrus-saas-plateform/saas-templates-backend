import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type {
  BusinessProfileCatalogEntry,
  ClassifiedVertical,
  ClassifiedVerticalFilter,
  ClassificationTranslations,
  ClassificationStatus,
  IndustryClassificationRepositoryPort,
  IndustrySector,
  VerticalClassification,
  VerticalGroup,
} from '../../domain/classification/industry-classification.port.js';

interface SectorRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon_ref: string | null;
  image_ref: string | null;
  translations: IndustrySector['translations'];
  parent_sector_id: string | null;
  status: ClassificationStatus;
  version: number;
  external_taxonomy: string | null;
  external_code: string | null;
  metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

interface ProfileRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: ClassificationStatus;
  version: number;
  needs_review: boolean;
  metadata: Record<string, unknown>;
  icon_ref: string | null;
  image_ref: string | null;
  translations: BusinessProfileCatalogEntry['translations'];
  sector_ids: string[];
  vertical_count: number;
  created_at: Date;
  updated_at: Date;
}

function mapSector(row: SectorRow): IndustrySector {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    iconRef: row.icon_ref,
    imageRef: row.image_ref,
    translations: row.translations ?? {},
    parentSectorId: row.parent_sector_id,
    status: row.status,
    version: row.version,
    externalTaxonomy: row.external_taxonomy,
    externalCode: row.external_code,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapProfile(row: ProfileRow): BusinessProfileCatalogEntry {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    status: row.status,
    version: row.version,
    needsReview: row.needs_review,
    metadata: row.metadata ?? {},
    iconRef: row.icon_ref,
    imageRef: row.image_ref,
    translations: row.translations ?? {},
    sectorIds: row.sector_ids ?? [],
    verticalCount: Number(row.vertical_count ?? 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwConstraintError(error: unknown): never {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    ['23505', '23503'].includes((error as { code?: string }).code ?? '')
  ) {
    throw new DomainError(
      ErrorCode.CONFLICT,
      'The classification conflicts with an existing code, association, or reference',
    );
  }
  throw error;
}

@Injectable()
export class PgIndustryClassificationRepository implements IndustryClassificationRepositoryPort {
  constructor(
    private readonly controlPlaneDatabase: ControlPlaneDatabaseService,
  ) {}

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  async listSectors(filter: {
    status?: ClassificationStatus;
    search?: string;
    parentSectorId?: string;
  } = {}): Promise<IndustrySector[]> {
    const clauses: string[] = [];
    const values: string[] = [];
    if (filter.status) {
      values.push(filter.status);
      clauses.push(`status = $${values.length}`);
    }
    if (filter.search?.trim()) {
      values.push(`%${filter.search.trim()}%`);
      clauses.push(`(code ILIKE $${values.length} OR name ILIKE $${values.length} OR description ILIKE $${values.length})`);
    }
    if (filter.parentSectorId) {
      values.push(filter.parentSectorId);
      clauses.push(`parent_sector_id = $${values.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const result = await this.pool.query<SectorRow>(
      `SELECT * FROM edge_industry_sectors ${where}
       ORDER BY parent_sector_id NULLS FIRST, name, code`,
      values,
    );
    return result.rows.map(mapSector);
  }

  async createSector(input: {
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
    translations?: IndustrySector['translations'];
  }): Promise<IndustrySector> {
    try {
      const result = await this.pool.query<SectorRow>(
        `INSERT INTO edge_industry_sectors (
           id, code, name, description, parent_sector_id, status,
           external_taxonomy, external_code, metadata, icon_ref, image_ref, translations
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12::jsonb)
         RETURNING *`,
        [
          randomUUID(),
          input.code,
          input.name.trim(),
          input.description ?? null,
          input.parentSectorId ?? null,
          input.status ?? 'ACTIVE',
          input.externalTaxonomy ?? null,
          input.externalCode ?? null,
          JSON.stringify(input.metadata ?? {}),
          input.iconRef ?? null,
          input.imageRef ?? null,
          JSON.stringify(input.translations ?? {}),
        ],
      );
      return mapSector(result.rows[0]);
    } catch (error) {
      return throwConstraintError(error);
    }
  }

  async updateSector(input: {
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
    translations?: IndustrySector['translations'];
  }): Promise<IndustrySector> {
    const currentResult = await this.pool.query<SectorRow>(
      `SELECT * FROM edge_industry_sectors WHERE id = $1`,
      [input.id],
    );
    const current = currentResult.rows[0];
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
    try {
      const result = await this.pool.query<SectorRow>(
        `UPDATE edge_industry_sectors SET
           name = $2, description = $3, parent_sector_id = $4, status = $5,
           external_taxonomy = $6, external_code = $7, metadata = $8::jsonb,
           icon_ref = $9, image_ref = $10, translations = $11::jsonb,
           version = version + 1, updated_at = NOW()
         WHERE id = $1 AND version = $12
         RETURNING *`,
        [
          input.id,
          input.name?.trim() ?? current.name,
          input.description !== undefined
            ? input.description
            : current.description,
          input.parentSectorId !== undefined
            ? input.parentSectorId
            : current.parent_sector_id,
          input.status ?? current.status,
          input.externalTaxonomy !== undefined
            ? input.externalTaxonomy
            : current.external_taxonomy,
          input.externalCode !== undefined
            ? input.externalCode
            : current.external_code,
          JSON.stringify(input.metadata ?? current.metadata ?? {}),
          input.iconRef !== undefined ? input.iconRef : current.icon_ref,
          input.imageRef !== undefined ? input.imageRef : current.image_ref,
          JSON.stringify(input.translations ?? current.translations ?? {}),
          current.version,
        ],
      );
      if (!result.rows[0]) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Sector changed while it was being updated',
        );
      }
      return mapSector(result.rows[0]);
    } catch (error) {
      return throwConstraintError(error);
    }
  }

  async deleteSector(id: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const current = await client.query<{ id: string }>(
        `SELECT id FROM edge_industry_sectors WHERE id = $1 FOR UPDATE`,
        [id],
      );
      if (!current.rows[0]) {
        throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Sector not found');
      }
      const references = await client.query<{ count: string }>(
        `SELECT (
           (SELECT COUNT(*) FROM edge_industry_sectors WHERE parent_sector_id = $1) +
           (SELECT COUNT(*) FROM edge_business_profile_sector_assignments WHERE sector_id = $1) +
           (SELECT COUNT(*) FROM edge_vertical_industry_sector_assignments WHERE sector_id = $1)
         )::text AS count`,
        [id],
      );
      if (Number(references.rows[0]?.count ?? 0) > 0) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Sector is referenced; deactivate or reassign it before deleting',
        );
      }
      await client.query(`DELETE FROM edge_industry_sectors WHERE id = $1`, [id]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      return throwConstraintError(error);
    } finally {
      client.release();
    }
  }

  async listProfiles(filter: {
    status?: ClassificationStatus;
    search?: string;
    sectorId?: string;
  } = {}): Promise<BusinessProfileCatalogEntry[]> {
    const clauses: string[] = [];
    const values: string[] = [];
    if (filter.status) {
      values.push(filter.status);
      clauses.push(`profile.status = $${values.length}`);
    }
    if (filter.search?.trim()) {
      values.push(`%${filter.search.trim()}%`);
      clauses.push(`(profile.code ILIKE $${values.length} OR profile.name ILIKE $${values.length} OR profile.description ILIKE $${values.length})`);
    }
    if (filter.sectorId) {
      values.push(filter.sectorId);
      clauses.push(`EXISTS (
        SELECT 1 FROM edge_business_profile_sector_assignments AS filter_sector
        WHERE filter_sector.profile_id = profile.id AND filter_sector.sector_id = $${values.length}
      )`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const result = await this.pool.query<ProfileRow>(
      `SELECT
         profile.*,
         COALESCE((
           SELECT array_agg(assignment.sector_id ORDER BY assignment.sector_id)
           FROM edge_business_profile_sector_assignments AS assignment
           WHERE assignment.profile_id = profile.id
         ), ARRAY[]::uuid[]) AS sector_ids,
         (
           SELECT COUNT(DISTINCT assignment.vertical_id)::int
           FROM edge_vertical_business_profile_assignments AS assignment
           WHERE assignment.profile_id = profile.id AND assignment.needs_review = FALSE
         ) AS vertical_count
       FROM edge_business_profile_catalog AS profile
       ${where}
       ORDER BY profile.name, profile.code`,
      values,
    );
    return result.rows.map(mapProfile);
  }

  async createProfile(input: {
    code: string;
    name: string;
    description?: string | null;
    status?: ClassificationStatus;
    metadata?: Record<string, unknown>;
    sectorIds: string[];
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: BusinessProfileCatalogEntry['translations'];
  }): Promise<BusinessProfileCatalogEntry> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query<ProfileRow>(
        `INSERT INTO edge_business_profile_catalog (
           id, code, name, description, status, needs_review, metadata
           , icon_ref, image_ref, translations
           ) VALUES ($1,$2,$3,$4,$5,FALSE,$6::jsonb,$7,$8,$9::jsonb)
         RETURNING *, ARRAY[]::uuid[] AS sector_ids, 0::int AS vertical_count`,
        [
          randomUUID(),
          input.code,
          input.name.trim(),
          input.description ?? null,
          input.status ?? 'ACTIVE',
          JSON.stringify(input.metadata ?? {}),
          input.iconRef ?? null,
          input.imageRef ?? null,
          JSON.stringify(input.translations ?? {}),
        ],
      );
      for (const sectorId of input.sectorIds) {
        await client.query(
          `INSERT INTO edge_business_profile_sector_assignments (profile_id, sector_id)
           VALUES ($1,$2)`,
          [result.rows[0].id, sectorId],
        );
      }
      await client.query('COMMIT');
      return {
        ...mapProfile(result.rows[0]),
        sectorIds: input.sectorIds,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      return throwConstraintError(error);
    } finally {
      client.release();
    }
  }

  async updateProfile(input: {
    id: string;
    name?: string;
    description?: string | null;
    status?: ClassificationStatus;
    expectedVersion?: number;
    metadata?: Record<string, unknown>;
    sectorIds?: string[];
    iconRef?: string | null;
    imageRef?: string | null;
    translations?: BusinessProfileCatalogEntry['translations'];
  }): Promise<BusinessProfileCatalogEntry | null> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const current = await client.query<{ version: number }>(
        `SELECT version FROM edge_business_profile_catalog WHERE id = $1 FOR UPDATE`,
        [input.id],
      );
      if (!current.rows[0]) {
        await client.query('ROLLBACK');
        return null;
      }
      if (
        input.expectedVersion !== undefined &&
        input.expectedVersion !== current.rows[0].version
      ) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Business profile changed since it was loaded',
        );
      }
      const updated = await client.query<ProfileRow>(
        `UPDATE edge_business_profile_catalog SET
           name = COALESCE($2, name),
           description = CASE WHEN $3::boolean THEN $4 ELSE description END,
           status = COALESCE($5, status),
           metadata = COALESCE($6::jsonb, metadata),
           icon_ref = CASE WHEN $7::boolean THEN $8 ELSE icon_ref END,
           image_ref = CASE WHEN $9::boolean THEN $10 ELSE image_ref END,
           translations = COALESCE($11::jsonb, translations),
           version = version + 1,
           updated_at = NOW()
         WHERE id = $1 AND version = $12
         RETURNING *, ARRAY[]::uuid[] AS sector_ids, 0::int AS vertical_count`,
        [
          input.id,
          input.name?.trim() ?? null,
          input.description !== undefined,
          input.description ?? null,
          input.status ?? null,
          input.metadata ? JSON.stringify(input.metadata) : null,
          input.iconRef !== undefined,
          input.iconRef ?? null,
          input.imageRef !== undefined,
          input.imageRef ?? null,
          input.translations ? JSON.stringify(input.translations) : null,
          current.rows[0].version,
        ],
      );
      if (!updated.rows[0]) {
        await client.query('ROLLBACK');
        return null;
      }
      if (input.sectorIds !== undefined) {
        await client.query(
          `DELETE FROM edge_business_profile_sector_assignments WHERE profile_id = $1`,
          [input.id],
        );
        for (const sectorId of input.sectorIds) {
          await client.query(
            `INSERT INTO edge_business_profile_sector_assignments (profile_id, sector_id)
             VALUES ($1,$2)`,
            [input.id, sectorId],
          );
        }
      }
      await client.query('COMMIT');
      const profile = mapProfile(updated.rows[0]);
      return {
        ...profile,
        sectorIds:
          input.sectorIds ??
          (await this.listProfiles()).find((entry) => entry.id === input.id)
            ?.sectorIds ??
          [],
      };
    } catch (error) {
      await client.query('ROLLBACK');
      return throwConstraintError(error);
    } finally {
      client.release();
    }
  }

  async deleteProfile(id: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const current = await client.query<{ id: string }>(
        `SELECT id FROM edge_business_profile_catalog WHERE id = $1 FOR UPDATE`,
        [id],
      );
      if (!current.rows[0]) {
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Business profile not found',
        );
      }
      const references = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM edge_vertical_business_profile_assignments
         WHERE profile_id = $1`,
        [id],
      );
      if (Number(references.rows[0]?.count ?? 0) > 0) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Profile is assigned to verticals; deactivate or reassign it before deleting',
        );
      }
      await client.query(
        `DELETE FROM edge_business_profile_catalog WHERE id = $1`,
        [id],
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      return throwConstraintError(error);
    } finally {
      client.release();
    }
  }

  async getVerticalClassification(
    verticalId: string,
  ): Promise<VerticalClassification> {
    const vertical = await this.pool.query(
      `SELECT id FROM edge_verticals WHERE id = $1`,
      [verticalId],
    );
    if (!vertical.rows[0]) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    const [sectors, profiles] = await Promise.all([
      this.pool.query<{
        sector_id: string;
        is_primary: boolean;
        needs_review: boolean;
      }>(
        `SELECT sector_id, is_primary, needs_review
         FROM edge_vertical_industry_sector_assignments
         WHERE vertical_id = $1
         ORDER BY is_primary DESC, sector_id`,
        [verticalId],
      ),
      this.pool.query<{
        profile_id: string;
        profile_template_id: string | null;
        is_primary: boolean;
        needs_review: boolean;
      }>(
        `SELECT profile_id, profile_template_id, is_primary, needs_review
         FROM edge_vertical_business_profile_assignments
         WHERE vertical_id = $1
         ORDER BY is_primary DESC, profile_id`,
        [verticalId],
      ),
    ]);
    return {
      verticalId,
      sectors: sectors.rows.map((row) => ({
        sectorId: row.sector_id,
        isPrimary: row.is_primary,
        needsReview: row.needs_review,
      })),
      profiles: profiles.rows.map((row) => ({
        profileId: row.profile_id,
        profileTemplateId: row.profile_template_id,
        isPrimary: row.is_primary,
        needsReview: row.needs_review,
      })),
    };
  }

  async setVerticalClassification(input: {
    verticalId: string;
    sectors: Array<{ sectorId: string; isPrimary: boolean }>;
    profiles: Array<{
      profileId: string;
      profileTemplateId?: string | null;
      isPrimary: boolean;
    }>;
  }): Promise<VerticalClassification> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const verticalResult = await client.query(
        `SELECT id FROM edge_verticals WHERE id = $1 FOR UPDATE`,
        [input.verticalId],
      );
      if (!verticalResult.rows[0]) {
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Vertical not found',
        );
      }
      const currentSectors = await client.query<{ sector_id: string }>(
        `SELECT sector_id
         FROM edge_vertical_industry_sector_assignments
         WHERE vertical_id = $1`,
        [input.verticalId],
      );
      const currentProfiles = await client.query<{ profile_id: string }>(
        `SELECT profile_id
         FROM edge_vertical_business_profile_assignments
         WHERE vertical_id = $1`,
        [input.verticalId],
      );
      const existingSectorIds = new Set(
        currentSectors.rows.map((row) => row.sector_id),
      );
      const existingProfileIds = new Set(
        currentProfiles.rows.map((row) => row.profile_id),
      );
      const sectorIds = input.sectors.map((item) => item.sectorId);
      if (sectorIds.length) {
        const found = await client.query<{ id: string; status: string }>(
          `SELECT id, status
           FROM edge_industry_sectors
           WHERE id = ANY($1::uuid[])
           FOR SHARE`,
          [sectorIds],
        );
        if (found.rowCount !== sectorIds.length) {
          throw new DomainError(
            ErrorCode.RESOURCE_NOT_FOUND,
            'Industry sector not found',
          );
        }
        if (
          found.rows.some(
            (sector) =>
              sector.status !== 'ACTIVE' &&
              !existingSectorIds.has(sector.id),
          )
        ) {
          throw new DomainError(
            ErrorCode.VALIDATION_ERROR,
            'Only active industry sectors can be newly assigned',
          );
        }
      }
      const profileIds = input.profiles.map((item) => item.profileId);
      const profileCodes = new Map<string, string>();
      if (profileIds.length) {
        const found = await client.query<{
          id: string;
          code: string;
          status: string;
        }>(
          `SELECT id, code, status
           FROM edge_business_profile_catalog
           WHERE id = ANY($1::uuid[])
           FOR SHARE`,
          [profileIds],
        );
        if (found.rowCount !== profileIds.length) {
          throw new DomainError(
            ErrorCode.RESOURCE_NOT_FOUND,
            'Business profile not found',
          );
        }
        if (
          found.rows.some(
            (profile) =>
              profile.status !== 'ACTIVE' &&
              !existingProfileIds.has(profile.id),
          )
        ) {
          throw new DomainError(
            ErrorCode.VALIDATION_ERROR,
            'Only active business profiles can be newly assigned',
          );
        }
        for (const profile of found.rows) {
          profileCodes.set(profile.id, profile.code);
        }
      }
      const resolvedProfiles: typeof input.profiles = [];
      for (const assignment of input.profiles) {
        let profileTemplateId = assignment.profileTemplateId ?? null;
        if (profileTemplateId) {
          const template = await client.query(
            `SELECT template.id
             FROM edge_business_profile_templates AS template
             WHERE template.vertical_id = $1
               AND template.id = $2
               AND template.code = $3`,
            [
              input.verticalId,
              profileTemplateId,
              profileCodes.get(assignment.profileId),
            ],
          );
          if (!template.rows[0]) {
            throw new DomainError(
              ErrorCode.VALIDATION_ERROR,
              'A vertical profile template must match the assigned profile and belong to this vertical',
            );
          }
        } else {
          const matchingTemplate = await client.query<{ id: string }>(
            `SELECT id
             FROM edge_business_profile_templates
             WHERE vertical_id = $1 AND code = $2`,
            [input.verticalId, profileCodes.get(assignment.profileId)],
          );
          profileTemplateId = matchingTemplate.rows[0]?.id ?? null;
        }
        resolvedProfiles.push({ ...assignment, profileTemplateId });
      }

      await client.query(
        `DELETE FROM edge_vertical_industry_sector_assignments WHERE vertical_id = $1`,
        [input.verticalId],
      );
      await client.query(
        `DELETE FROM edge_vertical_business_profile_assignments WHERE vertical_id = $1`,
        [input.verticalId],
      );
      for (const item of input.sectors) {
        await client.query(
          `INSERT INTO edge_vertical_industry_sector_assignments (
             vertical_id, sector_id, is_primary, source, needs_review
           ) VALUES ($1,$2,$3,'manual',FALSE)`,
          [input.verticalId, item.sectorId, item.isPrimary],
        );
      }
      for (const item of resolvedProfiles) {
        await client.query(
          `INSERT INTO edge_vertical_business_profile_assignments (
             vertical_id, profile_id, profile_template_id, is_primary, source, needs_review
           ) VALUES ($1,$2,$3,$4,'manual',FALSE)`,
          [
            input.verticalId,
            item.profileId,
            item.profileTemplateId ?? null,
            item.isPrimary,
          ],
        );
      }
      await client.query('COMMIT');
      return {
        verticalId: input.verticalId,
        sectors: input.sectors.map((item) => ({
          ...item,
          needsReview: false,
        })),
        profiles: resolvedProfiles.map((item) => ({
          ...item,
          profileTemplateId: item.profileTemplateId ?? null,
          needsReview: false,
        })),
      };
    } catch (error) {
      await client.query('ROLLBACK');
      return throwConstraintError(error);
    } finally {
      client.release();
    }
  }

  async listGroups(by: 'sector' | 'profile'): Promise<VerticalGroup[]> {
    const query =
      by === 'sector'
        ? `SELECT sector.id, sector.code, sector.name, sector.translations,
             COUNT(DISTINCT assignment.vertical_id)::int AS vertical_count
           FROM edge_industry_sectors AS sector
           LEFT JOIN edge_vertical_industry_sector_assignments AS assignment
             ON assignment.sector_id = sector.id
             AND assignment.needs_review = FALSE
           GROUP BY sector.id
           ORDER BY sector.name, sector.code`
        : `SELECT profile.id, profile.code, profile.name, profile.translations,
             COUNT(DISTINCT assignment.vertical_id)::int AS vertical_count
           FROM edge_business_profile_catalog AS profile
           LEFT JOIN edge_vertical_business_profile_assignments AS assignment
             ON assignment.profile_id = profile.id
             AND assignment.needs_review = FALSE
           GROUP BY profile.id
           ORDER BY profile.name, profile.code`;
    const result = await this.pool.query<{
      id: string;
      code: string;
      name: string;
      translations: ClassificationTranslations;
      vertical_count: number;
    }>(query);
    return result.rows.map((row) => ({
      id: row.id,
      code: row.code,
      name: row.name,
      translations: row.translations ?? {},
      verticalCount: Number(row.vertical_count ?? 0),
    }));
  }

  async listVerticalsByGroup(input: {
    by: 'sector' | 'profile';
    groupId: string;
    page: number;
    limit: number;
  }): Promise<{ items: ClassifiedVertical[]; total: number }> {
    return this.listClassifiedVerticals({
      page: input.page,
      limit: input.limit,
      groupBy: input.by,
      groupId: input.groupId,
    });
  }

  async listClassifiedVerticals(
    input: ClassifiedVerticalFilter,
  ): Promise<{ items: ClassifiedVertical[]; total: number }> {
    const values: unknown[] = [];
    const clauses: string[] = [];
    const addValue = (value: unknown) => {
      values.push(value);
      return `$${values.length}`;
    };
    const addApplicationFilter = (condition: (parameter: string) => string, value: string) => {
      const parameter = addValue(value);
      clauses.push(`EXISTS (
        SELECT 1
        FROM edge_vertical_business_profile_assignments AS app_assignment
        JOIN edge_business_profile_templates AS app_template
          ON app_template.id = app_assignment.profile_template_id
        CROSS JOIN LATERAL jsonb_array_elements(
          CASE
            WHEN jsonb_typeof(app_template.metadata #> '{architecture,applications}') = 'array'
              THEN app_template.metadata #> '{architecture,applications}'
            ELSE '[]'::jsonb
          END
        ) AS application(value)
        WHERE app_assignment.vertical_id = vertical.id
          AND app_assignment.needs_review = FALSE
          AND ${condition(parameter)}
      )`);
    };

    if (input.verticalId) {
      clauses.push(`vertical.id = ${addValue(input.verticalId)}`);
    }
    if (input.verticalIds?.length) {
      clauses.push(`vertical.id = ANY(${addValue(input.verticalIds)}::uuid[])`);
    }
    if (input.status) {
      clauses.push(`vertical.status = ${addValue(input.status)}`);
    }
    if (input.search?.trim()) {
      const parameter = addValue(`%${input.search.trim()}%`);
      clauses.push(`(
        vertical.code ILIKE ${parameter}
        OR vertical.slug ILIKE ${parameter}
        OR vertical.display_name ILIKE ${parameter}
        OR vertical.description ILIKE ${parameter}
      )`);
    }
    if (input.sectorId) {
      clauses.push(`EXISTS (
        SELECT 1 FROM edge_vertical_industry_sector_assignments AS sector_filter
        WHERE sector_filter.vertical_id = vertical.id
          AND sector_filter.sector_id = ${addValue(input.sectorId)}
          AND sector_filter.needs_review = FALSE
      )`);
    }
    if (input.profileId) {
      clauses.push(`EXISTS (
        SELECT 1 FROM edge_vertical_business_profile_assignments AS profile_filter
        WHERE profile_filter.vertical_id = vertical.id
          AND profile_filter.profile_id = ${addValue(input.profileId)}
          AND profile_filter.needs_review = FALSE
      )`);
    }
    if (input.groupBy && input.groupId) {
      const assignmentTable =
        input.groupBy === 'sector'
          ? 'edge_vertical_industry_sector_assignments'
          : 'edge_vertical_business_profile_assignments';
      const keyColumn =
        input.groupBy === 'sector' ? 'sector_id' : 'profile_id';
      clauses.push(`EXISTS (
        SELECT 1 FROM ${assignmentTable} AS group_filter
        WHERE group_filter.vertical_id = vertical.id
          AND group_filter.${keyColumn} = ${addValue(input.groupId)}
          AND group_filter.needs_review = FALSE
      )`);
    }
    if (input.orientation) {
      const parameter = addValue(input.orientation);
      clauses.push(`EXISTS (
        SELECT 1
        FROM edge_vertical_business_profile_assignments AS orientation_assignment
        JOIN edge_business_profile_templates AS orientation_template
          ON orientation_template.id = orientation_assignment.profile_template_id
        WHERE orientation_assignment.vertical_id = vertical.id
          AND orientation_assignment.needs_review = FALSE
          AND orientation_template.metadata #>> '{architecture,orientation}' = ${parameter}
      )`);
    }
    if (input.applicationSlug) {
      addApplicationFilter(
        (parameter) => `application.value->>'applicationSlug' ILIKE ${parameter}`,
        `%${input.applicationSlug.trim()}%`,
      );
    }
    if (input.applicationFamily) {
      addApplicationFilter(
        (parameter) => `application.value->>'family' = ${parameter}`,
        input.applicationFamily,
      );
    }
    if (input.applicationFitment) {
      addApplicationFilter(
        (parameter) => `application.value->>'fitment' = ${parameter}`,
        input.applicationFitment,
      );
    }
    if (input.mobileAssessment) {
      addApplicationFilter(
        (parameter) =>
          `COALESCE(
             application.value #>> '{mobileSupport,assessment}',
             'not_assessed'
           ) = ${parameter}`,
        input.mobileAssessment,
      );
    }
    if (input.mobilePlatform) {
      addApplicationFilter(
        (parameter) =>
          `(application.value #> '{mobileSupport,platforms}') ? ${parameter}`,
        input.mobilePlatform,
      );
    }
    if (input.mobileCapability) {
      addApplicationFilter(
        (parameter) =>
          `(application.value #> '{mobileSupport,capabilities}') ? ${parameter}`,
        input.mobileCapability,
      );
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const countResult = await this.pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM edge_verticals AS vertical ${where}`,
      values,
    );
    const pageValues = [...values];
    pageValues.push(input.limit, (input.page - 1) * input.limit);
    const limitPlaceholder = `$${pageValues.length - 1}`;
    const offsetPlaceholder = `$${pageValues.length}`;
    const result = await this.pool.query<{
      id: string;
      code: string;
      slug: string;
      display_name: string;
      description: string | null;
      status: string;
      icon_ref: string | null;
      visual_identity_ref: string | null;
      image_ref: string | null;
      theme_colors: Record<string, string> | null;
      translations: ClassifiedVertical['translations'] | null;
      configuration_version: number;
      created_at: Date;
      updated_at: Date;
      sectors: ClassifiedVertical['sectors'];
      profiles: ClassifiedVertical['profiles'];
      applications: ClassifiedVertical['applications'];
    }>(
      `SELECT
         vertical.id, vertical.code, vertical.slug, vertical.display_name,
         vertical.description, vertical.status, vertical.icon_ref,
         vertical.visual_identity_ref, vertical.image_ref, vertical.theme_colors,
         vertical.translations, vertical.configuration_version,
         vertical.created_at, vertical.updated_at,
         COALESCE((
           SELECT jsonb_agg(jsonb_build_object(
             'id', sector.id, 'code', sector.code, 'name', sector.name,
             'translations', sector.translations, 'iconRef', sector.icon_ref,
             'imageRef', sector.image_ref, 'isPrimary', assignment.is_primary
           ) ORDER BY assignment.is_primary DESC, sector.name)
           FROM edge_vertical_industry_sector_assignments AS assignment
           JOIN edge_industry_sectors AS sector ON sector.id = assignment.sector_id
           WHERE assignment.vertical_id = vertical.id AND assignment.needs_review = FALSE
         ), '[]'::jsonb) AS sectors,
         COALESCE((
           SELECT jsonb_agg(jsonb_build_object(
             'id', profile.id, 'code', profile.code, 'name', profile.name,
             'translations', profile.translations, 'iconRef', profile.icon_ref,
             'imageRef', profile.image_ref, 'isPrimary', assignment.is_primary
           ) ORDER BY assignment.is_primary DESC, profile.name)
           FROM edge_vertical_business_profile_assignments AS assignment
           JOIN edge_business_profile_catalog AS profile ON profile.id = assignment.profile_id
           WHERE assignment.vertical_id = vertical.id AND assignment.needs_review = FALSE
         ), '[]'::jsonb) AS profiles,
         COALESCE((
           SELECT jsonb_agg(jsonb_build_object(
             'profileId', profile.id,
             'profileCode', profile.code,
             'orientation', template.metadata #>> '{architecture,orientation}',
             'application', application.value
           ) ORDER BY profile.code, application.value->>'applicationSlug')
           FROM edge_vertical_business_profile_assignments AS assignment
           JOIN edge_business_profile_catalog AS profile ON profile.id = assignment.profile_id
           JOIN edge_business_profile_templates AS template
             ON template.id = assignment.profile_template_id
           CROSS JOIN LATERAL jsonb_array_elements(
             CASE
               WHEN jsonb_typeof(template.metadata #> '{architecture,applications}') = 'array'
                 THEN template.metadata #> '{architecture,applications}'
               ELSE '[]'::jsonb
             END
           ) AS application(value)
           WHERE assignment.vertical_id = vertical.id AND assignment.needs_review = FALSE
         ), '[]'::jsonb) AS applications
       FROM edge_verticals AS vertical
       ${where}
       ORDER BY vertical.display_name, vertical.code
       LIMIT ${limitPlaceholder} OFFSET ${offsetPlaceholder}`,
      pageValues,
    );
    return {
      items: result.rows.map((row) => ({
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
        configurationVersion: row.configuration_version,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        sectors: row.sectors ?? [],
        profiles: row.profiles ?? [],
        applications: row.applications ?? [],
      })),
      total: Number(countResult.rows[0]?.count ?? 0),
    };
  }
}
