import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type {
  AdministratorRepositoryPort,
  CreateAdministratorParams,
  UpdateAdministratorProfileParams,
} from '../../domain/ports/administrator-repository.port.js';
import {
  PlatformAdministratorStatus,
  PlatformAdministratorIdentityType,
  type PlatformAdministrator,
} from '../../domain/administrator/platform-administrator.entity.js';
import { EdgeRoleScope } from '../../domain/role/edge-role.entity.js';

interface Row {
  id: string;
  external_identity_id: string;
  email: string;
  display_name: string;
  preferred_language: string;
  timezone: string;
  profile_picture_ref: string | null;
  identity_type: PlatformAdministratorIdentityType;
  department: string | null;
  job_title: string | null;
  phone: string | null;
  manager_administrator_id: string | null;
  account_expires_at: Date | null;
  administrative_notes: string | null;
  status: PlatformAdministratorStatus;
  email_verified: boolean;
  mfa_enrolled: boolean;
  last_successful_access_at: Date | null;
  last_activity_at?: Date | null;
  suspended_at: Date | null;
  deactivated_at: Date | null;
  suspension_reason: string | null;
  created_at: Date;
  updated_at: Date;
  created_by: string | null;
  updated_by: string | null;
}

@Injectable()
export class PgAdministratorRepository implements AdministratorRepositoryPort {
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
  ): Promise<PlatformAdministrator | null> {
    const result = await this.executor(transaction).query<Row>(
      `SELECT * FROM edge_administrators WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async findByEmail(
    email: string,
    transaction?: unknown,
  ): Promise<PlatformAdministrator | null> {
    const result = await this.executor(transaction).query<Row>(
      `SELECT * FROM edge_administrators WHERE lower(email) = lower($1)`,
      [email],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async findByExternalIdentityId(
    externalIdentityId: string,
  ): Promise<PlatformAdministrator | null> {
    const result = await this.pool.query<Row>(
      `SELECT * FROM edge_administrators WHERE external_identity_id = $1`,
      [externalIdentityId],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async list(
    params: {
      page: number;
      limit: number;
      status?: PlatformAdministratorStatus;
      search?: string;
      scope?: EdgeRoleScope;
      verticalId?: string;
      roleCode?: string;
      createdFrom?: string;
      createdTo?: string;
      lastAccessFrom?: string;
      lastAccessTo?: string;
      activityFrom?: string;
      activityTo?: string;
      sortBy?:
        | 'createdAt'
        | 'displayName'
        | 'email'
        | 'status'
        | 'lastSuccessfulAccessAt'
        | 'lastActivityAt';
      sortDirection?: 'ASC' | 'DESC';
    },
    transaction?: unknown,
  ): Promise<{ items: readonly PlatformAdministrator[]; total: number }> {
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
        `(email ILIKE $${values.length}
          OR display_name ILIKE $${values.length}
          OR external_identity_id ILIKE $${values.length}
          OR id::text ILIKE $${values.length}
          OR status::text ILIKE $${values.length})`,
      );
    }
    if (params.scope === EdgeRoleScope.GLOBAL) {
      clauses.push(`EXISTS (
        SELECT 1
        FROM edge_role_assignments ra
        INNER JOIN edge_roles r ON r.id = ra.role_id
        WHERE ra.administrator_id = edge_administrators.id
          AND r.scope = '${EdgeRoleScope.GLOBAL}'
          AND r.is_active = true
          AND ra.membership_id IS NULL
          AND ra.scope_vertical_id IS NULL
          AND ra.revoked_at IS NULL
          AND (ra.expires_at IS NULL OR ra.expires_at > NOW())
      )`);
    } else if (params.scope === EdgeRoleScope.VERTICAL) {
      clauses.push(`EXISTS (
        SELECT 1
        FROM edge_memberships m
        WHERE m.administrator_id = edge_administrators.id
          AND m.status <> 'REVOKED'
      )`);
    }
    if (params.verticalId) {
      values.push(params.verticalId);
      clauses.push(`EXISTS (
        SELECT 1
        FROM edge_memberships m
        WHERE m.administrator_id = edge_administrators.id
          AND m.vertical_id = $${values.length}
          AND m.status <> 'REVOKED'
      )`);
    }
    if (params.roleCode?.trim()) {
      values.push(params.roleCode.trim());
      clauses.push(`EXISTS (
        SELECT 1
        FROM edge_role_assignments ra
        INNER JOIN edge_roles r ON r.id = ra.role_id
        WHERE ra.administrator_id = edge_administrators.id
          AND r.code = $${values.length}
          AND r.is_active = true
          AND ra.revoked_at IS NULL
          AND (ra.expires_at IS NULL OR ra.expires_at > NOW())
          AND (
            ra.membership_id IS NULL
            OR EXISTS (
              SELECT 1
              FROM edge_memberships active_membership
              WHERE active_membership.id = ra.membership_id
                AND active_membership.status = 'ACTIVE'
            )
          )
      )`);
    }
    if (params.createdFrom) {
      values.push(params.createdFrom);
      clauses.push(`created_at >= $${values.length}::date`);
    }
    if (params.createdTo) {
      values.push(params.createdTo);
      clauses.push(`created_at < ($${values.length}::date + INTERVAL '1 day')`);
    }
    if (params.lastAccessFrom) {
      values.push(params.lastAccessFrom);
      clauses.push(`last_successful_access_at >= $${values.length}::date`);
    }
    if (params.lastAccessTo) {
      values.push(params.lastAccessTo);
      clauses.push(
        `last_successful_access_at < ($${values.length}::date + INTERVAL '1 day')`,
      );
    }
    if (params.activityFrom) {
      values.push(params.activityFrom);
      clauses.push(`(
        SELECT MAX(activity.created_at)
        FROM edge_audit_events activity
        WHERE activity.actor_id = edge_administrators.id
          OR (activity.subject_type = 'administrator' AND activity.subject_id = edge_administrators.id)
      ) >= $${values.length}::date`);
    }
    if (params.activityTo) {
      values.push(params.activityTo);
      clauses.push(`(
        SELECT MAX(activity.created_at)
        FROM edge_audit_events activity
        WHERE activity.actor_id = edge_administrators.id
          OR (activity.subject_type = 'administrator' AND activity.subject_id = edge_administrators.id)
      ) < ($${values.length}::date + INTERVAL '1 day')`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const executor = this.executor(transaction);
    const count = await executor.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM edge_administrators ${where}`,
      values,
    );
    values.push(params.limit, offset);
    const sortColumns = {
      createdAt: 'created_at',
      displayName: 'display_name',
      email: 'email',
      status: 'status',
      lastSuccessfulAccessAt: 'last_successful_access_at',
      lastActivityAt: 'last_activity_at',
    } as const;
    const sortColumn = sortColumns[params.sortBy ?? 'createdAt'];
    const sortDirection = params.sortDirection ?? 'DESC';
    const result = await executor.query<Row>(
      `SELECT edge_administrators.*,
         (SELECT MAX(activity.created_at)
          FROM edge_audit_events activity
          WHERE activity.actor_id = edge_administrators.id
             OR (activity.subject_type = 'administrator'
               AND activity.subject_id = edge_administrators.id)
         ) AS last_activity_at
       FROM edge_administrators ${where}
       ORDER BY ${sortColumn} ${sortDirection} NULLS LAST, created_at DESC, id ASC
       LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );
    return {
      items: result.rows.map((r) => this.map(r)),
      total: Number(count.rows[0]?.count ?? 0),
    };
  }

  async recordSuccessfulAccess(id: string, accessedAt: Date): Promise<void> {
    const throttleBefore = new Date(accessedAt.getTime() - 5 * 60 * 1000);
    await this.pool.query(
      `UPDATE edge_administrators
       SET last_successful_access_at = $2
       WHERE id = $1
         AND status = 'ACTIVE'
         AND (
           last_successful_access_at IS NULL
           OR last_successful_access_at < $3
         )`,
      [id, accessedAt, throttleBefore],
    );
  }

  async listActivePrivilegedPermissions(
    id: string,
  ): Promise<readonly string[]> {
    const result = await this.pool.query<{ permission_code: string }>(
      `SELECT DISTINCT permission_code
       FROM edge_privileged_access_requests
       WHERE requester_id = $1
         AND status = 'ACTIVE'
         AND starts_at <= NOW()
         AND (expires_at IS NULL OR expires_at > NOW())`,
      [id],
    );
    return result.rows.map((row) => row.permission_code);
  }

  async create(
    params: CreateAdministratorParams,
    transaction?: unknown,
  ): Promise<PlatformAdministrator> {
    const id = randomUUID();
    const result = await this.executor(transaction).query<Row>(
      `INSERT INTO edge_administrators (
         id, external_identity_id, email, display_name, preferred_language, timezone,
           profile_picture_ref, status, email_verified, mfa_enrolled, identity_type,
           department, job_title, phone, manager_administrator_id, account_expires_at,
           administrative_notes, created_by, updated_by
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$18)
       RETURNING *`,
      [
        id,
        params.externalIdentityId,
        params.email.toLowerCase(),
        params.displayName,
        params.preferredLanguage ?? 'en',
        params.timezone ?? 'UTC',
        null,
        params.status,
        params.emailVerified ?? false,
        params.mfaEnrolled ?? false,
        params.identityType ?? PlatformAdministratorIdentityType.HUMAN,
        params.department ?? null,
        params.jobTitle ?? null,
        params.phone ?? null,
        params.managerAdministratorId ?? null,
        params.accountExpiresAt ?? null,
        params.administrativeNotes ?? null,
        params.createdBy ?? null,
      ],
    );
    return this.map(result.rows[0]);
  }

  async updateProfile(
    id: string,
    params: UpdateAdministratorProfileParams,
    transaction?: unknown,
  ): Promise<PlatformAdministrator> {
    const current = await this.findById(id, transaction);
    if (!current) throw new Error(`Administrator not found: ${id}`);
    const result = await this.executor(transaction).query<Row>(
      `UPDATE edge_administrators SET
         display_name = $2,
         preferred_language = $3,
         timezone = $4,
         profile_picture_ref = $5,
         updated_by = $6,
         identity_type = $7,
         department = $8,
         job_title = $9,
         phone = $10,
         manager_administrator_id = $11,
         account_expires_at = $12,
         administrative_notes = $13,
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        params.displayName ?? current.displayName,
        params.preferredLanguage ?? current.preferredLanguage,
        params.timezone ?? current.timezone,
        params.profilePictureRef === undefined
          ? current.profilePictureRef
          : params.profilePictureRef,
        params.updatedBy ?? current.updatedBy,
        params.identityType ?? current.identityType,
        params.department === undefined
          ? current.department
          : params.department,
        params.jobTitle === undefined ? current.jobTitle : params.jobTitle,
        params.phone === undefined ? current.phone : params.phone,
        params.managerAdministratorId === undefined
          ? current.managerAdministratorId
          : params.managerAdministratorId,
        params.accountExpiresAt === undefined
          ? current.accountExpiresAt
          : params.accountExpiresAt,
        params.administrativeNotes === undefined
          ? current.administrativeNotes
          : params.administrativeNotes,
      ],
    );
    return this.map(result.rows[0]);
  }

  async updateStatus(
    id: string,
    status: PlatformAdministratorStatus,
    extras?: {
      suspensionReason?: string | null;
      suspendedAt?: Date | null;
      deactivatedAt?: Date | null;
      updatedBy?: string | null;
      lastSuccessfulAccessAt?: Date | null;
      emailVerified?: boolean;
      mfaEnrolled?: boolean;
      externalIdentityId?: string;
    },
    transaction?: unknown,
  ): Promise<PlatformAdministrator> {
    const current = await this.findById(id, transaction);
    if (!current) throw new Error(`Administrator not found: ${id}`);
    const result = await this.executor(transaction).query<Row>(
      `UPDATE edge_administrators SET
         status = $2,
         suspension_reason = $3,
         suspended_at = $4,
         deactivated_at = $5,
         updated_by = $6,
         last_successful_access_at = $7,
         email_verified = $8,
         mfa_enrolled = $9,
         external_identity_id = $10,
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        status,
        extras?.suspensionReason !== undefined
          ? extras.suspensionReason
          : current.suspensionReason,
        extras?.suspendedAt !== undefined
          ? extras.suspendedAt
          : current.suspendedAt,
        extras?.deactivatedAt !== undefined
          ? extras.deactivatedAt
          : current.deactivatedAt,
        extras?.updatedBy !== undefined ? extras.updatedBy : current.updatedBy,
        extras?.lastSuccessfulAccessAt !== undefined
          ? extras.lastSuccessfulAccessAt
          : current.lastSuccessfulAccessAt,
        extras?.emailVerified !== undefined
          ? extras.emailVerified
          : current.emailVerified,
        extras?.mfaEnrolled !== undefined
          ? extras.mfaEnrolled
          : current.mfaEnrolled,
        extras?.externalIdentityId !== undefined
          ? extras.externalIdentityId
          : current.externalIdentityId,
      ],
    );
    return this.map(result.rows[0]);
  }

  private map(row: Row): PlatformAdministrator {
    return {
      id: row.id,
      externalIdentityId: row.external_identity_id,
      email: row.email,
      displayName: row.display_name,
      preferredLanguage: row.preferred_language,
      timezone: row.timezone,
      profilePictureRef: row.profile_picture_ref,
      identityType:
        row.identity_type ?? PlatformAdministratorIdentityType.HUMAN,
      department: row.department ?? null,
      jobTitle: row.job_title ?? null,
      phone: row.phone ?? null,
      managerAdministratorId: row.manager_administrator_id ?? null,
      accountExpiresAt: row.account_expires_at ?? null,
      administrativeNotes: row.administrative_notes ?? null,
      status: row.status,
      emailVerified: row.email_verified,
      mfaEnrolled: row.mfa_enrolled,
      lastSuccessfulAccessAt: row.last_successful_access_at,
      lastActivityAt: row.last_activity_at ?? null,
      suspendedAt: row.suspended_at,
      deactivatedAt: row.deactivated_at,
      suspensionReason: row.suspension_reason,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      createdBy: row.created_by,
      updatedBy: row.updated_by,
    };
  }
}
