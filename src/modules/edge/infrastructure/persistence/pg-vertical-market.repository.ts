import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type { VerticalMarketRepositoryPort } from '../../domain/ports/vertical-market-repository.port.js';
import type {
  VerticalMarketReadinessAssessment,
  VerticalMarketReadinessCheck,
  VerticalMarketTarget,
} from '../../domain/vertical-market/vertical-market.entity.js';

type TargetRow = {
  id: string;
  vertical_id: string;
  market_id: string;
  status: string;
  notes: string | null;
  metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
  created_by: string | null;
  updated_by: string | null;
};

type AssessmentRow = {
  id: string;
  vertical_id: string;
  market_id: string;
  target_id: string | null;
  assessment_version: number;
  status: string;
  result: string | null;
  checks: unknown;
  blockers: unknown;
  warnings: unknown;
  decision_rationale: string | null;
  reviewer_id: string | null;
  assessed_at: Date | null;
  expires_at: Date | null;
  metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
  created_by: string | null;
  updated_by: string | null;
  row_version: number;
};

@Injectable()
export class PgVerticalMarketRepository implements VerticalMarketRepositoryPort {
  constructor(private readonly controlPlaneDatabase: ControlPlaneDatabaseService) {}

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  private mapTarget(r: TargetRow): VerticalMarketTarget {
    return {
      id: r.id,
      verticalId: r.vertical_id,
      marketId: r.market_id,
      status: r.status,
      notes: r.notes,
      metadata: r.metadata ?? {},
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      createdBy: r.created_by,
      updatedBy: r.updated_by,
    };
  }

  private mapAssessment(r: AssessmentRow): VerticalMarketReadinessAssessment {
    return {
      id: r.id,
      verticalId: r.vertical_id,
      marketId: r.market_id,
      targetId: r.target_id,
      assessmentVersion: r.assessment_version,
      status: r.status,
      result: r.result,
      checks: (Array.isArray(r.checks) ? r.checks : []) as VerticalMarketReadinessCheck[],
      blockers: (Array.isArray(r.blockers) ? r.blockers : []).map(String),
      warnings: (Array.isArray(r.warnings) ? r.warnings : []).map(String),
      decisionRationale: r.decision_rationale,
      reviewerId: r.reviewer_id,
      assessedAt: r.assessed_at,
      expiresAt: r.expires_at,
      metadata: r.metadata ?? {},
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      createdBy: r.created_by,
      updatedBy: r.updated_by,
      rowVersion: r.row_version,
    };
  }

  async upsertTarget(input: {
    verticalId: string;
    marketId: string;
    status?: string;
    notes?: string | null;
    actorId?: string | null;
  }): Promise<VerticalMarketTarget> {
    const id = randomUUID();
    const status = input.status ?? 'TARGETED';
    const result = await this.pool.query<TargetRow>(
      `INSERT INTO edge_vertical_market_targets (
         id, vertical_id, market_id, status, notes, created_by, updated_by
       ) VALUES ($1,$2,$3,$4,$5,$6,$6)
       ON CONFLICT (vertical_id, market_id) DO UPDATE SET
         status = EXCLUDED.status,
         notes = COALESCE(EXCLUDED.notes, edge_vertical_market_targets.notes),
         updated_at = NOW(),
         updated_by = EXCLUDED.updated_by
       RETURNING *`,
      [id, input.verticalId, input.marketId, status, input.notes ?? null, input.actorId ?? null],
    );
    return this.mapTarget(result.rows[0]);
  }

  async listTargets(filter: {
    verticalId?: string;
    marketId?: string;
    limit?: number;
  }): Promise<readonly VerticalMarketTarget[]> {
    const limit = Math.min(filter.limit ?? 100, 200);
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (filter.verticalId) {
      params.push(filter.verticalId);
      clauses.push(`vertical_id = $${params.length}`);
    }
    if (filter.marketId) {
      params.push(filter.marketId);
      clauses.push(`market_id = $${params.length}`);
    }
    params.push(limit);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const result = await this.pool.query<TargetRow>(
      `SELECT * FROM edge_vertical_market_targets ${where}
       ORDER BY updated_at DESC LIMIT $${params.length}`,
      params,
    );
    return result.rows.map((r) => this.mapTarget(r));
  }

