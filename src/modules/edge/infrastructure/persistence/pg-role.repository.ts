import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import { RevalidatedQuery } from '../../../../shared/database/revalidated-query.js';
import type {
  CreateEdgeRoleParams,
  CreateRoleAssignmentParams,
  RoleRepositoryPort,
  UpdateEdgeRoleParams,
} from '../../domain/ports/role-repository.port.js';
import {
  EdgePermissionScope,
  EdgeRoleScope,
  type EdgePermission,
  type EdgeRole,
  type EdgeRoleAssignment,
} from '../../domain/role/edge-role.entity.js';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';

interface RoleRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  scope: EdgeRoleScope;
  is_system: boolean;
  is_active: boolean;
  version: number;
  permission_codes?: readonly string[];
  created_at: Date;
  updated_at: Date;
}

interface PermissionRow {
  id: string;
  code: string;
  description: string | null;
  scope: EdgePermissionScope;
  created_at: Date;
}

interface AssignmentRow {
  id: string;
  membership_id: string | null;
  administrator_id: string;
  role_id: string;
  scope_vertical_id: string | null;
  expires_at: Date | null;
  revoked_at: Date | null;
  assigned_by: string | null;
  created_at: Date;
}

@Injectable()
export class PgRoleRepository implements RoleRepositoryPort {
  constructor(
    private readonly controlPlaneDatabase: ControlPlaneDatabaseService,
  ) {}

  private readonly revalidated = new RevalidatedQuery();

  private get pool(): Pool {
    return this.controlPlaneDatabase.getPool();
  }

  async listRoles(scope?: EdgeRoleScope): Promise<readonly EdgeRole[]> {
    const result = await this.pool.query<RoleRow>(
      `${this.roleSelectSql()}
       ${scope ? 'WHERE r.scope = $1' : ''}
       GROUP BY r.id
       ORDER BY r.code`,
      scope ? [scope] : [],
    );
    return result.rows.map((r) => this.mapRole(r));
  }

  async findRoleById(id: string): Promise<EdgeRole | null> {
    const result = await this.pool.query<RoleRow>(
      `${this.roleSelectSql()} WHERE r.id = $1 GROUP BY r.id`,
      [id],
    );
    return result.rows[0] ? this.mapRole(result.rows[0]) : null;
  }

  async findRoleByCode(code: string): Promise<EdgeRole | null> {
    const result = await this.pool.query<RoleRow>(
      `${this.roleSelectSql()} WHERE r.code = $1 GROUP BY r.id`,
      [code],
    );
    return result.rows[0] ? this.mapRole(result.rows[0]) : null;
  }

  async listPermissions(): Promise<readonly EdgePermission[]> {
    const result = await this.pool.query<PermissionRow>(
      `SELECT * FROM edge_permissions ORDER BY code`,
    );
    return result.rows.map((r) => ({
      id: r.id,
      code: r.code,
      description: r.description,
      scope: r.scope,
      createdAt: r.created_at,
    }));
  }

