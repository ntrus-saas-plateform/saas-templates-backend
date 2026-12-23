import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import type { IamAdvancedRepositoryPort } from '../../domain/ports/iam-advanced-repository.port.js';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function normalizeUuidList(
  value: unknown,
  field: string,
): string[] | undefined {
  if (value === undefined) return undefined;
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.some((id) => typeof id !== 'string' || !UUID_PATTERN.test(id))
  )
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `Access review scope ${field} must contain UUIDs`,
    );
  return [...new Set(value)];
}

function normalizeAccessReviewScope(
  scope: Record<string, unknown>,
): Record<string, unknown> {
  const allowedKeys = new Set([
    'administratorIds',
    'department',
    'groupIds',
    'roleIds',
  ]);
  for (const key of Object.keys(scope)) {
    if (!allowedKeys.has(key))
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        `Unsupported access review scope field: ${key}`,
      );
  }
  const administratorIds = normalizeUuidList(
    scope.administratorIds,
    'administratorIds',
  );
  const groupIds = normalizeUuidList(scope.groupIds, 'groupIds');
  const roleIds = normalizeUuidList(scope.roleIds, 'roleIds');
  const department = scope.department;
  if (
    department !== undefined &&
    (typeof department !== 'string' ||
      !department.trim() ||
      department.trim().length > 120)
  )
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Access review department scope is invalid',
    );
  return {
    ...(administratorIds ? { administratorIds } : {}),
    ...(scope.department !== undefined
      ? { department: (scope.department as string).trim() }
      : {}),
    ...(groupIds ? { groupIds } : {}),
    ...(roleIds ? { roleIds } : {}),
  };
}

@Injectable()
export class PgIamAdvancedRepository implements IamAdvancedRepositoryPort {
  constructor(private readonly database: ControlPlaneDatabaseService) {}
  private get pool(): Pool {
    return this.database.getPool();
  }
  private executor(transaction?: unknown): Pool | PoolClient {
    return transaction ? (transaction as PoolClient) : this.pool;
  }

