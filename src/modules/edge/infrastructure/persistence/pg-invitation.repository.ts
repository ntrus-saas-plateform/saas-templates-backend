import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type {
  CreateEdgeInvitationParams,
  InvitationRepositoryPort,
} from '../../domain/ports/invitation-repository.port.js';
import {
  EdgeInvitationStatus,
  type EdgeInvitation,
} from '../../domain/invitation/edge-invitation.entity.js';

interface Row {
  id: string;
  email: string;
  invited_by: string;
  token_hash: string;
  status: EdgeInvitationStatus;
  expires_at: Date;
  accepted_at: Date | null;
  vertical_ids: unknown;
  role_codes: unknown;
  workflow_state: string | null;
  delivery_status: string | null;
  effective_status?: EdgeInvitationStatus;
  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class PgInvitationRepository implements InvitationRepositoryPort {
  constructor(
    private readonly controlPlaneDatabase: ControlPlaneDatabaseService,
  ) {}

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  private executor(transaction?: unknown): Pool | PoolClient {
    return transaction ? (transaction as PoolClient) : this.pool;
  }

  async findById(
    id: string,
    transaction?: unknown,
  ): Promise<EdgeInvitation | null> {
    const result = await this.executor(transaction).query<Row>(
      `SELECT * FROM edge_invitations WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async findByTokenHash(
    tokenHash: string,
    transaction?: unknown,
  ): Promise<EdgeInvitation | null> {
    const result = await this.executor(transaction).query<Row>(
      `SELECT * FROM edge_invitations WHERE token_hash = $1${transaction ? ' FOR UPDATE' : ''}`,
      [tokenHash],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async listPendingByEmail(
    email: string,
    transaction?: unknown,
  ): Promise<readonly EdgeInvitation[]> {
    const result = await this.executor(transaction).query<Row>(
      `SELECT * FROM edge_invitations
       WHERE lower(email) = lower($1) AND status = 'PENDING'
       ORDER BY created_at DESC`,
      [email],
    );
    return result.rows.map((r) => this.map(r));
  }

  async list(params: {
    page: number;
    limit: number;
    status?: EdgeInvitationStatus;
  }): Promise<{ items: readonly EdgeInvitation[]; total: number }> {
    const offset = (params.page - 1) * params.limit;
    const clauses: string[] = [];
    const values: unknown[] = [];
    if (params.status === EdgeInvitationStatus.EXPIRED) {
      clauses.push(
        `(status = 'EXPIRED' OR (status = 'PENDING' AND expires_at <= NOW()))`,
      );
    } else if (params.status === EdgeInvitationStatus.PENDING) {
      clauses.push(`status = 'PENDING' AND expires_at > NOW()`);
    } else if (params.status) {
      values.push(params.status);
      clauses.push(`status = $${values.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const countParams = [...values];
    values.push(params.limit, offset);
    const [countResult, result] = await Promise.all([
      this.pool.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM edge_invitations ${where}`,
        countParams,
      ),
      this.pool.query<Row>(
        `SELECT *, CASE
           WHEN status = 'PENDING' AND expires_at <= NOW() THEN 'EXPIRED'
           ELSE status
         END AS effective_status
         FROM edge_invitations ${where}
         ORDER BY created_at DESC, id DESC
         LIMIT $${values.length - 1} OFFSET $${values.length}`,
        values,
      ),
    ]);
    return {
      items: result.rows.map((row) => this.map(row)),
      total: Number(countResult.rows[0]?.count ?? 0),
    };
  }

  async create(
    params: CreateEdgeInvitationParams,
    transaction?: unknown,
  ): Promise<EdgeInvitation> {
    const id = randomUUID();
    const result = await this.executor(transaction).query<Row>(
      `INSERT INTO edge_invitations (
         id, email, invited_by, token_hash, status, expires_at, vertical_ids, role_codes,
         workflow_state, delivery_status
       ) VALUES ($1,$2,$3,$4,'PENDING',$5,$6::jsonb,$7::jsonb,$8,$9)
       RETURNING *`,
      [
        id,
        params.email.toLowerCase(),
        params.invitedBy,
        params.tokenHash,
        params.expiresAt,
        JSON.stringify(params.verticalIds),
        JSON.stringify(params.roleCodes),
        params.workflowState ?? null,
        params.deliveryStatus ?? null,
      ],
    );
    return this.map(result.rows[0]);
  }

  async rotateForResend(
    id: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<EdgeInvitation | null> {
    const result = await this.pool.query<Row>(
      `UPDATE edge_invitations
       SET token_hash = $2,
           expires_at = $3,
           delivery_status = 'SENDING',
           workflow_state = 'RESEND_PENDING',
           updated_at = NOW()
       WHERE id = $1
         AND status = 'PENDING'
         AND (
           delivery_status IS DISTINCT FROM 'SENDING'
           OR updated_at < NOW() - INTERVAL '5 minutes'
         )
       RETURNING *`,
      [id, tokenHash, expiresAt],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async markDelivery(
    id: string,
    tokenHash: string,
    deliveryStatus: string,
    workflowState: string,
    transaction?: unknown,
  ): Promise<EdgeInvitation | null> {
    const result = await this.executor(transaction).query<Row>(
      `UPDATE edge_invitations
       SET delivery_status = $3, workflow_state = $4, updated_at = NOW()
       WHERE id = $1 AND token_hash = $2 AND status = 'PENDING'
       RETURNING *`,
      [id, tokenHash, deliveryStatus, workflowState],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async revokePending(
    id: string,
    transaction?: unknown,
  ): Promise<EdgeInvitation | null> {
    const result = await this.executor(transaction).query<Row>(
      `UPDATE edge_invitations
       SET status = 'REVOKED',
           workflow_state = 'REVOKED',
           updated_at = NOW()
       WHERE id = $1 AND status = 'PENDING'
       RETURNING *`,
      [id],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async updateStatus(
    id: string,
    status: EdgeInvitationStatus,
    extras?: {
      acceptedAt?: Date | null;
      deliveryStatus?: string | null;
      workflowState?: string | null;
    },
    transaction?: unknown,
  ): Promise<EdgeInvitation> {
    const current = await this.findById(id, transaction);
    if (!current) throw new Error(`Invitation not found: ${id}`);
    const result = await this.executor(transaction).query<Row>(
      `UPDATE edge_invitations SET
         status = $2,
         accepted_at = $3,
         delivery_status = $4,
         workflow_state = $5,
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        status,
        extras?.acceptedAt !== undefined
          ? extras.acceptedAt
          : current.acceptedAt,
        extras?.deliveryStatus !== undefined
          ? extras.deliveryStatus
          : current.deliveryStatus,
        extras?.workflowState !== undefined
          ? extras.workflowState
          : current.workflowState,
      ],
    );
    return this.map(result.rows[0]);
  }

  private map(row: Row): EdgeInvitation {
    return {
      id: row.id,
      email: row.email,
      invitedBy: row.invited_by,
      tokenHash: row.token_hash,
      status: row.status,
      effectiveStatus: row.effective_status,
      expiresAt: row.expires_at,
      acceptedAt: row.accepted_at,
      verticalIds: this.asStringArray(row.vertical_ids),
      roleCodes: this.asStringArray(row.role_codes),
      workflowState: row.workflow_state,
      deliveryStatus: row.delivery_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private asStringArray(value: unknown): readonly string[] {
    if (Array.isArray(value))
      return value.filter((v): v is string => typeof v === 'string');
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value) as unknown;
        return Array.isArray(parsed)
          ? parsed.filter((v): v is string => typeof v === 'string')
          : [];
      } catch {
        return [];
      }
    }
    return [];
  }
}