  async findGlobalPermissionCodesBySubject(
    externalIdentityId: string,
  ): Promise<readonly string[]> {
    const [held] = await this.revalidated.rows<{ codes: string[] }>(
      this.pool,
      `WITH me AS (
         SELECT id, status FROM edge_administrators WHERE external_identity_id = $1
       ), role_ids AS (
         SELECT a.role_id
         FROM edge_role_assignments a
         JOIN me ON me.id = a.administrator_id
         JOIN edge_roles r ON r.id = a.role_id AND r.is_active = true
         WHERE a.revoked_at IS NULL
           AND (a.expires_at IS NULL OR a.expires_at > NOW())
           AND a.scope_vertical_id IS NULL AND a.membership_id IS NULL
         UNION
         SELECT gr.role_id
         FROM edge_administrator_group_members gm
         JOIN me ON me.id = gm.administrator_id AND me.status = 'ACTIVE'
         JOIN edge_administrator_groups g ON g.id = gm.group_id AND g.is_active = true
         JOIN edge_administrator_group_roles gr ON gr.group_id = g.id
         JOIN edge_roles r ON r.id = gr.role_id AND r.is_active = true AND r.scope = 'GLOBAL'
         WHERE gm.revoked_at IS NULL
           AND (gm.expires_at IS NULL OR gm.expires_at > NOW())
       ), codes AS (
         SELECT p.code
         FROM edge_role_permissions rp
         JOIN edge_permissions p ON p.id = rp.permission_id
         WHERE rp.role_id IN (SELECT role_id FROM role_ids)
         UNION
         SELECT pa.permission_code
         FROM edge_privileged_access_requests pa
         JOIN me ON me.id = pa.requester_id
         WHERE pa.status = 'ACTIVE'
           AND pa.starts_at <= NOW()
           AND (pa.expires_at IS NULL OR pa.expires_at > NOW())
       )
       SELECT COALESCE(array_agg(code::text ORDER BY code), ARRAY[]::text[]) AS codes FROM codes`,
      [externalIdentityId],
    );
    return held.codes;
  }

  async findWorkspacePermissionCodes(
    administratorId: string,
    verticalId: string,
  ): Promise<readonly string[]> {
    const [held] = await this.revalidated.rows<{ codes: string[] }>(
      this.pool,
      `WITH role_ids AS (
         SELECT a.role_id
         FROM edge_role_assignments a
         JOIN edge_roles r ON r.id = a.role_id AND r.is_active = true
         WHERE a.administrator_id = $1
           AND a.revoked_at IS NULL
           AND (a.expires_at IS NULL OR a.expires_at > NOW())
           AND (a.scope_vertical_id IS NULL OR a.scope_vertical_id = $2)
         UNION
         SELECT gr.role_id
         FROM edge_administrator_group_members gm
         JOIN edge_administrators ad ON ad.id = gm.administrator_id AND ad.status = 'ACTIVE'
         JOIN edge_administrator_groups g ON g.id = gm.group_id AND g.is_active = true
         JOIN edge_administrator_group_roles gr ON gr.group_id = g.id
         JOIN edge_roles r ON r.id = gr.role_id AND r.is_active = true AND r.scope = 'GLOBAL'
         WHERE gm.administrator_id = $1
           AND gm.revoked_at IS NULL
           AND (gm.expires_at IS NULL OR gm.expires_at > NOW())
       )
       SELECT COALESCE(array_agg(DISTINCT p.code::text ORDER BY p.code::text), ARRAY[]::text[]) AS codes
       FROM edge_role_permissions rp
       JOIN edge_permissions p ON p.id = rp.permission_id
       WHERE rp.role_id IN (SELECT role_id FROM role_ids)`,
      [administratorId, verticalId],
    );
    return held.codes;
  }

  async findPermissionCodesByRoleIds(
    roleIds: readonly string[],
  ): Promise<readonly string[]> {
    if (!roleIds.length) return [];
    const result = await this.pool.query<{ code: string }>(
      `SELECT DISTINCT p.code
       FROM edge_role_permissions rp
       INNER JOIN edge_permissions p ON p.id = rp.permission_id
       WHERE rp.role_id = ANY($1::uuid[])
       ORDER BY p.code`,
      [roleIds],
    );
    return result.rows.map((r) => r.code);
  }

