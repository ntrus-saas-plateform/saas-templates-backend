import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EdgeAuthGuard } from './edge-auth.guard.js';
import type { EdgeJwtValidationService } from './edge-jwt-validation.service.js';
import type { EdgeContextService } from './edge-context.service.js';
import type { AdministratorRepositoryPort } from '../../modules/edge/domain/ports/administrator-repository.port.js';
import type { RoleRepositoryPort } from '../../modules/edge/domain/ports/role-repository.port.js';
import type { IamAdvancedRepositoryPort } from '../../modules/edge/domain/ports/iam-advanced-repository.port.js';
import { EDGE_SECURITY_BASELINE_POLICY_CODE } from '../../modules/edge/application/iam-governance/edge-security-baseline.policy.js';

describe('EdgeAuthGuard', () => {
  const request = { headers: { authorization: 'Bearer valid-token' } };
  const context = {
    getHandler: vi.fn(),
    getClass: vi.fn(),
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  let guard: EdgeAuthGuard;
  let jwtValidation: { validateToken: ReturnType<typeof vi.fn> };
  let administrators: {
    findByExternalIdentityId: ReturnType<typeof vi.fn>;
    recordSuccessfulAccess: ReturnType<typeof vi.fn>;
    listActivePrivilegedPermissions: ReturnType<typeof vi.fn>;
  };
  let roles: {
    listActiveAssignmentsForAdministrator: ReturnType<typeof vi.fn>;
    listActiveGroupRoleIdsForAdministrator: ReturnType<typeof vi.fn>;
    findPermissionCodesByRoleIds: ReturnType<typeof vi.fn>;
  };
  let iam: {
    iamPolicyActiveList: ReturnType<typeof vi.fn>;
    serviceIdentityFindActiveByClientId: ReturnType<typeof vi.fn>;
    serviceIdentityRecordUse: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    jwtValidation = {
      validateToken: vi.fn().mockResolvedValue({ subjectId: 'subject-1' }),
    };
    administrators = {
      findByExternalIdentityId: vi.fn(),
      recordSuccessfulAccess: vi.fn().mockResolvedValue(undefined),
      listActivePrivilegedPermissions: vi.fn().mockResolvedValue([]),
    };
    roles = {
      listActiveAssignmentsForAdministrator: vi.fn().mockResolvedValue([]),
      listActiveGroupRoleIdsForAdministrator: vi.fn().mockResolvedValue([]),
      findPermissionCodesByRoleIds: vi.fn().mockResolvedValue([]),
    };
    iam = {
      iamPolicyActiveList: vi.fn().mockResolvedValue([]),
      serviceIdentityFindActiveByClientId: vi.fn().mockResolvedValue(null),
      serviceIdentityRecordUse: vi.fn().mockResolvedValue(undefined),
    };
    guard = new EdgeAuthGuard(
      {
        getAllAndOverride: vi.fn().mockReturnValue(false),
      } as unknown as Reflector,
      jwtValidation as unknown as EdgeJwtValidationService,
      { set: vi.fn() } as unknown as EdgeContextService,
      administrators as unknown as AdministratorRepositoryPort,
      roles as unknown as RoleRepositoryPort,
      iam as unknown as IamAdvancedRepositoryPort,
    );
  });

  it('keeps database lookup failures out of the invalid-token response', async () => {
    const databaseError = Object.assign(
      new Error('relation "edge_administrators" does not exist'),
      {
        code: '42P01',
      },
    );
    administrators.findByExternalIdentityId.mockRejectedValue(databaseError);

    await expect(guard.canActivate(context)).rejects.toBe(databaseError);
  });

  it('returns unauthorized when token validation fails', async () => {
    jwtValidation.validateToken.mockRejectedValue(new Error('JWT expired'));

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(administrators.findByExternalIdentityId).not.toHaveBeenCalled();
  });

  it('distinguishes a valid Keycloak identity without an Edge administrator', async () => {
    administrators.findByExternalIdentityId.mockResolvedValue(null);

    let thrown: unknown;
    try {
      await guard.canActivate(context);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(ForbiddenException);
    expect((thrown as ForbiddenException).getStatus()).toBe(403);
    expect((thrown as ForbiddenException).getResponse()).toMatchObject({
      message:
        'No Edge administrator is provisioned for this Keycloak identity',
      statusCode: 403,
    });
  });

  it('distinguishes an inactive Edge administrator from an expired token', async () => {
    administrators.findByExternalIdentityId.mockResolvedValue({
      status: 'SUSPENDED',
    });

    let thrown: unknown;
    try {
      await guard.canActivate(context);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(ForbiddenException);
    expect((thrown as ForbiddenException).getStatus()).toBe(403);
    expect((thrown as ForbiddenException).getResponse()).toMatchObject({
      message: 'Edge administrator account is suspended',
      statusCode: 403,
    });
  });

  it('records a throttled successful-access timestamp for an active identity', async () => {
    administrators.findByExternalIdentityId.mockResolvedValue({
      id: 'administrator-1',
      status: 'ACTIVE',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(administrators.recordSuccessfulAccess).toHaveBeenCalledTimes(1);
    expect(administrators.recordSuccessfulAccess).toHaveBeenCalledWith(
      'administrator-1',
      expect.any(Date),
    );
  });

  it('merges active temporary privileges into the Edge effective permissions', async () => {
    administrators.findByExternalIdentityId.mockResolvedValue({
      id: 'administrator-1',
      email: 'admin@example.com',
      status: 'ACTIVE',
    });
    administrators.listActivePrivilegedPermissions.mockResolvedValue([
      'platform:administrators:deactivate',
    ]);
    roles.listActiveAssignmentsForAdministrator.mockResolvedValue([]);
    roles.findPermissionCodesByRoleIds.mockResolvedValue([]);
    const edgeContext = {
      set: vi.fn(),
    };
    guard = new EdgeAuthGuard(
      {
        getAllAndOverride: vi.fn().mockReturnValue(false),
      } as unknown as Reflector,
      jwtValidation as unknown as EdgeJwtValidationService,
      edgeContext as unknown as EdgeContextService,
      administrators as unknown as AdministratorRepositoryPort,
      roles as unknown as RoleRepositoryPort,
      iam as unknown as IamAdvancedRepositoryPort,
    );

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(edgeContext.set).toHaveBeenCalledWith(
      expect.objectContaining({
        permissions: ['platform:administrators:deactivate'],
      }),
    );
  });

  it('resolves permissions inherited from active administrator groups', async () => {
    administrators.findByExternalIdentityId.mockResolvedValue({
      id: 'administrator-1',
      email: 'admin@example.com',
      status: 'ACTIVE',
    });
    roles.listActiveGroupRoleIdsForAdministrator.mockResolvedValue([
      'group-role-1',
    ]);
    roles.findPermissionCodesByRoleIds.mockResolvedValue([
      'security:sessions:read',
    ]);
    const edgeContext = { set: vi.fn() };
    guard = new EdgeAuthGuard(
      {
        getAllAndOverride: vi.fn().mockReturnValue(false),
      } as unknown as Reflector,
      jwtValidation as unknown as EdgeJwtValidationService,
      edgeContext as unknown as EdgeContextService,
      administrators as unknown as AdministratorRepositoryPort,
      roles as unknown as RoleRepositoryPort,
      iam as unknown as IamAdvancedRepositoryPort,
    );

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(roles.findPermissionCodesByRoleIds).toHaveBeenCalledWith([
      'group-role-1',
    ]);
    expect(edgeContext.set).toHaveBeenCalledWith(
      expect.objectContaining({ permissions: ['security:sessions:read'] }),
    );
  });

  it('enforces the active baseline session age and MFA requirements', async () => {
    iam.iamPolicyActiveList.mockResolvedValue([
      {
        code: EDGE_SECURITY_BASELINE_POLICY_CODE,
        policy_data: {
          schemaVersion: 1,
          mfaRequired: true,
          maxSessionAgeMinutes: 60,
          privilegedAccessApprovalRequired: true,
          separationOfDutiesRequired: true,
        },
      },
    ]);
    jwtValidation.validateToken.mockResolvedValue({
      subjectId: 'subject-1',
      tokenIssuedAt: Math.floor(Date.now() / 1000),
      authenticationMethods: [],
    });

    await expect(guard.canActivate(context)).rejects.toMatchObject({
      message: 'Multi-factor authentication is required',
    });
    expect(administrators.findByExternalIdentityId).not.toHaveBeenCalled();

    jwtValidation.validateToken.mockResolvedValue({
      subjectId: 'subject-1',
      tokenIssuedAt: Math.floor(Date.now() / 1000) - 61 * 60,
      authenticationMethods: ['otp'],
    });
    await expect(guard.canActivate(context)).rejects.toMatchObject({
      message: 'Edge session has exceeded the approved maximum age',
    });
  });

  it('authenticates service clients only on explicitly marked workflow worker routes', async () => {
    const handler = vi.fn();
    const controller = vi.fn();
    const reflector = {
      getAllAndOverride: vi.fn((key: string) => {
        if (key === 'isPublic') return false;
        if (key === 'edgePermissions') return ['platform:workflow:worker'];
        if (key === 'requireEdgeServiceIdentity') return true;
        return undefined;
      }),
    };
    const edgeContext = { set: vi.fn() };
    iam.serviceIdentityFindActiveByClientId.mockResolvedValue({
      id: 'service-1',
      permissionCodes: ['platform:workflow:worker'],
      resourceScopes: ['noop:checkpoint'],
    });
    jwtValidation.validateToken.mockResolvedValue({
      subjectId: 'keycloak-service-account',
      clientId: 'BATCH_WORKER',
      tokenIssuedAt: Math.floor(Date.now() / 1000),
      authenticationMethods: [],
    });
    const serviceGuard = new EdgeAuthGuard(
      reflector as never,
      jwtValidation as never,
      edgeContext as never,
      administrators as never,
      roles as never,
      iam as never,
    );
    const serviceContext = {
      getHandler: () => handler,
      getClass: () => controller,
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    await expect(serviceGuard.canActivate(serviceContext)).resolves.toBe(true);
    expect(administrators.findByExternalIdentityId).not.toHaveBeenCalled();
    expect(iam.serviceIdentityRecordUse).toHaveBeenCalledWith(
      'service-1',
      expect.any(Date),
    );
    expect(edgeContext.set).toHaveBeenCalledWith(
      expect.objectContaining({
        identityType: 'SERVICE',
        serviceIdentityId: 'service-1',
        serviceResourceScopes: ['noop:checkpoint'],
        permissions: ['platform:workflow:worker'],
      }),
    );
  });

  it('rejects service tokens outside explicitly marked worker routes', async () => {
    const reflector = {
      getAllAndOverride: vi.fn((key: string) => {
        if (key === 'isPublic') return false;
        if (key === 'edgePermissions') return ['audit:read'];
        if (key === 'requireEdgeServiceIdentity') return false;
        return undefined;
      }),
    };
    iam.serviceIdentityFindActiveByClientId.mockResolvedValue({
      id: 'service-1',
      permissionCodes: ['platform:workflow:worker'],
      resourceScopes: ['noop:checkpoint'],
    });
    jwtValidation.validateToken.mockResolvedValue({
      subjectId: 'keycloak-service-account',
      clientId: 'BATCH_WORKER',
      tokenIssuedAt: Math.floor(Date.now() / 1000),
      authenticationMethods: [],
    });
    const serviceGuard = new EdgeAuthGuard(
      reflector as never,
      jwtValidation as never,
      { set: vi.fn() } as never,
      administrators as never,
      roles as never,
      iam as never,
    );

    await expect(serviceGuard.canActivate(context)).rejects.toMatchObject({
      message: 'Service identities are not authorized for this Edge route',
    });
    expect(administrators.findByExternalIdentityId).not.toHaveBeenCalled();
  });

  it('enforces Edge step-up metadata after JWT validation', async () => {
    jwtValidation.validateToken.mockResolvedValue({
      subjectId: 'subject-1',
      tokenIssuedAt: Math.floor(Date.now() / 1000),
      authenticationMethods: ['otp'],
      authenticationAcr: null,
    });
    const reflector = {
      getAllAndOverride: vi.fn((key: string) => {
        if (key === 'isPublic') return false;
        if (key === 'requireStepUp') return '1';
        return undefined;
      }),
    };
    const stepUpGuard = new EdgeAuthGuard(
      reflector as never,
      jwtValidation as never,
      { set: vi.fn() } as never,
      administrators as never,
      roles as never,
      iam as never,
    );

    await expect(stepUpGuard.canActivate(context)).rejects.toMatchObject({
      message: 'Step-up authentication required',
    });
    expect(administrators.findByExternalIdentityId).not.toHaveBeenCalled();
  });
});
