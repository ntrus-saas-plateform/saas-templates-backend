import { randomUUID } from 'node:crypto';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type { SecretProviderPort } from '../../../../core/domain/ports/secret-provider.port.js';
import type { EdgeIdentityAdminPort } from '../../domain/ports/edge-identity-admin.port.js';
import type { IamAdvancedRepositoryPort } from '../../domain/ports/iam-advanced-repository.port.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type { EdgeTransactionRunnerPort } from '../../domain/ports/transaction-runner.port.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import {
  EDGE_SECURITY_BASELINE_POLICY_CODE,
  parseEdgeSecurityBaselinePolicy,
} from './edge-security-baseline.policy.js';
import { KNOWN_HANDLER_KEYS } from '../../domain/workflow/workflow.types.js';

const KNOWN_HANDLER_KEY_SET = new Set<string>(KNOWN_HANDLER_KEYS);
const MANUAL_NOTIFICATION_EVENTS = new Set([
  'edge.iam.access_review.created',
  'edge.iam.access_review.decided',
  'edge.iam.privileged_access.approved',
  'edge.iam.privileged_access.denied',
  'edge.iam.privileged_access.revoked',
]);

export class IamGovernanceUseCases {
  constructor(
    private readonly iam: IamAdvancedRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly transactions: EdgeTransactionRunnerPort,
    private readonly identityAdmin?: EdgeIdentityAdminPort,
    private readonly secrets?: SecretProviderPort,
    private readonly config?: EnvironmentConfig,
  ) {}