  async createRole(params: CreateEdgeRoleParams): Promise<EdgeRole> {
    const id = randomUUID();
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await this.assertPermissionCodes(
        client,
        params.permissionCodes,
        params.scope,
      );
      const roleResult = await client.query<RoleRow>(
        `INSERT INTO edge_roles (id, code, name, description, scope, is_system, is_active, version)
         VALUES ($1,$2,$3,$4,$5,false,true,1)
         RETURNING *`,
        [
          id,
          params.code,
          params.name,
          params.description ?? null,
          params.scope,
        ],
      );
      if (params.permissionCodes.length) {
        await client.query(
          `INSERT INTO edge_role_permissions (role_id, permission_id)
           SELECT $1, p.id FROM edge_permissions p WHERE p.code = ANY($2::text[])
           ON CONFLICT DO NOTHING`,
          [id, params.permissionCodes],
        );
      }
      await client.query('COMMIT');
      return this.mapRole({
        ...roleResult.rows[0],
        permission_codes: [...params.permissionCodes],
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateRole(
    id: string,
    params: UpdateEdgeRoleParams,
  ): Promise<EdgeRole> {
    const current = await this.findRoleById(id);
    if (!current)
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Role not found');
    if (current.isSystem) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'System roles cannot be updated',
      );
    }
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await this.assertPermissionCodes(
        client,
        params.permissionCodes ?? [],
        current.scope,
      );
      const result = await client.query<RoleRow>(
        `UPDATE edge_roles SET
           name = $2,
           description = $3,
           is_active = $4,
           version = version + 1,
           updated_at = NOW()
         WHERE id = $1 AND version = $5
         RETURNING *`,
        [
          id,
          params.name ?? current.name,
          params.description !== undefined
            ? params.description
            : current.description,
          params.isActive ?? current.isActive,
          params.expectedVersion,
        ],
      );
      if (!result.rows[0]) {
        throw new DomainError(
          ErrorCode.CONFLICT,
          'Role has changed; reload before saving',
        );
      }
      if (params.permissionCodes) {
        await client.query(
          `DELETE FROM edge_role_permissions WHERE role_id = $1`,
          [id],
        );
        if (params.permissionCodes.length) {
          await client.query(
            `INSERT INTO edge_role_permissions (role_id, permission_id)
             SELECT $1, p.id FROM edge_permissions p WHERE p.code = ANY($2::text[])
             ON CONFLICT DO NOTHING`,
            [id, params.permissionCodes],
          );
        }
      }
      await client.query('COMMIT');
      return this.mapRole({
        ...result.rows[0],
        permission_codes: params.permissionCodes ?? current.permissionCodes,
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteRole(id: string): Promise<void> {
    const result = await this.pool.query<{ id: string }>(
      `DELETE FROM edge_roles
       WHERE id = $1 AND is_system = false
       RETURNING id`,
      [id],
    );
    if (!result.rows[0]) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Custom role not found',
      );
    }
  }

  async createAssignment(
    params: CreateRoleAssignmentParams,
    transaction?: unknown,
  ): Promise<EdgeRoleAssignment> {
    const id = randomUUID();
    const executor: Pool | PoolClient = transaction
      ? (transaction as PoolClient)
      : this.pool;
    const result = await executor.query<AssignmentRow>(
      `INSERT INTO edge_role_assignments (
         id, membership_id, administrator_id, role_id, scope_vertical_id, expires_at, assigned_by
       ) VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        id,
        params.membershipId ?? null,
        params.administratorId,
        params.roleId,
        params.scopeVerticalId ?? null,
        params.expiresAt ?? null,
        params.assignedBy ?? null,
      ],
    );
    return this.mapAssignment(result.rows[0]);
  }

  async revokeAssignment(
    id: string,
    revokedAt = new Date(),
  ): Promise<EdgeRoleAssignment> {
    const result = await this.pool.query<AssignmentRow>(
      `UPDATE edge_role_assignments SET revoked_at = $2 WHERE id = $1 RETURNING *`,
      [id, revokedAt],
    );
    if (!result.rows[0]) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Role assignment not found',
      );
    }
    return this.mapAssignment(result.rows[0]);
  }

  async listAssignmentsForAdministrator(
    administratorId: string,
  ): Promise<readonly EdgeRoleAssignment[]> {
    const result = await this.pool.query<AssignmentRow>(
      `SELECT * FROM edge_role_assignments WHERE administrator_id = $1 ORDER BY created_at DESC`,
      [administratorId],
    );
    return result.rows.map((r) => this.mapAssignment(r));
  }

  async listActiveAssignmentsForAdministrator(
    administratorId: string,
    verticalId?: string | null,
  ): Promise<readonly EdgeRoleAssignment[]> {
    const values: unknown[] = [administratorId];
    let sql = `SELECT a.*
      FROM edge_role_assignments a
      INNER JOIN edge_roles r ON r.id = a.role_id
      WHERE a.administrator_id = $1
        AND a.revoked_at IS NULL
        AND (a.expires_at IS NULL OR a.expires_at > NOW())
        AND r.is_active = true`;
    if (verticalId) {
      values.push(verticalId);
      sql += ` AND (a.scope_vertical_id IS NULL OR a.scope_vertical_id = $${values.length})`;
    } else if (verticalId === null) {
      sql += ` AND a.scope_vertical_id IS NULL AND a.membership_id IS NULL`;
    }
    const result = await this.pool.query<AssignmentRow>(sql, values);
    return result.rows.map((r) => this.mapAssignment(r));
  }

  async listActiveGroupRoleIdsForAdministrator(
    administratorId: string,
  ): Promise<readonly string[]> {
    const result = await this.pool.query<{ role_id: string }>(
      `SELECT DISTINCT gr.role_id
       FROM edge_administrator_group_members gm
       JOIN edge_administrator_groups g
         ON g.id=gm.group_id AND g.is_active=true
       JOIN edge_administrator_group_roles gr ON gr.group_id=g.id
       JOIN edge_roles r
         ON r.id=gr.role_id AND r.is_active=true AND r.scope='GLOBAL'
       JOIN edge_administrators ad
         ON ad.id=gm.administrator_id AND ad.status='ACTIVE'
       WHERE gm.administrator_id=$1
         AND gm.revoked_at IS NULL
         AND (gm.expires_at IS NULL OR gm.expires_at>NOW())
       ORDER BY gr.role_id`,
      [administratorId],
    );
    return result.rows.map((row) => row.role_id);
  }

  private mapRole(row: RoleRow): EdgeRole {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      scope: row.scope,
      isSystem: row.is_system,
      isActive: row.is_active,
      version: row.version,
      permissionCodes: row.permission_codes ?? [],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapAssignment(row: AssignmentRow): EdgeRoleAssignment {
    return {
      id: row.id,
      membershipId: row.membership_id,
      administratorId: row.administrator_id,
      roleId: row.role_id,
      scopeVerticalId: row.scope_vertical_id,
      expiresAt: row.expires_at,
      revokedAt: row.revoked_at,
      assignedBy: row.assigned_by,
      createdAt: row.created_at,
    };
  }

  private roleSelectSql(): string {
    return `SELECT r.*,
              COALESCE(
                array_agg(p.code ORDER BY p.code) FILTER (WHERE p.code IS NOT NULL),
                ARRAY[]::text[]
              ) AS permission_codes
            FROM edge_roles r
            LEFT JOIN edge_role_permissions rp ON rp.role_id = r.id
            LEFT JOIN edge_permissions p ON p.id = rp.permission_id`;
  }

  private async assertPermissionCodes(
    client: import('pg').PoolClient,
    codes: readonly string[],
    roleScope: EdgeRoleScope,
  ): Promise<void> {
    if (!codes.length) return;
    const result = await client.query<Pick<PermissionRow, 'code' | 'scope'>>(
      `SELECT code, scope FROM edge_permissions WHERE code = ANY($1::text[])`,
      [codes],
    );
    if (result.rows.length !== new Set(codes).size) {
      const known = new Set(result.rows.map((row) => row.code));
      const unknown = codes.filter((code) => !known.has(code));
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'One or more permission codes are unknown',
        unknown.map((code) => ({ code })),
      );
    }
    const incompatible = result.rows
      .filter(
        (permission) =>
          permission.scope !== EdgePermissionScope.BOTH &&
          String(permission.scope) !== String(roleScope),
      )
      .map((permission) => permission.code);
    if (incompatible.length) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        `Permission scope is incompatible with ${roleScope.toLowerCase()} role`,
        incompatible.map((code) => ({ code, roleScope })),
      );
    }
  }
}
