import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import {
  EDGE_PERMISSIONS_KEY,
  IS_PUBLIC_KEY,
  REQUIRE_EDGE_SERVICE_IDENTITY_KEY,
  REQUIRE_STEP_UP_KEY,
} from './decorators.js';
import { EdgeJwtValidationService } from './edge-jwt-validation.service.js';
import { EdgeContextService } from './edge-context.service.js';
import { ADMINISTRATOR_REPOSITORY_PORT } from '../../modules/edge/domain/ports/administrator-repository.port.js';
import type { AdministratorRepositoryPort } from '../../modules/edge/domain/ports/administrator-repository.port.js';
import { isAdministratorAuthenticatable } from '../../modules/edge/domain/administrator/platform-administrator.entity.js';
import { ROLE_REPOSITORY_PORT } from '../../modules/edge/domain/ports/role-repository.port.js';
import type { RoleRepositoryPort } from '../../modules/edge/domain/ports/role-repository.port.js';
import { IAM_ADVANCED_REPOSITORY_PORT } from '../../modules/edge/domain/ports/iam-advanced-repository.port.js';
import type { IamAdvancedRepositoryPort } from '../../modules/edge/domain/ports/iam-advanced-repository.port.js';
import {
  EDGE_SECURITY_BASELINE_POLICY_CODE,
  parseEdgeSecurityBaselinePolicy,
} from '../../modules/edge/application/iam-governance/edge-security-baseline.policy.js';
import { DomainError } from '../../core/domain/errors/domain-error.js';

@Injectable()
export class EdgeAuthGuard implements CanActivate {
  private readonly lastAccessRecordedAt = new Map<string, number>();

  constructor(
    private readonly reflector: Reflector,
    private readonly jwtValidation: EdgeJwtValidationService,
    private readonly edgeContext: EdgeContextService,
    @Inject(ADMINISTRATOR_REPOSITORY_PORT)
    private readonly administrators: AdministratorRepositoryPort,
    @Inject(ROLE_REPOSITORY_PORT)
    private readonly roles: RoleRepositoryPort,
    @Inject(IAM_ADVANCED_REPOSITORY_PORT)
    private readonly iam: IamAdvancedRepositoryPort,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }

    let user: Awaited<ReturnType<EdgeJwtValidationService['validateToken']>>;
    try {
      user = await this.jwtValidation.validateToken(token);
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        const reason = error instanceof Error ? error.message : String(error);
        console.warn(`[EdgeAuthGuard] token rejected: ${reason}`);
      }
      throw new UnauthorizedException('Invalid or expired Edge token');
    }

    // Independent reads run together: this guard precedes every request of the console.
    const [serviceIdentity, activePolicies] = await Promise.all([
      user.clientId
        ? this.iam.serviceIdentityFindActiveByClientId(user.clientId)
        : null,
      this.iam.iamPolicyActiveList(),
    ]);
    this.enforceActiveSecurityBaseline(
      user,
      Boolean(serviceIdentity),
      activePolicies,
    );
    if (serviceIdentity) {
      this.assertServiceRouteAuthorized(context);
      if (
        serviceIdentity.permissionCodes.length !== 1 ||
        serviceIdentity.permissionCodes[0] !== 'platform:workflow:worker' ||
        serviceIdentity.resourceScopes.length === 0
      ) {
        throw new ForbiddenException(
          'Service identity has no approved workflow worker scope',
        );
      }
      const request = context
        .switchToHttp()
        .getRequest<Request & { edgeUser?: unknown }>();
      (request as Request & { edgeUser: unknown }).edgeUser = user;
      await this.iam.serviceIdentityRecordUse(serviceIdentity.id, new Date());
      this.edgeContext.set({
        identityType: 'SERVICE',
        administratorId: null,
        serviceIdentityId: serviceIdentity.id,
        serviceResourceScopes: serviceIdentity.resourceScopes,
        subjectId: user.subjectId,
        email: null,
        permissions: serviceIdentity.permissionCodes,
        workspaceSessionId: null,
        verticalId: null,
        membershipId: null,
        authenticationAcr: user.authenticationAcr,
        tokenId: user.tokenId,
      });
      return true;
    }

    this.assertStepUp(context, user.authenticationAcr);
    const administrator = await this.administrators.findByExternalIdentityId(
      user.subjectId,
    );
    if (!administrator) {
      throw new ForbiddenException(
        'No Edge administrator is provisioned for this Keycloak identity',
      );
    }
    if (!isAdministratorAuthenticatable(administrator.status)) {
      throw new ForbiddenException(
        `Edge administrator account is ${administrator.status.toLowerCase()}`,
      );
    }
    if (
      administrator.accountExpiresAt &&
      administrator.accountExpiresAt.getTime() <= Date.now()
    ) {
      throw new ForbiddenException('Edge administrator account is expired');
    }

    // Global roles only — vertical permissions resolve in EdgeWorkspaceGuard (ADR-005/006).
    const [assignments, groupRoles, privileged] = await Promise.all([
      this.roles.listActiveAssignmentsForAdministrator(administrator.id, null),
      this.roles.listActiveGroupRoleIdsForAdministrator?.(administrator.id),
      this.administrators.listActivePrivilegedPermissions?.(administrator.id),
      this.recordSuccessfulAccess(administrator.id),
    ]);
    const groupRoleIds = groupRoles ?? [];
    const roleIds = [
      ...new Set([...assignments.map((a) => a.roleId), ...groupRoleIds]),
    ];
    const permissions = roleIds.length
      ? await this.roles.findPermissionCodesByRoleIds(roleIds)
      : [];
    const privilegedPermissions = privileged ?? [];
    const effectivePermissions = [
      ...new Set([...permissions, ...privilegedPermissions]),
    ];

    (request as Request & { edgeUser: unknown }).edgeUser = user;

    this.edgeContext.set({
      identityType: 'HUMAN',
      administratorId: administrator.id,
      serviceIdentityId: null,
      serviceResourceScopes: [],
      subjectId: user.subjectId,
      email: administrator.email,
      permissions: effectivePermissions,
      workspaceSessionId: null,
      verticalId: null,
      membershipId: null,
      authenticationAcr: user.authenticationAcr,
      tokenId: user.tokenId,
    });

    return true;
  }

  private enforceActiveSecurityBaseline(
    user: Awaited<ReturnType<EdgeJwtValidationService['validateToken']>>,
    serviceIdentity: boolean,
    activePolicies: Awaited<
      ReturnType<IamAdvancedRepositoryPort['iamPolicyActiveList']>
    >,
  ): void {
    const baseline = activePolicies.find(
      (policy) => policy.code === EDGE_SECURITY_BASELINE_POLICY_CODE,
    );
    if (!baseline) return;
    if (
      !baseline.policy_data ||
      typeof baseline.policy_data !== 'object' ||
      Array.isArray(baseline.policy_data)
    ) {
      throw new ForbiddenException('Active Edge security baseline is invalid');
    }
    let policy;
    try {
      policy = parseEdgeSecurityBaselinePolicy(
        baseline.policy_data as Record<string, unknown>,
      );
    } catch (error) {
      if (error instanceof DomainError)
        throw new ForbiddenException(
          'Active Edge security baseline is invalid',
        );
      throw error;
    }
    const now = Math.floor(Date.now() / 1000);
    if (
      user.tokenIssuedAt > now + 60 ||
      now - user.tokenIssuedAt > policy.maxSessionAgeMinutes * 60
    ) {
      throw new ForbiddenException(
        'Edge session has exceeded the approved maximum age',
      );
    }
    const mfaMethods = new Set(['otp', 'mfa', 'hwk', 'webauthn']);
    if (
      policy.mfaRequired &&
      !serviceIdentity &&
      !user.authenticationMethods.some((method) =>
        mfaMethods.has(method.toLowerCase()),
      )
    ) {
      throw new ForbiddenException('Multi-factor authentication is required');
    }
  }

  private assertStepUp(
    context: ExecutionContext,
    authenticationAcr: string | null,
  ): void {
    const requiredAcr = this.reflector.getAllAndOverride<string | undefined>(
      REQUIRE_STEP_UP_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredAcr) return;
    if (parseAcrLevel(authenticationAcr) < parseAcrLevel(requiredAcr)) {
      throw new ForbiddenException('Step-up authentication required');
    }
  }

  private assertServiceRouteAuthorized(context: ExecutionContext): void {
    const required = this.reflector.getAllAndOverride<string[]>(
      EDGE_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    const serviceRoute = this.reflector.getAllAndOverride<boolean>(
      REQUIRE_EDGE_SERVICE_IDENTITY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (
      !serviceRoute ||
      required?.length !== 1 ||
      required[0] !== 'platform:workflow:worker'
    ) {
      throw new ForbiddenException(
        'Service identities are not authorized for this Edge route',
      );
    }
  }

  private extractBearerToken(request: Request): string | null {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) return null;
    return header.slice(7);
  }

  private async recordSuccessfulAccess(administratorId: string): Promise<void> {
    const now = Date.now();
    const previous = this.lastAccessRecordedAt.get(administratorId);
    if (previous !== undefined && now - previous < 5 * 60 * 1000) return;

    this.lastAccessRecordedAt.delete(administratorId);
    this.lastAccessRecordedAt.set(administratorId, now);
    if (this.lastAccessRecordedAt.size > 10_000) {
      for (const [id, recordedAt] of this.lastAccessRecordedAt) {
        if (now - recordedAt >= 5 * 60 * 1000) {
          this.lastAccessRecordedAt.delete(id);
        }
      }
      while (this.lastAccessRecordedAt.size > 10_000) {
        const oldestId = this.lastAccessRecordedAt.keys().next().value;
        if (oldestId === undefined) break;
        this.lastAccessRecordedAt.delete(oldestId);
      }
    }

    try {
      await this.administrators.recordSuccessfulAccess(
        administratorId,
        new Date(now),
      );
    } catch (error) {
      if (this.lastAccessRecordedAt.get(administratorId) === now) {
        this.lastAccessRecordedAt.delete(administratorId);
      }
      throw error;
    }
  }
}

function parseAcrLevel(acr: string | null): number {
  if (!acr) return 0;
  if (acr === '1' || acr.includes('loa2') || acr.includes('phr')) return 1;
  const numeric = Number(acr);
  return Number.isFinite(numeric) ? numeric : 0;
}