  dashboard() {
    return this.iam.iamDashboard();
  }
  async approveDelegation(id: string, actorId: string) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.delegationApprove(id, actorId, transaction);
      await this.audit.create(
        {
          eventType: 'edge.iam.delegation.approved',
          actorId,
          subjectType: 'delegation',
          subjectId: id,
        },
        transaction,
      );
      return data;
    });
  }
  async createPrivilegedRequest(input: {
    requesterId: string;
    permissionCode: string;
    justification: string;
  }) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.privilegedRequestCreate(input, transaction);
      await this.audit.create(
        {
          eventType: 'edge.iam.privileged_access.requested',
          actorId: input.requesterId,
          subjectType: 'privileged-access',
          subjectId: String(data.id),
        },
        transaction,
      );
      return data;
    });
  }
  privilegedRequests(status?: string) {
    return this.iam.privilegedRequestList(status);
  }
  async approvePrivilegedRequest(
    id: string,
    approverId: string,
    ttlMinutes: number,
  ) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.privilegedRequestApprove(
        id,
        approverId,
        ttlMinutes,
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.iam.privileged_access.approved',
          actorId: approverId,
          subjectType: 'privileged-access',
          subjectId: id,
          details: { ttlMinutes },
        },
        transaction,
      );
      if (typeof data.requester_id === 'string') {
        await this.iam.iamNotificationCreate(
          {
            eventType: 'edge.iam.privileged_access.approved',
            recipientAdministratorId: data.requester_id,
            subjectType: 'privileged-access',
            subjectId: id,
          },
          transaction,
        );
      }
      return data;
    });
  }
  async denyPrivilegedRequest(id: string, approverId: string, reason: string) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.privilegedRequestDeny(
        id,
        approverId,
        reason,
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.iam.privileged_access.denied',
          actorId: approverId,
          subjectType: 'privileged-access',
          subjectId: id,
          details: { reason },
        },
        transaction,
      );
      if (typeof data.requester_id === 'string') {
        await this.iam.iamNotificationCreate(
          {
            eventType: 'edge.iam.privileged_access.denied',
            recipientAdministratorId: data.requester_id,
            subjectType: 'privileged-access',
            subjectId: id,
          },
          transaction,
        );
      }
      return data;
    });
  }
  async revokePrivilegedRequest(id: string, actorId: string, reason: string) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.privilegedRequestRevoke(
        id,
        actorId,
        reason,
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.iam.privileged_access.revoked',
          actorId,
          subjectType: 'privileged-access',
          subjectId: id,
          details: { reason },
        },
        transaction,
      );
      if (typeof data.requester_id === 'string') {
        await this.iam.iamNotificationCreate(
          {
            eventType: 'edge.iam.privileged_access.revoked',
            recipientAdministratorId: data.requester_id,
            subjectType: 'privileged-access',
            subjectId: id,
          },
          transaction,
        );
      }
      return data;
    });
  }
  async createAccessReview(input: {
    name: string;
    description?: string | null;
    scope: Record<string, unknown>;
    reviewerId?: string | null;
    dueAt?: string | null;
    createdBy?: string | null;
  }) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.accessReviewCreate(input, transaction);
      await this.audit.create(
        {
          eventType: 'edge.iam.access_review.created',
          actorId: input.createdBy,
          subjectType: 'access-review',
          subjectId: String(data.id),
          details: { scope: input.scope, itemCount: data.item_count },
        },
        transaction,
      );
      if (input.reviewerId) {
        await this.iam.iamNotificationCreate(
          {
            eventType: 'edge.iam.access_review.created',
            recipientAdministratorId: input.reviewerId,
            subjectType: 'access-review',
            subjectId: String(data.id),
          },
          transaction,
        );
      }
      return data;
    });
  }
  accessReviews(status?: string) {
    return this.iam.accessReviewList(status);
  }
  accessReviewItems(campaignId: string) {
    return this.iam.accessReviewItems(campaignId);
  }
  async addAccessReviewItem(
    campaignId: string,
    administratorId: string,
    roleIds: readonly string[],
    actorId: string,
  ) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.accessReviewAddItem(
        campaignId,
        administratorId,
        roleIds,
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.iam.access_review.item_added',
          actorId,
          subjectType: 'access-review',
          subjectId: campaignId,
          details: { administratorId },
        },
        transaction,
      );
      return data;
    });
  }
  async decideAccessReviewItem(
    itemId: string,
    reviewerId: string,
    decision: 'KEEP' | 'REDUCE' | 'REMOVE',
    justification?: string,
    retainedAssignmentIds: readonly string[] = [],
  ) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.accessReviewDecide(
        itemId,
        reviewerId,
        decision,
        justification,
        retainedAssignmentIds,
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.iam.access_review.decided',
          actorId: reviewerId,
          subjectType: 'access-review-item',
          subjectId: itemId,
          details: { decision, retainedAssignmentIds },
        },
        transaction,
      );
      if (typeof data.administrator_id === 'string') {
        await this.iam.iamNotificationCreate(
          {
            eventType: 'edge.iam.access_review.decided',
            recipientAdministratorId: data.administrator_id,
            subjectType: 'access-review-item',
            subjectId: itemId,
          },
          transaction,
        );
      }
      return data;
    });
  }
  async completeAccessReview(campaignId: string, actorId: string) {
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.accessReviewComplete(campaignId, transaction);
      await this.audit.create(
        {
          eventType: 'edge.iam.access_review.completed',
          actorId,
          subjectType: 'access-review',
          subjectId: campaignId,
        },
        transaction,
      );
      return data;
    });
  }
  async createServiceIdentity(input: {
    code: string;
    name: string;
    description?: string | null;
    ownerAdministratorId?: string | null;
    actorPermissions: readonly string[];
    oauthScopes: readonly string[];
    permissionCodes: readonly string[];
    resourceScopes: readonly string[];
    expiresAt?: string | null;
    createdBy?: string | null;
  }) {
    const identityAdmin = this.requireIdentityAdmin();
    const secretProvider = this.requireSecretProvider();
    const config = this.requireConfig();
    const code = input.code.trim().toUpperCase();
    const name = input.name.trim();
    if (!/^[A-Z][A-Z0-9_]{2,63}$/.test(code))
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Invalid service identity code',
      );
    if (!name)
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Service identity name is required',
      );
    const permissionCodes = [
      ...new Set(input.permissionCodes.map((code) => code.trim())),
    ];
    if (
      permissionCodes.length !== 1 ||
      permissionCodes[0] !== 'platform:workflow:worker' ||
      !input.actorPermissions.includes('platform:workflow:worker')
    )
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Service identities are currently limited to the scoped workflow-worker permission',
      );
    const resourceScopes = [
      ...new Set(input.resourceScopes.map((scope) => scope.trim())),
    ];
    if (
      resourceScopes.length === 0 ||
      resourceScopes.some((scope) => !KNOWN_HANDLER_KEY_SET.has(scope))
    )
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'At least one registered workflow handler scope is required',
      );
    const oauthScopes = [
      ...new Set(input.oauthScopes.map((scope) => scope.trim())),
    ];
    if (
      oauthScopes.some(
        (scope) => !/^[A-Za-z0-9][A-Za-z0-9:._/-]{0,127}$/.test(scope),
      )
    )
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Invalid OAuth scope');
    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;
    if (
      input.expiresAt &&
      (!expiresAt ||
        Number.isNaN(expiresAt.getTime()) ||
        expiresAt <= new Date())
    )
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Service identity expiry must be a future date',
      );
    const id = randomUUID();
    const credentialId = randomUUID();
    const prefix = config.SECRET_PROVIDER === 'vault' ? 'vault:' : 'secret:';
    const secretRef = `${prefix}edge/service-identities/${id}/credentials/${credentialId}`;
    const client = await identityAdmin.provisionServiceClient({
      clientId: code,
      identityId: id,
      name,
      description: input.description?.trim() || null,
    });
    try {
      await secretProvider.storeSecret(secretRef, client.clientSecret);
      const data = await this.transactions.inTransaction(
        async (transaction) => {
          const created = await this.iam.serviceIdentityCreate(
            {
              id,
              code,
              name,
              description: input.description?.trim() || null,
              ownerAdministratorId: input.ownerAdministratorId ?? null,
              keycloakClientId: client.keycloakClientId,
              oauthScopes,
              permissionCodes,
              resourceScopes,
              expiresAt: expiresAt?.toISOString() ?? null,
              createdBy: input.createdBy,
            },
            transaction,
          );
          await this.iam.serviceIdentityAddCredential(
            {
              credentialId,
              serviceIdentityId: id,
              name: 'Initial Keycloak client secret',
              secretRef,
              expiresAt: expiresAt?.toISOString() ?? null,
            },
            transaction,
          );
          await this.audit.create(
            {
              eventType: 'edge.iam.service_identity.created',
              actorId: input.createdBy,
              subjectType: 'service-identity',
              subjectId: id,
              details: {
                code,
                oauthScopes,
                permissionCodes,
                resourceScopes,
                expiresAt,
              },
            },
            transaction,
          );
          return created;
        },
      );
      return {
        id,
        code,
        name,
        status: 'ACTIVE',
        ownerAdministratorId: input.ownerAdministratorId ?? null,
        expiresAt: expiresAt?.toISOString() ?? null,
        oauthScopes,
        permissionCodes,
        resourceScopes,
        clientId: client.clientId,
        clientSecret: client.clientSecret,
        createdAt: data.created_at,
      };
    } catch (error) {
      const cleanupErrors: Error[] = [];
      try {
        await secretProvider.deleteSecret(secretRef);
      } catch (cleanupError) {
        cleanupErrors.push(
          cleanupError instanceof Error
            ? cleanupError
            : new Error(String(cleanupError)),
        );
      }
      try {
        await identityAdmin.deleteServiceClient(client.keycloakClientId, id);
      } catch (cleanupError) {
        cleanupErrors.push(
          cleanupError instanceof Error
            ? cleanupError
            : new Error(String(cleanupError)),
        );
      }
      if (cleanupErrors.length)
        throw new AggregateError(
          [error, ...cleanupErrors],
          'Service identity provisioning failed and compensation was incomplete',
        );
      throw error;
    }
  }
  serviceIdentities(status?: string) {
    return this.iam.serviceIdentityList(status);
  }
  async suspendServiceIdentity(id: string, actorId: string) {
    return this.changeServiceIdentityStatus(id, 'SUSPENDED', actorId);
  }
  async revokeServiceIdentity(id: string, actorId: string) {
    return this.changeServiceIdentityStatus(id, 'REVOKED', actorId);
  }
  async activateServiceIdentity(id: string, actorId: string) {
    const identityAdmin = this.requireIdentityAdmin();
    const identity = await this.getManagedServiceIdentity(id);
    if (identity.status === 'REVOKED')
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Revoked service identities cannot be reactivated',
      );
    if (
      identity.expiresAt &&
      new Date(identity.expiresAt).getTime() <= Date.now()
    )
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Expired service identities cannot be reactivated',
      );
    if (!(await this.iam.serviceIdentityHasActiveCredential(id)))
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Rotate a valid client credential before reactivating this identity',
      );
    await identityAdmin.setServiceClientEnabled(
      identity.keycloakClientId,
      id,
      true,
    );
    try {
      return await this.transactions.inTransaction(async (transaction) => {
        const data = await this.iam.serviceIdentitySetStatus(
          id,
          'ACTIVE',
          transaction,
        );
        await this.audit.create(
          {
            eventType: 'edge.iam.service_identity.activated',
            actorId,
            subjectType: 'service-identity',
            subjectId: id,
          },
          transaction,
        );
        return data;
      });
    } catch (error) {
      try {
        await identityAdmin.setServiceClientEnabled(
          identity.keycloakClientId,
          id,
          false,
        );
      } catch (cleanupError) {
        throw new AggregateError(
          [error, cleanupError],
          'Service identity activation failed and Keycloak compensation was incomplete',
        );
      }
      throw error;
    }
  }
  async rotateServiceIdentityCredential(
    id: string,
    actorId: string,
    expiresAtInput?: string | null,
  ) {
    const identityAdmin = this.requireIdentityAdmin();
    const secretProvider = this.requireSecretProvider();
    const config = this.requireConfig();
    const identity = await this.getManagedServiceIdentity(id);
    if (identity.status !== 'ACTIVE' && identity.status !== 'SUSPENDED')
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Only active or suspended service identities can rotate credentials',
      );
    const expiresAt = expiresAtInput ? new Date(expiresAtInput) : null;
    if (
      expiresAtInput &&
      (!expiresAt ||
        Number.isNaN(expiresAt.getTime()) ||
        expiresAt <= new Date())
    )
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Credential expiry must be a future date',
      );
    const priorReferences =
      await this.iam.serviceIdentityCredentialReferences(id);
    const credentialId = randomUUID();
    const prefix = config.SECRET_PROVIDER === 'vault' ? 'vault:' : 'secret:';
    const secretRef = `${prefix}edge/service-identities/${id}/credentials/${credentialId}`;
    let clientSecret = '';
    try {
      if (identity.status === 'SUSPENDED')
        await identityAdmin.setServiceClientEnabled(
          identity.keycloakClientId,
          id,
          false,
        );
      clientSecret = await identityAdmin.rotateServiceClientSecret(
        identity.keycloakClientId,
        id,
      );
      await secretProvider.storeSecret(secretRef, clientSecret);
      await this.transactions.inTransaction(async (transaction) => {
        await this.iam.serviceIdentityRotateCredential(
          {
            credentialId,
            serviceIdentityId: id,
            name: 'Rotated Keycloak client secret',
            secretRef,
            expiresAt: expiresAt?.toISOString() ?? null,
          },
          transaction,
        );
        await this.audit.create(
          {
            eventType: 'edge.iam.service_identity.credential_rotated',
            actorId,
            subjectType: 'service-identity',
            subjectId: id,
            details: { credentialId, expiresAt },
          },
          transaction,
        );
      });
    } catch (error) {
      const cleanupErrors: Error[] = [];
      try {
        await identityAdmin.setServiceClientEnabled(
          identity.keycloakClientId,
          id,
          false,
        );
      } catch (cleanupError) {
        cleanupErrors.push(
          cleanupError instanceof Error
            ? cleanupError
            : new Error(String(cleanupError)),
        );
      }
      try {
        await this.transactions.inTransaction(async (transaction) => {
          await this.iam.serviceIdentitySetStatus(id, 'SUSPENDED', transaction);
        });
      } catch (cleanupError) {
        cleanupErrors.push(
          cleanupError instanceof Error
            ? cleanupError
            : new Error(String(cleanupError)),
        );
      }
      try {
        await secretProvider.deleteSecret(secretRef);
      } catch (cleanupError) {
        cleanupErrors.push(
          cleanupError instanceof Error
            ? cleanupError
            : new Error(String(cleanupError)),
        );
      }
      if (cleanupErrors.length)
        throw new AggregateError(
          [error, ...cleanupErrors],
          'Credential rotation failed and identity compensation was incomplete',
        );
      throw error;
    }
    const deletionErrors: Error[] = [];
    for (const reference of priorReferences) {
      try {
        await secretProvider.deleteSecret(reference);
      } catch (error) {
        deletionErrors.push(
          error instanceof Error ? error : new Error(String(error)),
        );
      }
    }
    return {
      id,
      credentialId,
      expiresAt: expiresAt?.toISOString() ?? null,
      clientId: identity.code,
      clientSecret,
      secretCleanupPending: deletionErrors.length > 0,
    };
  }
  async addServiceCredential(
    _input: {
      serviceIdentityId: string;
      name: string;
      secretRef: string;
      expiresAt?: string | null;
    },
    _actorId: string,
  ) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Use Keycloak client-secret rotation; arbitrary secret references are not accepted',
    );
  }
  private async changeServiceIdentityStatus(
    id: string,
    status: 'SUSPENDED' | 'REVOKED',
    actorId: string,
  ) {
    const identityAdmin = this.requireIdentityAdmin();
    const secretProvider = this.requireSecretProvider();
    const identity = await this.getManagedServiceIdentity(id);
    if (identity.status === 'REVOKED' && status !== 'REVOKED')
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Revoked service identities cannot change status',
      );
    const references =
      status === 'REVOKED'
        ? await this.iam.serviceIdentityCredentialReferences(id)
        : [];
    if (identity.status !== 'REVOKED') {
      await identityAdmin.setServiceClientEnabled(
        identity.keycloakClientId,
        id,
        false,
      );
    }
    let data: Record<string, unknown> = identity;
    if (identity.status !== 'REVOKED') {
      try {
        data = await this.transactions.inTransaction(async (transaction) => {
          const updated = await this.iam.serviceIdentitySetStatus(
            id,
            status,
            transaction,
          );
          await this.audit.create(
            {
              eventType: `edge.iam.service_identity.${status.toLowerCase()}`,
              actorId,
              subjectType: 'service-identity',
              subjectId: id,
            },
            transaction,
          );
          return updated;
        });
      } catch (error) {
        if (identity.status === 'ACTIVE') {
          try {
            await identityAdmin.setServiceClientEnabled(
              identity.keycloakClientId,
              id,
              true,
            );
          } catch (cleanupError) {
            throw new AggregateError(
              [error, cleanupError],
              'Service identity status update failed and Keycloak reactivation compensation was incomplete',
            );
          }
        }
        throw error;
      }
    }
    if (status === 'REVOKED') {
      const cleanupErrors: Error[] = [];
      for (const reference of references) {
        try {
          await secretProvider.deleteSecret(reference);
        } catch (error) {
          cleanupErrors.push(
            error instanceof Error ? error : new Error(String(error)),
          );
        }
      }
      return {
        ...data,
        secretCleanupPending: cleanupErrors.length > 0,
      };
    }
    return data;
  }
  private async getManagedServiceIdentity(id: string) {
    const identity = await this.iam.serviceIdentityGetForManagement(id);
    if (!identity)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Service identity was not found',
      );
    if (!identity.keycloakClientId)
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Service identity is not linked to a managed Keycloak client',
      );
    return { ...identity, keycloakClientId: identity.keycloakClientId };
  }
  private requireIdentityAdmin() {
    if (!this.identityAdmin)
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        'Keycloak service identity administration is not configured',
      );
    return this.identityAdmin;
  }
  private requireSecretProvider() {
    if (!this.secrets)
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        'Secret provider is not configured',
      );
    return this.secrets;
  }
  private requireConfig() {
    if (!this.config)
      throw new DomainError(
        ErrorCode.DEPENDENCY_UNAVAILABLE,
        'Environment configuration is not available',
      );
    return this.config;
  }
  async upsertPolicy(input: {
    code: string;
    name: string;
    description?: string | null;
    policyData: Record<string, unknown>;
    effectiveAt?: string | null;
    actorId?: string | null;
  }) {
    const code = input.code.trim().toUpperCase();
    if (code !== EDGE_SECURITY_BASELINE_POLICY_CODE)
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        `Only the ${EDGE_SECURITY_BASELINE_POLICY_CODE} policy is supported by this runtime`,
      );
    const policyData = {
      ...parseEdgeSecurityBaselinePolicy(input.policyData),
    };
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.iamPolicyUpsert(
        { ...input, code, policyData },
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.iam.policy.version_created',
          actorId: input.actorId,
          subjectType: 'iam-policy',
          subjectId: String(data.id),
          details: { version: data.current_version },
        },
        transaction,
      );
      return data;
    });
  }
  policies(status?: string) {
    return this.iam.iamPolicyList(status);
  }
  async activatePolicy(id: string, actorId: string) {
    const draft = (await this.iam.iamPolicyList('DRAFT')).find(
      (policy) => policy.id === id,
    );
    if (!draft || draft.code !== EDGE_SECURITY_BASELINE_POLICY_CODE)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Baseline policy draft was not found',
      );
    const policyData = draft.policy_data;
    if (
      !policyData ||
      typeof policyData !== 'object' ||
      Array.isArray(policyData)
    )
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Baseline policy draft is invalid',
      );
    parseEdgeSecurityBaselinePolicy(policyData as Record<string, unknown>);
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.iamPolicyActivate(id, actorId, transaction);
      await this.audit.create(
        {
          eventType: 'edge.iam.policy.activated',
          actorId,
          subjectType: 'iam-policy',
          subjectId: id,
          details: { version: data.current_version },
        },
        transaction,
      );
      return data;
    });
  }
  async notify(input: {
    eventType: string;
    recipientAdministratorId?: string | null;
    subjectType?: string | null;
    subjectId?: string | null;
    payload?: Record<string, unknown>;
    actorId: string;
  }) {
    if (!MANUAL_NOTIFICATION_EVENTS.has(input.eventType))
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Unsupported IAM notification event type',
      );
    return this.transactions.inTransaction(async (transaction) => {
      const data = await this.iam.iamNotificationCreate(
        {
          eventType: input.eventType,
          recipientAdministratorId: input.recipientAdministratorId,
          subjectType: input.subjectType,
          subjectId: input.subjectId,
          payload: input.payload,
        },
        transaction,
      );
      await this.audit.create(
        {
          eventType: 'edge.iam.notification.queued',
          actorId: input.actorId,
          subjectType: 'iam-notification',
          subjectId: String(data.id),
          details: { eventType: input.eventType },
        },
        transaction,
      );
      return data;
    });
  }
  notifications(limit?: number) {
    return this.iam.iamNotificationList(limit);
  }
}
