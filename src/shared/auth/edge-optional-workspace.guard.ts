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
import { IS_PUBLIC_KEY } from './decorators.js';
import { EdgeContextService } from './edge-context.service.js';
import { WORKSPACE_SESSION_REPOSITORY_PORT } from '../../modules/edge/domain/ports/workspace-session-repository.port.js';
import type { WorkspaceSessionRepositoryPort } from '../../modules/edge/domain/ports/workspace-session-repository.port.js';
import { ADMINISTRATOR_REPOSITORY_PORT } from '../../modules/edge/domain/ports/administrator-repository.port.js';
import type { AdministratorRepositoryPort } from '../../modules/edge/domain/ports/administrator-repository.port.js';
import { MEMBERSHIP_REPOSITORY_PORT } from '../../modules/edge/domain/ports/membership-repository.port.js';
import type { MembershipRepositoryPort } from '../../modules/edge/domain/ports/membership-repository.port.js';
import { VERTICAL_REPOSITORY_PORT } from '../../modules/edge/domain/ports/vertical-repository.port.js';
import type { VerticalRepositoryPort } from '../../modules/edge/domain/ports/vertical-repository.port.js';
import {
  assertWorkspaceSessionValid,
  hashWorkspaceSessionToken,
} from '../../modules/edge/domain/session/workspace-session.entity.js';
import { ROLE_REPOSITORY_PORT } from '../../modules/edge/domain/ports/role-repository.port.js';
import type { RoleRepositoryPort } from '../../modules/edge/domain/ports/role-repository.port.js';
import { EdgeMetricsService } from '../observability/edge-metrics.service.js';

/**
 * When `x-edge-workspace-session` is present, enrich Edge context with that
 * vertical's permissions (GLOBAL assignments + this vertical only — never other
 * verticals; see `listActiveAssignmentsForAdministrator(admin, verticalId)`).
 * When absent, leave the global EdgeAuthGuard context unchanged.
 *
 * Used by hybrid APIs (e.g. runtime-status) that serve both Global Console and
 * Vertical Workspaces (UX00-PER-004 / UX-01 D-10).
 */
@Injectable()
export class EdgeOptionalWorkspaceGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly edgeContext: EdgeContextService,
    private readonly edgeMetrics: EdgeMetricsService,
    @Inject(WORKSPACE_SESSION_REPOSITORY_PORT)
    private readonly sessions: WorkspaceSessionRepositoryPort,
    @Inject(ADMINISTRATOR_REPOSITORY_PORT)
    private readonly administrators: AdministratorRepositoryPort,
    @Inject(MEMBERSHIP_REPOSITORY_PORT)
    private readonly memberships: MembershipRepositoryPort,
    @Inject(VERTICAL_REPOSITORY_PORT)
    private readonly verticals: VerticalRepositoryPort,
    @Inject(ROLE_REPOSITORY_PORT)
    private readonly roles: RoleRepositoryPort,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const raw =
      (request.headers['x-edge-workspace-session'] as string | undefined) ??
      (request.headers['x-workspace-session'] as string | undefined);
    if (!raw?.trim()) return true;

    const session = await this.sessions.findByTokenHash(
      hashWorkspaceSessionToken(raw),
    );
    if (!session) {
      this.edgeMetrics.recordInvalidWorkspaceContext();
      throw new UnauthorizedException('Invalid Edge workspace session');
    }

    const edgeCtx = this.edgeContext.get();
    if (!edgeCtx.administratorId) {
      throw new UnauthorizedException('Edge administrator context required');
    }

    // Read together, used only once the session is proven valid below.
    // Roles: GLOBAL (scope_vertical_id NULL) + this vertical only — never other verticals.
    const [administrator, membership, vertical, assignments, groupRoles] =
      await Promise.all([
        this.administrators.findById(edgeCtx.administratorId),
        this.memberships.findById(session.membershipId),
        this.verticals.findById(session.verticalId),
        this.roles.listActiveAssignmentsForAdministrator(
          edgeCtx.administratorId,
          session.verticalId,
        ),
        this.roles.listActiveGroupRoleIdsForAdministrator?.(
          edgeCtx.administratorId,
        ),
      ]);

    if (!administrator || !membership || !vertical) {
      throw new UnauthorizedException(
        'Workspace session references missing entities',
      );
    }

    try {
      assertWorkspaceSessionValid({
        session,
        administrator,
        membership,
        vertical,
      });
    } catch {
      this.edgeMetrics.recordInvalidWorkspaceContext();
      throw new ForbiddenException(
        'Workspace session is not valid for the current context',
      );
    }

    if (session.administratorId !== edgeCtx.administratorId) {
      throw new ForbiddenException(
        'Workspace session does not belong to the authenticated admin',
      );
    }

    const userAgent = request.headers['user-agent'];
    const roleIds = [
      ...new Set([...assignments.map((a) => a.roleId), ...(groupRoles ?? [])]),
    ];
    const [permissions] = await Promise.all([
      roleIds.length ? this.roles.findPermissionCodesByRoleIds(roleIds) : [],
      this.sessions.recordActivity(session.id, {
        ipAddress: request.ip?.slice(0, 64) ?? null,
        userAgent:
          typeof userAgent === 'string'
            ? userAgent
                .replace(/[\u0000-\u001f\u007f]/g, ' ')
                .trim()
                .slice(0, 1024)
            : null,
      }),
    ]);
    const effectivePermissions = [
      ...new Set([...edgeCtx.permissions, ...permissions]),
    ];

    this.edgeContext.set({
      workspaceSessionId: session.id,
      verticalId: vertical.id,
      membershipId: membership.id,
      permissions: effectivePermissions,
      globalPermissions: edgeCtx.permissions,
    });

    return true;
  }
}
