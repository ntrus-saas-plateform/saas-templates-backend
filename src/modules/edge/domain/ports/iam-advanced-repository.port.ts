export interface IamAdvancedRepositoryPort {
  delegationApprove(
    id: string,
    approverId: string,
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  privilegedRequestCreate(
    input: {
      requesterId: string;
      permissionCode: string;
      justification: string;
    },
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  privilegedRequestList(
    status?: string,
  ): Promise<readonly Record<string, unknown>[]>;
  privilegedRequestApprove(
    id: string,
    approverId: string,
    ttlMinutes: number,
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  privilegedRequestDeny(
    id: string,
    approverId: string,
    reason: string,
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  privilegedRequestRevoke(
    id: string,
    actorId: string,
    reason: string,
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  accessReviewCreate(input: {
    name: string;
    description?: string | null;
    scope: Record<string, unknown>;
    reviewerId?: string | null;
    dueAt?: string | null;
    createdBy?: string | null;
  }, transaction?: unknown): Promise<Record<string, unknown>>;
  accessReviewList(
    status?: string,
  ): Promise<readonly Record<string, unknown>[]>;
  accessReviewItems(
    campaignId: string,
  ): Promise<readonly Record<string, unknown>[]>;
  accessReviewAddItem(
    campaignId: string,
    administratorId: string,
    roleIds: readonly string[],
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  accessReviewDecide(
    itemId: string,
    reviewerId: string,
    decision: 'KEEP' | 'REDUCE' | 'REMOVE',
    justification?: string,
    retainedAssignmentIds?: readonly string[],
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  accessReviewComplete(
    campaignId: string,
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  accessReviewDueSoonList(): Promise<
    readonly { id: string; reviewerId: string }[]
  >;
  serviceIdentityCreate(input: {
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
  }, transaction?: unknown): Promise<Record<string, unknown>>;
  serviceIdentityList(
    status?: string,
  ): Promise<readonly Record<string, unknown>[]>;
  serviceIdentityGetForManagement(id: string): Promise<{
    id: string;
    code: string;
    status: string;
    keycloakClientId: string | null;
    expiresAt: string | null;
  } | null>;
  serviceIdentityCredentialReferences(id: string): Promise<readonly string[]>;
  serviceIdentityHasActiveCredential(id: string): Promise<boolean>;
  serviceIdentityFindActiveByClientId(clientId: string): Promise<{
    id: string;
    permissionCodes: readonly string[];
    resourceScopes: readonly string[];
  } | null>;
  serviceIdentityRecordUse(id: string, usedAt: Date): Promise<void>;
  serviceIdentitySetStatus(
    id: string,
    status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED',
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  serviceIdentityAddCredential(input: {
    credentialId?: string;
    serviceIdentityId: string;
    name: string;
    secretRef: string;
    expiresAt?: string | null;
  }, transaction?: unknown): Promise<Record<string, unknown>>;
  serviceIdentityRotateCredential(input: {
    credentialId?: string;
    serviceIdentityId: string;
    name: string;
    secretRef: string;
    expiresAt?: string | null;
  }, transaction?: unknown): Promise<Record<string, unknown>>;
  iamPolicyUpsert(input: {
    code: string;
    name: string;
    description?: string | null;
    policyData: Record<string, unknown>;
    effectiveAt?: string | null;
    actorId?: string | null;
  }, transaction?: unknown): Promise<Record<string, unknown>>;
  iamPolicyList(status?: string): Promise<readonly Record<string, unknown>[]>;
  iamPolicyActiveList(): Promise<readonly Record<string, unknown>[]>;
  iamPolicyActivate(
    id: string,
    actorId: string,
    transaction?: unknown,
  ): Promise<Record<string, unknown>>;
  iamDashboard(): Promise<Record<string, unknown>>;
  iamNotificationCreate(input: {
    eventType: string;
    recipientAdministratorId?: string | null;
    subjectType?: string | null;
    subjectId?: string | null;
    payload?: Record<string, unknown>;
  }, transaction?: unknown): Promise<Record<string, unknown>>;
  iamNotificationList(
    limit?: number,
  ): Promise<readonly Record<string, unknown>[]>;
  iamNotificationPendingList(
    limit?: number,
  ): Promise<readonly Record<string, unknown>[]>;
  iamNotificationUpdateDelivery(input: {
    id: string;
    status: 'SENT' | 'FAILED' | 'SKIPPED';
    error?: string | null;
    attemptedAt: Date;
  }): Promise<void>;
}

export const IAM_ADVANCED_REPOSITORY_PORT = Symbol(
  'IAM_ADVANCED_REPOSITORY_PORT',
);