  async findTarget(
    verticalId: string,
    marketId: string,
  ): Promise<VerticalMarketTarget | null> {
    const result = await this.pool.query<TargetRow>(
      `SELECT * FROM edge_vertical_market_targets
       WHERE vertical_id = $1 AND market_id = $2`,
      [verticalId, marketId],
    );
    return result.rows[0] ? this.mapTarget(result.rows[0]) : null;
  }

  async nextAssessmentVersion(verticalId: string, marketId: string): Promise<number> {
    const result = await this.pool.query<{ max: number | null }>(
      `SELECT MAX(assessment_version) AS max
       FROM edge_vertical_market_readiness_assessments
       WHERE vertical_id = $1 AND market_id = $2`,
      [verticalId, marketId],
    );
    return Number(result.rows[0]?.max ?? 0) + 1;
  }

  async createAssessment(input: {
    verticalId: string;
    marketId: string;
    targetId?: string | null;
    assessmentVersion: number;
    status: string;
    result: string | null;
    checks: unknown;
    blockers: unknown;
    warnings: unknown;
    actorId?: string | null;
  }): Promise<VerticalMarketReadinessAssessment> {
    const id = randomUUID();
    const result = await this.pool.query<AssessmentRow>(
      `INSERT INTO edge_vertical_market_readiness_assessments (
         id, vertical_id, market_id, target_id, assessment_version, status, result,
         checks, blockers, warnings, assessed_at, created_by, updated_by
       ) VALUES (
         $1,$2,$3,$4,$5,$6,$7,
         $8::jsonb,$9::jsonb,$10::jsonb, NOW(), $11, $11
       ) RETURNING *`,
      [
        id,
        input.verticalId,
        input.marketId,
        input.targetId ?? null,
        input.assessmentVersion,
        input.status,
        input.result,
        JSON.stringify(input.checks ?? []),
        JSON.stringify(input.blockers ?? []),
        JSON.stringify(input.warnings ?? []),
        input.actorId ?? null,
      ],
    );
    return this.mapAssessment(result.rows[0]);
  }

  async listAssessments(filter: {
    verticalId?: string;
    marketId?: string;
    limit?: number;
  }): Promise<readonly VerticalMarketReadinessAssessment[]> {
    const limit = Math.min(filter.limit ?? 50, 200);
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (filter.verticalId) {
      params.push(filter.verticalId);
      clauses.push(`vertical_id = $${params.length}`);
    }
    if (filter.marketId) {
      params.push(filter.marketId);
      clauses.push(`market_id = $${params.length}`);
    }
    params.push(limit);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const result = await this.pool.query<AssessmentRow>(
      `SELECT * FROM edge_vertical_market_readiness_assessments ${where}
       ORDER BY assessment_version DESC, created_at DESC
       LIMIT $${params.length}`,
      params,
    );
    return result.rows.map((r) => this.mapAssessment(r));
  }

  async findAssessmentById(id: string): Promise<VerticalMarketReadinessAssessment | null> {
    const result = await this.pool.query<AssessmentRow>(
      `SELECT * FROM edge_vertical_market_readiness_assessments WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.mapAssessment(result.rows[0]) : null;
  }

  async transitionAssessment(input: {
    id: string;
    status: string;
    result?: string | null;
    decisionRationale?: string | null;
    reviewerId?: string | null;
    actorId?: string | null;
    expectedRowVersion: number;
  }): Promise<VerticalMarketReadinessAssessment> {
    const result = await this.pool.query<AssessmentRow>(
      `UPDATE edge_vertical_market_readiness_assessments SET
         status = $2,
         result = COALESCE($3, result),
         decision_rationale = COALESCE($4, decision_rationale),
         reviewer_id = COALESCE($5, reviewer_id),
         updated_by = $6,
         updated_at = NOW(),
         assessed_at = NOW(),
         row_version = row_version + 1
       WHERE id = $1 AND row_version = $7
       RETURNING *`,
      [
        input.id,
        input.status,
        input.result ?? null,
        input.decisionRationale ?? null,
        input.reviewerId ?? null,
        input.actorId ?? null,
        input.expectedRowVersion,
      ],
    );
    if (!result.rows[0]) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Vertical-market readiness assessment version conflict or missing',
        [{ id: input.id, expectedRowVersion: input.expectedRowVersion }],
      );
    }
    return this.mapAssessment(result.rows[0]);
  }
}
