import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type {
  AdministratorGroupRepositoryPort,
  EdgeAdministratorGroup,
} from '../../domain/ports/administrator-group-repository.port.js';

@Injectable()
export class PgAdministratorGroupRepository implements AdministratorGroupRepositoryPort {
  constructor(private readonly database: ControlPlaneDatabaseService) {}
  private get pool(): Pool {
    return this.database.getPool();
  }

  private async withTransaction<T>(
    transaction: unknown,
    operation: (client: PoolClient) => Promise<T>,
  ): Promise<T> {
    if (transaction) return operation(transaction as PoolClient);
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await operation(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          'Administrator group transaction failed and rollback could not be completed',
        );
      }
      throw error;
    } finally {
      client.release();
    }
  }

  private async findByIdWithExecutor(
    executor: Pool | PoolClient,
    id: string,
  ): Promise<EdgeAdministratorGroup | null> {
    const result = await executor.query<{
      id: string;
      code: string;
      name: string;
      description: string | null;
      is_active: boolean;
      role_ids: string[];
      member_ids: string[];
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT g.*,
        COALESCE(array_agg(DISTINCT gr.role_id) FILTER (WHERE gr.role_id IS NOT NULL), ARRAY[]::uuid[]) AS role_ids,
        COALESCE(array_agg(DISTINCT gm.administrator_id) FILTER (WHERE gm.administrator_id IS NOT NULL AND gm.revoked_at IS NULL AND (gm.expires_at IS NULL OR gm.expires_at > NOW())), ARRAY[]::uuid[]) AS member_ids
       FROM edge_administrator_groups g
       LEFT JOIN edge_administrator_group_roles gr ON gr.group_id = g.id
       LEFT JOIN edge_administrator_group_members gm ON gm.group_id = g.id
       WHERE g.id=$1
       GROUP BY g.id`,
      [id],
    );
    return result.rows[0] ? this.map(result.rows[0]) : null;
  }

  async list(): Promise<readonly EdgeAdministratorGroup[]> {
    const result = await this.pool.query<{
      id: string;
      code: string;
      name: string;
      description: string | null;
      is_active: boolean;
      role_ids: string[];
      member_ids: string[];
      created_at: Date;
      updated_at: Date;
    }>(`
      SELECT g.*,
        COALESCE(array_agg(DISTINCT gr.role_id) FILTER (WHERE gr.role_id IS NOT NULL), ARRAY[]::uuid[]) AS role_ids,
        COALESCE(array_agg(DISTINCT gm.administrator_id) FILTER (WHERE gm.administrator_id IS NOT NULL AND gm.revoked_at IS NULL AND (gm.expires_at IS NULL OR gm.expires_at > NOW())), ARRAY[]::uuid[]) AS member_ids
      FROM edge_administrator_groups g
      LEFT JOIN edge_administrator_group_roles gr ON gr.group_id = g.id
      LEFT JOIN edge_administrator_group_members gm ON gm.group_id = g.id
      GROUP BY g.id
      ORDER BY g.code
    `);
    return result.rows.map((r) => this.map(r));
  }

  async findById(id: string): Promise<EdgeAdministratorGroup | null> {
    return this.findByIdWithExecutor(this.pool, id);
  }

  async create(params: {
    code: string;
    name: string;
    description?: string | null;
    roleIds: readonly string[];
    createdBy?: string | null;
  }, transaction?: unknown): Promise<EdgeAdministratorGroup> {
    const id = randomUUID();
    return this.withTransaction(transaction, async (client) => {
      const roleIds = [...new Set(params.roleIds)];
      const validRoles = await this.validateGlobalActiveRoles(client, roleIds);
      if (validRoles.length !== roleIds.length)
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Groups can contain only active global roles',
        );
      await client.query(
        `INSERT INTO edge_administrator_groups (id, code, name, description, created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,$5)`,
        [
          id,
          params.code,
          params.name,
          params.description ?? null,
          params.createdBy ?? null,
        ],
      );
      if (roleIds.length) {
        await client.query(
          `INSERT INTO edge_administrator_group_roles (group_id, role_id)
           SELECT $1, r.id FROM edge_roles r
           WHERE r.id = ANY($2::uuid[]) AND r.scope='GLOBAL' AND r.is_active=true`,
          [id, roleIds],
        );
      }
      const group = await this.findByIdWithExecutor(client, id);
      if (!group)
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Administrator group could not be loaded after creation',
        );
      return group;
    });
  }

  async update(
    groupId: string,
    params: {
      roleIds?: readonly string[];
      isActive?: boolean;
      updatedBy?: string | null;
    },
    transaction?: unknown,
  ): Promise<EdgeAdministratorGroup> {
    if (params.roleIds === undefined && params.isActive === undefined)
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'At least one group field must be updated',
      );
    return this.withTransaction(transaction, async (client) => {
      const current = await this.findByIdWithExecutor(client, groupId);
      if (!current)
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Administrator group not found',
        );
      if (params.roleIds !== undefined) {
        const roleIds = [...new Set(params.roleIds)];
        const validRoles = await this.validateGlobalActiveRoles(
          client,
          roleIds,
        );
        if (validRoles.length !== roleIds.length)
          throw new DomainError(
            ErrorCode.VALIDATION_ERROR,
            'Groups can contain only active global roles',
          );
        await client.query(
          `DELETE FROM edge_administrator_group_roles WHERE group_id=$1`,
          [groupId],
        );
        if (roleIds.length) {
          await client.query(
            `INSERT INTO edge_administrator_group_roles (group_id,role_id)
             SELECT $1,r.id FROM edge_roles r
             WHERE r.id=ANY($2::uuid[]) AND r.scope='GLOBAL' AND r.is_active=true`,
            [groupId, roleIds],
          );
        }
      }
      await client.query(
        `UPDATE edge_administrator_groups
         SET is_active=COALESCE($2,is_active),updated_by=$3,updated_at=NOW()
         WHERE id=$1`,
        [groupId, params.isActive ?? null, params.updatedBy ?? null],
      );
      const group = await this.findByIdWithExecutor(client, groupId);
      if (!group)
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Administrator group not found',
        );
      return group;
    });
  }

  async addMember(
    groupId: string,
    administratorId: string,
    expiresAt?: Date | null,
    addedBy?: string | null,
    transaction?: unknown,
  ): Promise<void> {
    if (
      expiresAt &&
      (Number.isNaN(expiresAt.getTime()) || expiresAt <= new Date())
    )
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Group membership expiry must be in the future',
      );
    await this.withTransaction(transaction, async (client) => {
      const result = await client.query(
        `INSERT INTO edge_administrator_group_members (id, group_id, administrator_id, expires_at, added_by)
       SELECT $1,g.id,ad.id,$4,$5
       FROM edge_administrator_groups g
       JOIN edge_administrators ad ON ad.id=$3 AND ad.status='ACTIVE'
       WHERE g.id=$2 AND g.is_active=true
       ON CONFLICT (group_id, administrator_id) DO UPDATE
       SET expires_at = EXCLUDED.expires_at, added_by=EXCLUDED.added_by,
           revoked_at = NULL, updated_at = NOW()
       RETURNING id`,
        [randomUUID(), groupId, administratorId, expiresAt ?? null, addedBy ?? null],
      );
      if (!result.rowCount)
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Active group and administrator are required',
        );
    });
  }

  async revokeMember(
    groupId: string,
    administratorId: string,
    transaction?: unknown,
  ): Promise<void> {
    await this.withTransaction(transaction, async (client) => {
      const result = await client.query(
      `UPDATE edge_administrator_group_members
       SET revoked_at = NOW(), updated_at = NOW()
       WHERE group_id = $1 AND administrator_id = $2 AND revoked_at IS NULL
       RETURNING id`,
      [groupId, administratorId],
      );
      if (!result.rowCount)
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Active group membership not found',
        );
    });
  }

  private async validateGlobalActiveRoles(
    client: PoolClient,
    roleIds: readonly string[],
  ): Promise<readonly string[]> {
    if (!roleIds.length) return [];
    if (
      roleIds.some(
        (id) =>
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            id,
          ),
      )
    )
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Group role IDs must be UUIDs',
      );
    const result = await client.query<{ id: string }>(
      `SELECT id FROM edge_roles
       WHERE id=ANY($1::uuid[]) AND scope='GLOBAL' AND is_active=true`,
      [roleIds],
    );
    return result.rows.map((row) => row.id);
  }

  private map(row: {
    id: string;
    code: string;
    name: string;
    description: string | null;
    is_active: boolean;
    role_ids: string[];
    member_ids: string[];
    created_at: Date;
    updated_at: Date;
  }): EdgeAdministratorGroup {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      isActive: row.is_active,
      roleIds: row.role_ids ?? [],
      memberIds: row.member_ids ?? [],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
