import { describe, expect, it, vi } from 'vitest';
import { IamGovernanceUseCases } from './iam-governance.use-cases.js';

describe('IamGovernanceUseCases', () => {
  const createTransactions = () => ({
    inTransaction<T>(operation: (transaction: unknown) => Promise<T>) {
      return operation({ transaction: true });
    },
  });

  it('records a privileged access approval with TTL and audited actor', async () => {
    const iam = {
      privilegedRequestApprove: vi
        .fn()
        .mockResolvedValue({ id: 'request-1', status: 'ACTIVE' }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const transactions = createTransactions();
    const useCases = new IamGovernanceUseCases(
      iam as never,
      audit as never,
      transactions,
    );

    await expect(
      useCases.approvePrivilegedRequest('request-1', 'approver-1', 60),
    ).resolves.toMatchObject({ status: 'ACTIVE' });
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.iam.privileged_access.approved',
        actorId: 'approver-1',
        subjectId: 'request-1',
        details: { ttlMinutes: 60 },
      }),
      { transaction: true },
    );
    expect(iam.privilegedRequestApprove).toHaveBeenCalledWith(
      'request-1',
      'approver-1',
      60,
      { transaction: true },
    );
  });

  it('rejects credentials that bypass Keycloak provisioning and rotation', async () => {
    const iam = {
      serviceIdentityAddCredential: vi.fn().mockResolvedValue({
        id: 'credential-1',
        name: 'rotation-key',
        status: 'ACTIVE',
      }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const useCases = new IamGovernanceUseCases(
      iam as never,
      audit as never,
      createTransactions(),
    );

    await expect(
      useCases.addServiceCredential(
        {
          serviceIdentityId: 'service-1',
          name: 'rotation-key',
          secretRef: 'secret:edge-service-1',
        },
        'actor-1',
      ),
    ).rejects.toThrow('Use Keycloak client-secret rotation');
    expect(iam.serviceIdentityAddCredential).not.toHaveBeenCalled();
    expect(audit.create).not.toHaveBeenCalled();
  });

  it('provisions Keycloak service identities and stores the one-time secret without auditing it', async () => {
    const iam = {
      serviceIdentityCreate: vi.fn().mockResolvedValue({
        id: 'service-1',
        created_at: '2026-01-01T00:00:00.000Z',
      }),
      serviceIdentityAddCredential: vi.fn().mockResolvedValue({
        id: 'credential-1',
      }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const identityAdmin = {
      provisionServiceClient: vi.fn().mockResolvedValue({
        keycloakClientId: 'keycloak-client-1',
        clientId: 'BATCH_WORKER',
        clientSecret: 'one-time-secret-value',
      }),
      deleteServiceClient: vi.fn(),
    };
    const secrets = {
      storeSecret: vi.fn().mockResolvedValue(undefined),
      deleteSecret: vi.fn().mockResolvedValue(undefined),
    };
    const useCases = new IamGovernanceUseCases(
      iam as never,
      audit as never,
      createTransactions(),
      identityAdmin as never,
      secrets as never,
      { SECRET_PROVIDER: 'env' } as never,
    );

    await expect(
      useCases.createServiceIdentity({
        code: 'batch_worker',
        name: 'Batch worker',
        actorPermissions: ['platform:workflow:worker'],
        oauthScopes: ['jobs:read'],
        permissionCodes: ['platform:workflow:worker'],
        resourceScopes: ['noop:checkpoint'],
        createdBy: 'actor-1',
      }),
    ).resolves.toMatchObject({
      clientId: 'BATCH_WORKER',
      clientSecret: 'one-time-secret-value',
      status: 'ACTIVE',
    });
    expect(secrets.storeSecret).toHaveBeenCalledWith(
      expect.stringMatching(/^secret:edge\/service-identities\/.+\/credentials\//),
      'one-time-secret-value',
    );
    expect(iam.serviceIdentityCreate).toHaveBeenCalledWith(
      expect.objectContaining({ keycloakClientId: 'keycloak-client-1' }),
      { transaction: true },
    );
    expect(JSON.stringify(audit.create.mock.calls[0][0])).not.toContain(
      'one-time-secret-value',
    );
  });

  it('rotates Keycloak credentials, stores the replacement, and returns it once', async () => {
    const iam = {
      serviceIdentityGetForManagement: vi.fn().mockResolvedValue({
        id: 'service-1',
        code: 'BATCH_WORKER',
        status: 'ACTIVE',
        keycloakClientId: 'keycloak-client-1',
        expiresAt: null,
      }),
      serviceIdentityCredentialReferences: vi
        .fn()
        .mockResolvedValue(['secret:old-client-secret']),
      serviceIdentityRotateCredential: vi.fn().mockResolvedValue({
        id: 'credential-2',
      }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const identityAdmin = {
      rotateServiceClientSecret: vi.fn().mockResolvedValue('new-secret-value'),
      setServiceClientEnabled: vi.fn(),
    };
    const secrets = {
      storeSecret: vi.fn().mockResolvedValue(undefined),
      deleteSecret: vi.fn().mockResolvedValue(undefined),
    };
    const useCases = new IamGovernanceUseCases(
      iam as never,
      audit as never,
      createTransactions(),
      identityAdmin as never,
      secrets as never,
      { SECRET_PROVIDER: 'env' } as never,
    );

    await expect(
      useCases.rotateServiceIdentityCredential('service-1', 'actor-1'),
    ).resolves.toMatchObject({
      clientId: 'BATCH_WORKER',
      clientSecret: 'new-secret-value',
      secretCleanupPending: false,
    });
    expect(secrets.storeSecret).toHaveBeenCalledWith(
      expect.stringMatching(/^secret:edge\/service-identities\/service-1\/credentials\//),
      'new-secret-value',
    );
    expect(secrets.deleteSecret).toHaveBeenCalledWith(
      'secret:old-client-secret',
    );
    expect(JSON.stringify(audit.create.mock.calls[0][0])).not.toContain(
      'new-secret-value',
    );
  });

  it('suspends a service identity if the rotated Keycloak secret cannot be stored', async () => {
    const iam = {
      serviceIdentityGetForManagement: vi.fn().mockResolvedValue({
        id: 'service-1',
        code: 'BATCH_WORKER',
        status: 'ACTIVE',
        keycloakClientId: 'keycloak-client-1',
        expiresAt: null,
      }),
      serviceIdentityCredentialReferences: vi.fn().mockResolvedValue([]),
      serviceIdentitySetStatus: vi.fn().mockResolvedValue({
        id: 'service-1',
        status: 'SUSPENDED',
      }),
    };
    const identityAdmin = {
      rotateServiceClientSecret: vi.fn().mockResolvedValue('new-secret-value'),
      setServiceClientEnabled: vi.fn().mockResolvedValue(undefined),
    };
    const secrets = {
      storeSecret: vi.fn().mockRejectedValue(new Error('secret store unavailable')),
      deleteSecret: vi.fn(),
    };
    const useCases = new IamGovernanceUseCases(
      iam as never,
      { create: vi.fn() } as never,
      createTransactions(),
      identityAdmin as never,
      secrets as never,
      { SECRET_PROVIDER: 'env' } as never,
    );

    await expect(
      useCases.rotateServiceIdentityCredential('service-1', 'actor-1'),
    ).rejects.toThrow('secret store unavailable');
    expect(identityAdmin.setServiceClientEnabled).toHaveBeenCalledWith(
      'keycloak-client-1',
      'service-1',
      false,
    );
    expect(iam.serviceIdentitySetStatus).toHaveBeenCalledWith(
      'service-1',
      'SUSPENDED',
      { transaction: true },
    );
  });

  it('completes access reviews only through the repository invariant', async () => {
    const iam = {
      accessReviewComplete: vi
        .fn()
        .mockResolvedValue({ id: 'campaign-1', status: 'COMPLETED' }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const useCases = new IamGovernanceUseCases(
      iam as never,
      audit as never,
      createTransactions(),
    );

    await expect(
      useCases.completeAccessReview('campaign-1', 'actor-1'),
    ).resolves.toMatchObject({ status: 'COMPLETED' });
    expect(iam.accessReviewComplete).toHaveBeenCalledWith('campaign-1', {
      transaction: true,
    });
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.iam.access_review.completed',
        actorId: 'actor-1',
      }),
      { transaction: true },
    );
  });

  it('audits a review decision in the transaction that removes access', async () => {
    const iam = {
      accessReviewDecide: vi
        .fn()
        .mockResolvedValue({ id: 'item-1', decision: 'REDUCE' }),
    };
    const audit = { create: vi.fn().mockResolvedValue(undefined) };
    const useCases = new IamGovernanceUseCases(
      iam as never,
      audit as never,
      createTransactions(),
    );
    const retainedAssignmentIds = ['assignment-kept'];

    await expect(
      useCases.decideAccessReviewItem(
        'item-1',
        'reviewer-1',
        'REDUCE',
        'Remove unused vertical access',
        retainedAssignmentIds,
      ),
    ).resolves.toMatchObject({ decision: 'REDUCE' });
    expect(iam.accessReviewDecide).toHaveBeenCalledWith(
      'item-1',
      'reviewer-1',
      'REDUCE',
      'Remove unused vertical access',
      retainedAssignmentIds,
      { transaction: true },
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'edge.iam.access_review.decided',
        details: { decision: 'REDUCE', retainedAssignmentIds },
      }),
      { transaction: true },
    );
  });
});