  async delegationApprove(
    id: string,
    approverId: string,
    transaction?: unknown,
  ): Promise<Record<string, unknown>> {
    const result = await this.executor(transaction).query(
      `UPDATE edge_delegations SET status='APPROVED', approver_id=$2, approved_at=NOW(), updated_at=NOW()
       WHERE id=$1 AND status='ACTIVE' AND grantor_id <> $2 RETURNING *`,
      [id, approverId],
    );
    if (!result.rows[0])
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Delegation not found, already approved or revoked, or granted by you (a delegation needs a second administrator)',
      );
    return result.rows[0];
  }

  async privilegedRequestCreate(
    input: {
      requesterId: string;
      permissionCode: string;
      justification: string;
    },
    transaction?: unknown,
  ) {
    if (!input.justification.trim())
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Justification is required');
    const permissionCode = input.permissionCode.trim();
    if (
      !/^[a-z][a-z0-9:_-]{1,127}$/.test(permissionCode) ||
      /^(emergency-access|iam|authorization):/.test(permissionCode) ||
      permissionCode.startsWith('platform:administrators:')
    )
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Permission cannot be requested for temporary elevation');
    const executor = this.executor(transaction);
    const permission = await executor.query(
      `SELECT code FROM edge_permissions WHERE code=$1`,
      [permissionCode],
    );
    if (!permission.rows[0])
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Permission code is not registered');
    const result = await executor.query(
      `INSERT INTO edge_privileged_access_requests (id,requester_id,permission_code,justification,status)
       VALUES ($1,$2,$3,$4,'REQUESTED') RETURNING *`,
      [
        randomUUID(),
        input.requesterId,
        permissionCode,
        input.justification.trim(),
      ],
    );
    return result.rows[0];
  }
  async privilegedRequestList(status?: string) {
    const values: unknown[] = [];
    const where = status ? `WHERE status=$1` : '';
    if (status) values.push(status);
    const result = await this.pool.query(
      `SELECT * FROM edge_privileged_access_requests ${where} ORDER BY requested_at DESC`,
      values,
    );
    return result.rows;
  }
  async privilegedRequestApprove(
    id: string,
    approverId: string,
    ttlMinutes: number,
    transaction?: unknown,
  ) {
    if (!Number.isInteger(ttlMinutes) || ttlMinutes < 5 || ttlMinutes > 480)
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'TTL must be between 5 and 480 minutes');
    const result = await this.executor(transaction).query(
      `UPDATE edge_privileged_access_requests
       SET approver_id=$2,status='ACTIVE',starts_at=NOW(),expires_at=NOW()+($3::int * INTERVAL '1 minute'),updated_at=NOW()
       WHERE id=$1 AND status='REQUESTED' AND requester_id <> $2 RETURNING *`,
      [id, approverId, ttlMinutes],
    );
    if (!result.rows[0])
      throw new DomainError(ErrorCode.CONFLICT, 'Privileged access request not found or not pending');
    return result.rows[0];
  }
  async privilegedRequestDeny(
    id: string,
    approverId: string,
    reason: string,
    transaction?: unknown,
  ) {
    if (!reason.trim()) throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Decision reason is required');
    const result = await this.executor(transaction).query(
      `UPDATE edge_privileged_access_requests SET approver_id=$2,status='DENIED',decision_reason=$3,updated_at=NOW()
       WHERE id=$1 AND status='REQUESTED' AND requester_id <> $2 RETURNING *`,
      [id, approverId, reason.trim()],
    );
    if (!result.rows[0])
      throw new DomainError(ErrorCode.CONFLICT, 'Privileged access request not found or not pending');
    return result.rows[0];
  }
  async privilegedRequestRevoke(
    id: string,
    actorId: string,
    reason: string,
    transaction?: unknown,
  ) {
    const result = await this.executor(transaction).query(
      `UPDATE edge_privileged_access_requests
       SET status='REVOKED',decision_reason=$3,revoked_at=NOW(),approver_id=COALESCE(approver_id,$2),updated_at=NOW()
       WHERE id=$1 AND status IN ('APPROVED','ACTIVE') RETURNING *`,
      [id, actorId, reason.trim() || 'Revoked by administrator'],
    );
    if (!result.rows[0])
      throw new DomainError(ErrorCode.CONFLICT, 
        'Privileged access request not found or already inactive',
      );
    return result.rows[0];
  }

  async accessReviewCreate(input: {
    name: string;
    description?: string | null;
    scope: Record<string, unknown>;
    reviewerId?: string | null;
    dueAt?: string | null;
    createdBy?: string | null;
  }, transaction?: unknown) {
    if (!input.name.trim())
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Access review name is required',
      );
    const scope = normalizeAccessReviewScope(input.scope);
    if (input.dueAt) {
      const due = new Date(input.dueAt);
      if (Number.isNaN(due.getTime()) || due <= new Date())
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Access review due date must be in the future',
        );
    }
    const executor = this.executor(transaction);
    if (input.reviewerId) {
      if (input.reviewerId === input.createdBy)
        throw new DomainError(
          ErrorCode.FORBIDDEN,
          'The campaign creator cannot review their own campaign',
        );
      const reviewer = await executor.query(
        `SELECT id FROM edge_administrators WHERE id=$1 AND status='ACTIVE'`,
        [input.reviewerId],
      );
      if (!reviewer.rows[0])
        throw new DomainError(
          ErrorCode.RESOURCE_NOT_FOUND,
          'Active access review reviewer not found',
        );
    }
    const campaignId = randomUUID();
    const result = await executor.query(
      `INSERT INTO edge_access_review_campaigns (id,name,description,scope,reviewer_id,due_at,status,created_by,started_at)
       VALUES ($1,$2,$3,$4::jsonb,$5,$6,'ACTIVE',$7,NOW()) RETURNING *`,
      [
        campaignId,
        input.name.trim(),
        input.description ?? null,
        JSON.stringify(scope),
        input.reviewerId ?? null,
        input.dueAt ?? null,
        input.createdBy ?? null,
      ],
    );
    const items = await executor.query(
      `INSERT INTO edge_access_review_items (id,campaign_id,administrator_id,role_ids,assignment_ids)
       SELECT gen_random_uuid(),$1,a.administrator_id,
         jsonb_agg(DISTINCT a.role_id::text ORDER BY a.role_id::text),
         jsonb_agg(a.id::text ORDER BY a.id::text)
       FROM edge_role_assignments a
       JOIN edge_roles r ON r.id=a.role_id AND r.is_active=true
       JOIN edge_administrators ad ON ad.id=a.administrator_id AND ad.status='ACTIVE'
       WHERE a.revoked_at IS NULL
         AND (a.expires_at IS NULL OR a.expires_at>NOW())
         AND ($2::jsonb->'administratorIds' IS NULL
           OR ad.id::text IN (SELECT jsonb_array_elements_text($2::jsonb->'administratorIds')))
         AND ($2::jsonb->'roleIds' IS NULL
           OR a.role_id::text IN (SELECT jsonb_array_elements_text($2::jsonb->'roleIds')))
         AND ($2::jsonb->>'department' IS NULL OR ad.department=$2::jsonb->>'department')
         AND ($2::jsonb->'groupIds' IS NULL OR EXISTS (
           SELECT 1 FROM edge_administrator_group_members gm
           JOIN edge_administrator_groups g ON g.id=gm.group_id AND g.is_active=true
           WHERE gm.administrator_id=ad.id
             AND gm.group_id::text IN (SELECT jsonb_array_elements_text($2::jsonb->'groupIds'))
             AND gm.revoked_at IS NULL
             AND (gm.expires_at IS NULL OR gm.expires_at>NOW())
         ))
       GROUP BY a.administrator_id`,
      [campaignId, JSON.stringify(scope)],
    );
    if (!items.rowCount)
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Access review scope matches no active role assignments',
      );
    return { ...result.rows[0], item_count: items.rowCount };
  }
  async accessReviewList(status?: string) {
    const values: unknown[] = [];
    const where = status ? 'WHERE c.status=$1' : '';
    if (status) values.push(status);
    const result = await this.pool.query(
      `SELECT c.*, COUNT(i.id)::int AS item_count,
       COUNT(i.id) FILTER (WHERE i.decision='PENDING')::int AS pending_count
       FROM edge_access_review_campaigns c
       LEFT JOIN edge_access_review_items i ON i.campaign_id=c.id
       ${where} GROUP BY c.id ORDER BY c.created_at DESC`,
      values,
    );
    return result.rows;
  }
  async accessReviewItems(campaignId: string) {
    const result = await this.pool.query(
      `SELECT i.*, ad.email, ad.display_name,
         COALESCE((
           SELECT jsonb_agg(jsonb_build_object(
             'assignmentId', a.id,
             'roleId', r.id,
             'roleCode', r.code,
             'roleName', r.name,
             'verticalId', a.scope_vertical_id
           ) ORDER BY r.code, a.scope_vertical_id NULLS FIRST)
           FROM edge_role_assignments a
           JOIN edge_roles r ON r.id=a.role_id
           WHERE a.id::text IN (
             SELECT jsonb_array_elements_text(i.assignment_ids)
           )
         ), '[]'::jsonb) AS assignments
       FROM edge_access_review_items i
       JOIN edge_administrators ad ON ad.id=i.administrator_id
       WHERE i.campaign_id=$1
       ORDER BY ad.display_name, ad.email`,
      [campaignId],
    );
    return result.rows;
  }
  async accessReviewAddItem(
    campaignId: string,
    administratorId: string,
    roleIds: readonly string[],
    transaction?: unknown,
  ) {
    const executor = this.executor(transaction);
    const campaign = await executor.query(
      `SELECT id FROM edge_access_review_campaigns
       WHERE id=$1 AND status='ACTIVE'
       FOR UPDATE`,
      [campaignId],
    );
    if (!campaign.rows[0])
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Active access review campaign not found',
      );
    if (roleIds.some((id) => !UUID_PATTERN.test(id)))
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Access review role IDs must be UUIDs',
      );
    const assignments = await executor.query<{
      id: string;
      role_id: string;
    }>(
      `SELECT a.id,a.role_id
       FROM edge_role_assignments a
       JOIN edge_roles r ON r.id=a.role_id AND r.is_active=true
       JOIN edge_administrators ad ON ad.id=a.administrator_id AND ad.status='ACTIVE'
       WHERE a.administrator_id=$1
         AND a.revoked_at IS NULL
         AND (a.expires_at IS NULL OR a.expires_at>NOW())
         AND (cardinality($2::uuid[])=0 OR a.role_id=ANY($2::uuid[]))
       ORDER BY a.created_at`,
      [administratorId, [...roleIds]],
    );
    if (!assignments.rows.length)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Administrator has no active role assignments in scope',
      );
    const selectedRoleIds = [...new Set(assignments.rows.map((row) => row.role_id))];
    if (roleIds.length && selectedRoleIds.length !== new Set(roleIds).size)
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'One or more selected roles are not actively assigned',
      );
    const result = await executor.query(
      `INSERT INTO edge_access_review_items (id,campaign_id,administrator_id,role_ids,assignment_ids)
       VALUES ($1,$2,$3,$4::jsonb,$5::jsonb)
       ON CONFLICT (campaign_id,administrator_id) DO NOTHING
       RETURNING *`,
      [
        randomUUID(),
        campaignId,
        administratorId,
        JSON.stringify(selectedRoleIds),
        JSON.stringify(assignments.rows.map((row) => row.id)),
      ],
    );
    if (!result.rows[0])
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Administrator is already included in this campaign',
      );
    return result.rows[0];
  }
  async accessReviewDecide(
    itemId: string,
    reviewerId: string,
    decision: 'KEEP' | 'REDUCE' | 'REMOVE',
    justification?: string,
    retainedAssignmentIds: readonly string[] = [],
    transaction?: unknown,
  ) {
    if (!['KEEP', 'REDUCE', 'REMOVE'].includes(decision))
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Unsupported access review decision',
      );
    if (!justification?.trim() && decision !== 'KEEP')
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 
        'Justification is required for reduce or remove decisions',
      );
    const executor = this.executor(transaction);
    const item = await executor.query<{
      administrator_id: string;
      assignment_ids: string[];
      created_by: string | null;
    }>(
      `SELECT i.administrator_id,i.assignment_ids,c.created_by
       FROM edge_access_review_items i
       JOIN edge_access_review_campaigns c ON c.id=i.campaign_id
       WHERE i.id=$1 AND c.status='ACTIVE'
         AND (c.reviewer_id IS NULL OR c.reviewer_id=$2)
         AND i.decided_at IS NULL
       FOR UPDATE OF i,c`,
      [itemId, reviewerId],
    );
    if (!item.rows[0])
      throw new DomainError(ErrorCode.CONFLICT, 'Access review item not found or already decided');
    if (item.rows[0].created_by === reviewerId)
      throw new DomainError(ErrorCode.FORBIDDEN, 'Campaign creators cannot approve their own access review');
    const assignmentIds = item.rows[0].assignment_ids ?? [];
    if (retainedAssignmentIds.some((id) => !UUID_PATTERN.test(id)))
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Retained assignment IDs must be UUIDs',
      );
    const retained = [...new Set(retainedAssignmentIds)];
    let revokeIds: string[] = [];
    if (decision === 'REMOVE') {
      revokeIds = assignmentIds;
    } else if (decision === 'REDUCE') {
      if (
        retained.length === 0 ||
        retained.length >= assignmentIds.length ||
        retained.some((id) => !assignmentIds.includes(id))
      )
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'Reduce must retain a non-empty subset of the reviewed assignments',
        );
      revokeIds = assignmentIds.filter((id) => !retained.includes(id));
    } else if (retained.length) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Retained assignments are only valid for a reduce decision',
      );
    }
    if (revokeIds.length) {
      await executor.query(
        `UPDATE edge_role_assignments
         SET revoked_at=NOW()
         WHERE id=ANY($1::uuid[])
           AND administrator_id=$2
           AND revoked_at IS NULL`,
        [revokeIds, item.rows[0].administrator_id],
      );
    }
    const result = await executor.query(
      `UPDATE edge_access_review_items
       SET decision=$2,reviewer_id=$3,justification=$4,decided_at=NOW(),updated_at=NOW()
       WHERE id=$1 AND decided_at IS NULL
       RETURNING *`,
      [itemId, decision, reviewerId, justification?.trim() ?? null],
    );
    if (!result.rows[0])
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Access review item was decided concurrently',
      );
    return result.rows[0];
  }
  async accessReviewComplete(campaignId: string, transaction?: unknown) {
    const executor = this.executor(transaction);
    const campaign = await executor.query(
      `SELECT id FROM edge_access_review_campaigns
       WHERE id=$1 AND status='ACTIVE'
       FOR UPDATE`,
      [campaignId],
    );
    if (!campaign.rows[0])
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Active access review campaign not found',
      );
    const pending = await executor.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count
       FROM edge_access_review_items
       WHERE campaign_id=$1 AND decision='PENDING'`,
      [campaignId],
    );
    if (pending.rows[0].count > 0)
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Campaign cannot complete while items are pending',
      );
    const result = await executor.query(
      `UPDATE edge_access_review_campaigns
       SET status='COMPLETED',completed_at=NOW(),updated_at=NOW()
       WHERE id=$1 AND status='ACTIVE'
       RETURNING *`,
      [campaignId],
    );
    return result.rows[0];
  }
  async accessReviewDueSoonList(): Promise<
    readonly { id: string; reviewerId: string }[]
  > {
    const result = await this.pool.query<{
      id: string;
      reviewer_id: string;
    }>(
      `SELECT c.id,c.reviewer_id
       FROM edge_access_review_campaigns c
       WHERE c.status='ACTIVE' AND c.reviewer_id IS NOT NULL
         AND c.due_at>NOW() AND c.due_at<=NOW()+INTERVAL '24 hours'
         AND NOT EXISTS (
           SELECT 1 FROM edge_iam_notifications n
           WHERE n.event_type='edge.iam.access_review.reminder'
             AND n.subject_type='access-review' AND n.subject_id=c.id
             AND n.recipient_administrator_id=c.reviewer_id
         )
       ORDER BY c.due_at,c.id`,
    );
    return result.rows.map((row) => ({
      id: row.id,
      reviewerId: row.reviewer_id,
    }));
  }

  async serviceIdentityCreate(input: {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    ownerAdministratorId?: string | null;
    keycloakClientId: string;
    oauthScopes: readonly string[];
    permissionCodes: readonly string[];
    resourceScopes: readonly string[];
    expiresAt?: string | null;
    createdBy?: string | null;
  }, transaction?: unknown) {
    const result = await this.executor(transaction).query(
      `INSERT INTO edge_service_identities (id,code,name,description,owner_administrator_id,keycloak_client_id,status,oauth_scopes,permission_codes,resource_scopes,expires_at,created_by)
       VALUES ($1,$2,$3,$4,$5,$6,'ACTIVE',$7::jsonb,$8::jsonb,$9::jsonb,$10,$11) RETURNING *`,
      [
        input.id,
        input.code,
        input.name,
        input.description ?? null,
        input.ownerAdministratorId ?? null,
        input.keycloakClientId,
        JSON.stringify(input.oauthScopes),
        JSON.stringify(input.permissionCodes),
        JSON.stringify(input.resourceScopes),
        input.expiresAt ?? null,
        input.createdBy ?? null,
      ],
    );
    return result.rows[0];
  }
  async serviceIdentityList(status?: string) {
    const values: unknown[] = [];
    const where = status ? 'WHERE s.status=$1' : '';
    if (status) values.push(status);
    const result = await this.pool.query(
      `SELECT s.*, COALESCE(json_agg(c.*) FILTER (WHERE c.id IS NOT NULL),'[]'::json) AS credentials
       FROM edge_service_identities s LEFT JOIN edge_service_identity_credentials c ON c.service_identity_id=s.id
       ${where} GROUP BY s.id ORDER BY s.created_at DESC`,
      values,
    );
    return result.rows.map((row) => ({
      ...row,
      credentials: (row.credentials as unknown[]).map((item) => {
        const credential = { ...(item as Record<string, unknown>) };
        delete credential.secret_ref;
        return credential;
      }),
    }));
  }
  async serviceIdentityGetForManagement(id: string) {
    const result = await this.pool.query<{
      id: string;
      code: string;
      status: string;
      keycloak_client_id: string | null;
      expires_at: Date | null;
    }>(
      `SELECT id,code,status,keycloak_client_id,expires_at FROM edge_service_identities WHERE id=$1`,
      [id],
    );
    const row = result.rows[0];
    return row
      ? {
          id: row.id,
          code: row.code,
          status: row.status,
          keycloakClientId: row.keycloak_client_id,
          expiresAt: row.expires_at?.toISOString() ?? null,
        }
      : null;
  }
  async serviceIdentityCredentialReferences(
    id: string,
  ): Promise<readonly string[]> {
    const result = await this.pool.query<{ secret_ref: string }>(
      `SELECT secret_ref FROM edge_service_identity_credentials
       WHERE service_identity_id=$1`,
      [id],
    );
    return result.rows.map((row) => row.secret_ref);
  }
  async serviceIdentityHasActiveCredential(id: string): Promise<boolean> {
    const result = await this.pool.query(
      `SELECT 1 FROM edge_service_identity_credentials
       WHERE service_identity_id=$1 AND status='ACTIVE'
         AND (expires_at IS NULL OR expires_at>NOW())
       LIMIT 1`,
      [id],
    );
    return (result.rowCount ?? 0) > 0;
  }
  async serviceIdentityFindActiveByClientId(clientId: string) {
    const result = await this.pool.query<{
      id: string;
      permission_codes: string[] | string;
      resource_scopes: string[] | string;
    }>(
      `SELECT s.id,s.permission_codes,s.resource_scopes
       FROM edge_service_identities
       s WHERE s.code=$1 AND s.keycloak_client_id IS NOT NULL AND s.status='ACTIVE'
         AND (s.expires_at IS NULL OR s.expires_at>NOW())
         AND EXISTS (
           SELECT 1 FROM edge_service_identity_credentials c
           WHERE c.service_identity_id=s.id AND c.status='ACTIVE'
             AND (c.expires_at IS NULL OR c.expires_at>NOW())
         )`,
      [clientId],
    );
    const row = result.rows[0];
    if (!row) return null;
    const permissionCodes =
      typeof row.permission_codes === 'string'
        ? (JSON.parse(row.permission_codes) as string[])
        : row.permission_codes;
    const resourceScopes =
      typeof row.resource_scopes === 'string'
        ? (JSON.parse(row.resource_scopes) as string[])
        : row.resource_scopes;
    return { id: row.id, permissionCodes, resourceScopes };
  }
  async serviceIdentityRecordUse(id: string, usedAt: Date): Promise<void> {
    const result = await this.pool.query(
      `UPDATE edge_service_identities SET last_used_at=$2
       WHERE id=$1 AND status='ACTIVE' AND (expires_at IS NULL OR expires_at>$2)
       RETURNING id`,
      [id, usedAt],
    );
    if (!result.rowCount) throw new DomainError(ErrorCode.CONFLICT, 'Service identity is no longer active');
  }
  async serviceIdentitySetStatus(
    id: string,
    status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED',
    transaction?: unknown,
  ) {
    const executor = this.executor(transaction);
    const result = await executor.query(
      `UPDATE edge_service_identities SET status=$2,updated_at=NOW()
       WHERE id=$1 AND status <> 'REVOKED' RETURNING *`,
      [id, status],
    );
    if (!result.rows[0]) throw new DomainError(ErrorCode.CONFLICT, 'Service identity not found or revoked');
    if (status === 'REVOKED') {
      await executor.query(
        `UPDATE edge_service_identity_credentials
         SET status='REVOKED',revoked_at=NOW(),updated_at=NOW()
         WHERE service_identity_id=$1 AND status='ACTIVE'`,
        [id],
      );
    }
    return result.rows[0];
  }
  async serviceIdentityAddCredential(
    input: {
      credentialId?: string;
      serviceIdentityId: string;
      name: string;
      secretRef: string;
      expiresAt?: string | null;
    },
    transaction?: unknown,
  ) {
    if (!input.secretRef.trim())
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Secret manager reference is required');
    if (
      input.secretRef.includes('secret=') ||
      !/^(secret:|vault:)/.test(input.secretRef)
    )
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Only secret: or vault: references are accepted');
    const result = await this.executor(transaction).query(
      `INSERT INTO edge_service_identity_credentials (id,service_identity_id,name,secret_ref,status,expires_at)
       VALUES ($1,$2,$3,$4,'ACTIVE',$5) RETURNING id,name,status,expires_at,created_at`,
      [
        input.credentialId ?? randomUUID(),
        input.serviceIdentityId,
        input.name,
        input.secretRef,
        input.expiresAt ?? null,
      ],
    );
    return result.rows[0];
  }
  async serviceIdentityRotateCredential(
    input: {
      credentialId?: string;
      serviceIdentityId: string;
      name: string;
      secretRef: string;
      expiresAt?: string | null;
    },
    transaction?: unknown,
  ) {
    if (!input.secretRef.trim())
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Secret manager reference is required');
    if (
      input.secretRef.includes('secret=') ||
      !/^(secret:|vault:)/.test(input.secretRef)
    )
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Only secret: or vault: references are accepted');
    const executor = this.executor(transaction);
    await executor.query(
      `UPDATE edge_service_identity_credentials
       SET status='ROTATED',updated_at=NOW()
       WHERE service_identity_id=$1 AND status='ACTIVE'`,
      [input.serviceIdentityId],
    );
    const result = await executor.query(
      `INSERT INTO edge_service_identity_credentials (id,service_identity_id,name,secret_ref,status,expires_at)
       VALUES ($1,$2,$3,$4,'ACTIVE',$5) RETURNING id,name,status,expires_at,created_at`,
      [
        input.credentialId ?? randomUUID(),
        input.serviceIdentityId,
        input.name,
        input.secretRef,
        input.expiresAt ?? null,
      ],
    );
    return result.rows[0];
  }

  async iamPolicyUpsert(input: {
    code: string;
    name: string;
    description?: string | null;
    policyData: Record<string, unknown>;
    effectiveAt?: string | null;
    actorId?: string | null;
  }, transaction?: unknown) {
    const executor = this.executor(transaction);
    const existing = await executor.query(
      `SELECT * FROM edge_iam_policies WHERE code=$1`,
      [input.code],
    );
    if (!existing.rows[0]) {
      const result = await executor.query(
        `INSERT INTO edge_iam_policies (id,code,name,description,status,current_version,effective_at,policy_data,created_by)
         VALUES ($1,$2,$3,$4,'DRAFT',1,$5,$6::jsonb,$7) RETURNING *`,
        [
          randomUUID(),
          input.code,
          input.name,
          input.description ?? null,
          input.effectiveAt ?? null,
          JSON.stringify(input.policyData),
          input.actorId ?? null,
        ],
      );
      await executor.query(
        `INSERT INTO edge_iam_policy_versions (id,policy_id,version,policy_data,status,effective_at,created_by) VALUES ($1,$2,1,$3::jsonb,'DRAFT',$4,$5)`,
        [
          randomUUID(),
          result.rows[0].id,
          JSON.stringify(input.policyData),
          input.effectiveAt ?? null,
          input.actorId ?? null,
        ],
      );
      return result.rows[0];
    }
    const next = existing.rows[0].current_version + 1;
    const result = await executor.query(
      `UPDATE edge_iam_policies SET name=$2,description=$3,status='DRAFT',current_version=$4,effective_at=$5,policy_data=$6::jsonb,updated_at=NOW()
       WHERE id=$1 RETURNING *`,
      [
        existing.rows[0].id,
        input.name,
        input.description ?? null,
        next,
        input.effectiveAt ?? null,
        JSON.stringify(input.policyData),
      ],
    );
    await executor.query(
      `INSERT INTO edge_iam_policy_versions (id,policy_id,version,policy_data,status,effective_at,created_by) VALUES ($1,$2,$3,$4::jsonb,'DRAFT',$5,$6)`,
      [
        randomUUID(),
        existing.rows[0].id,
        next,
        JSON.stringify(input.policyData),
        input.effectiveAt ?? null,
        input.actorId ?? null,
      ],
    );
    return result.rows[0];
  }
  async iamPolicyList(status?: string) {
    const values: unknown[] = [];
    const where = status ? 'WHERE p.status=$1' : '';
    if (status) values.push(status);
    const result = await this.pool.query(
      `SELECT p.*,
              (SELECT v.version FROM edge_iam_policy_versions v
               WHERE v.policy_id=p.id AND v.status='ACTIVE'
                 AND (v.effective_at IS NULL OR v.effective_at<=NOW())
               ORDER BY v.effective_at DESC NULLS LAST,v.version DESC
               LIMIT 1) AS active_version
       FROM edge_iam_policies p ${where} ORDER BY p.code`,
      values,
    );
    return result.rows;
  }
  async iamPolicyActiveList() {
    const result = await this.pool.query(
      `SELECT DISTINCT ON (p.id)
              p.code,v.version AS current_version,v.policy_data,v.effective_at
       FROM edge_iam_policies p
       JOIN edge_iam_policy_versions v ON v.policy_id=p.id
       WHERE v.status='ACTIVE'
         AND (v.effective_at IS NULL OR v.effective_at<=NOW())
       ORDER BY p.id,v.effective_at DESC NULLS LAST,v.version DESC`,
    );
    return result.rows;
  }
  async iamPolicyActivate(id: string, actorId: string, transaction?: unknown) {
    const executor = this.executor(transaction);
    const result = await executor.query(
      `UPDATE edge_iam_policies p
       SET status='ACTIVE',effective_at=COALESCE(p.effective_at,NOW()),
           approved_by=$2,approved_at=NOW(),updated_at=NOW()
       WHERE p.id=$1
         AND p.status='DRAFT'
         AND EXISTS (
           SELECT 1 FROM edge_iam_policy_versions v
           WHERE v.policy_id=p.id AND v.version=p.current_version
             AND v.created_by IS NOT NULL AND v.created_by<>$2
         )
       RETURNING p.*`,
      [id, actorId],
    );
    if (!result.rows[0])
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Policy must be approved by a different administrator and remain in draft state',
      );
    await executor.query(
      `UPDATE edge_iam_policy_versions SET status='ARCHIVED'
       WHERE policy_id=$1 AND status='ACTIVE' AND version<>$2
         AND $3::timestamptz<=NOW()`,
      [id, result.rows[0].current_version, result.rows[0].effective_at],
    );
    await executor.query(
      `UPDATE edge_iam_policy_versions SET status='ACTIVE',effective_at=$2,approved_by=$3,approved_at=NOW()
       WHERE policy_id=$1 AND version=$4`,
      [
        id,
        result.rows[0].effective_at,
        actorId,
        result.rows[0].current_version,
      ],
    );
    return result.rows[0];
  }

  async iamDashboard() {
    const [admins, invitations, privileged, alerts, reviews, service] =
      await Promise.all([
        this.pool.query(
          `SELECT status, COUNT(*)::int AS count FROM edge_administrators GROUP BY status`,
        ),
        this.pool.query(
          `SELECT COUNT(*)::int AS count FROM edge_invitations WHERE status='PENDING'`,
        ),
        this.pool.query(
          `SELECT COUNT(*)::int AS count FROM edge_privileged_access_requests WHERE status='ACTIVE' AND (expires_at IS NULL OR expires_at>NOW())`,
        ),
        this.pool.query(
          `SELECT COUNT(*)::int AS count FROM edge_audit_events WHERE event_type LIKE 'edge.security.%' AND created_at >= NOW()-INTERVAL '30 days'`,
        ),
        this.pool.query(
          `SELECT COUNT(*)::int AS count FROM edge_access_review_items WHERE decision='PENDING'`,
        ),
        this.pool.query(
          `SELECT COUNT(*)::int AS count FROM edge_service_identities WHERE status='ACTIVE' AND expires_at IS NOT NULL AND expires_at<=NOW()+INTERVAL '30 days'`,
        ),
      ]);
    return {
      activeAdministrators:
        (admins.rows as Array<{ status: string; count: number }>).find(
          (r) => r.status === 'ACTIVE',
        )?.count ?? 0,
      administratorsByStatus: admins.rows,
      pendingInvitations: invitations.rows[0].count,
      activePrivilegedAccess: privileged.rows[0].count,
      securityAlerts30Days: alerts.rows[0].count,
      overdueOrPendingReviews: reviews.rows[0].count,
      serviceIdentitiesExpiring30Days: service.rows[0].count,
    };
  }

  async iamNotificationCreate(input: {
    eventType: string;
    recipientAdministratorId?: string | null;
    subjectType?: string | null;
    subjectId?: string | null;
    payload?: Record<string, unknown>;
  }, transaction?: unknown) {
    const result = await this.executor(transaction).query(
      `INSERT INTO edge_iam_notifications (id,event_type,recipient_administrator_id,subject_type,subject_id,payload)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb) RETURNING *`,
      [
        randomUUID(),
        input.eventType,
        input.recipientAdministratorId ?? null,
        input.subjectType ?? null,
        input.subjectId ?? null,
        JSON.stringify(input.payload ?? {}),
      ],
    );
    return result.rows[0];
  }
  async iamNotificationList(limit = 100) {
    const result = await this.pool.query(
      `SELECT * FROM edge_iam_notifications ORDER BY created_at DESC LIMIT $1`,
      [Math.min(Math.max(limit, 1), 500)],
    );
    return result.rows;
  }
  async iamNotificationPendingList(limit = 100) {
    const result = await this.pool.query(
      `SELECT n.*, a.email AS recipient_email
       FROM edge_iam_notifications n
       LEFT JOIN edge_administrators a
         ON a.id=n.recipient_administrator_id AND a.status='ACTIVE'
       WHERE n.delivery_status IN ('PENDING','FAILED')
         AND n.delivery_attempts < 5
       ORDER BY n.created_at,n.id
       LIMIT $1`,
      [Math.min(Math.max(limit, 1), 500)],
    );
    return result.rows;
  }
  async iamNotificationUpdateDelivery(input: {
    id: string;
    status: 'SENT' | 'FAILED' | 'SKIPPED';
    error?: string | null;
    attemptedAt: Date;
  }): Promise<void> {
    await this.pool.query(
      `UPDATE edge_iam_notifications
       SET delivery_status=$2,delivery_attempts=delivery_attempts+1,
           last_attempt_at=$3,last_error=$4,
           delivered_at=CASE WHEN $2::varchar='SENT' THEN $3 ELSE delivered_at END
       WHERE id=$1`,
      [
        input.id,
        input.status,
        input.attemptedAt,
        input.error?.slice(0, 1000) ?? null,
      ],
    );
  }
}
