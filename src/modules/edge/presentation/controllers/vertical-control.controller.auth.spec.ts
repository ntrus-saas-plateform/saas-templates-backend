import 'reflect-metadata';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EDGE_PERMISSIONS_KEY, IS_PUBLIC_KEY } from '../../../../shared/auth/decorators.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeVerticalControlController } from './vertical-control.controller.js';

describe('EdgeVerticalControlController authz', () => {
  const cases: Array<{
    method: keyof EdgeVerticalControlController;
    permission: string;
  }> = [
    { method: 'listEndpoints', permission: 'platform:vertical_control:read' },
    { method: 'getEndpoint', permission: 'platform:vertical_control:read' },
    { method: 'createEndpoint', permission: 'platform:vertical_control:manage' },
    { method: 'patchEndpoint', permission: 'platform:vertical_control:manage' },
    { method: 'validate', permission: 'platform:vertical_control:validate' },
    { method: 'runHandshake', permission: 'platform:vertical_control:handshake' },
    { method: 'runDiscoverContract', permission: 'platform:vertical_control:discover' },
    { method: 'runDiscoverCapabilities', permission: 'platform:vertical_control:discover' },
    { method: 'runHealthCheck', permission: 'platform:vertical_control:health' },
    { method: 'quarantineEndpoint', permission: 'platform:vertical_control:quarantine' },
    { method: 'listEndpointContracts', permission: 'platform:vertical_control:read' },
    { method: 'listEndpointHealthChecks', permission: 'platform:vertical_control:read' },
    { method: 'listEndpointHistory', permission: 'platform:vertical_control:history:read' },
    { method: 'listEndpointExchanges', permission: 'platform:vertical_control:read' },
    { method: 'listCapabilities', permission: 'platform:vertical_control:read' },
    { method: 'listExchanges', permission: 'platform:vertical_control:read' },
    { method: 'listCredentials', permission: 'platform:vertical_control:read' },
    { method: 'getExchange', permission: 'platform:vertical_control:read' },
    { method: 'reconcileExchange', permission: 'platform:vertical_control:reconcile' },
    { method: 'ingestCallback', permission: 'platform:vertical_control:manage' },
  ];

  it.each(cases)('$method requires $permission', ({ method, permission }) => {
    const meta = Reflect.getMetadata(
      EDGE_PERMISSIONS_KEY,
      EdgeVerticalControlController.prototype[method],
    ) as string[] | undefined;
    expect(meta).toEqual([permission]);
  });

  describe('EdgePermissionGuard against vertical-control permissions', () => {
    const reflector = { getAllAndOverride: vi.fn() } as unknown as Reflector;
    const edgeContext = { get: vi.fn() };
    const edgeMetrics = { recordAuthorizationDenial: vi.fn() };
    let guard: EdgePermissionGuard;

    const createContext = () =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
      }) as never;

    beforeEach(() => {
      vi.clearAllMocks();
      guard = new EdgePermissionGuard(
        reflector,
        edgeContext as never,
        edgeMetrics as never,
      );
    });

    it('forbids manage without permission', () => {
      vi.mocked(reflector.getAllAndOverride).mockImplementation((key) => {
        if (key === IS_PUBLIC_KEY) return false;
        if (key === EDGE_PERMISSIONS_KEY) return ['platform:vertical_control:manage'];
        return undefined;
      });
      edgeContext.get.mockReturnValue({
        permissions: ['platform:vertical_control:read'],
      });
      expect(() => guard.canActivate(createContext())).toThrow(ForbiddenException);
    });

    it('allows handshake with matching permission', () => {
      vi.mocked(reflector.getAllAndOverride).mockImplementation((key) => {
        if (key === IS_PUBLIC_KEY) return false;
        if (key === EDGE_PERMISSIONS_KEY) return ['platform:vertical_control:handshake'];
        return undefined;
      });
      edgeContext.get.mockReturnValue({
        permissions: ['platform:vertical_control:handshake'],
      });
      expect(guard.canActivate(createContext())).toBe(true);
    });

    it('forbids quarantine without quarantine permission', () => {
      vi.mocked(reflector.getAllAndOverride).mockImplementation((key) => {
        if (key === IS_PUBLIC_KEY) return false;
        if (key === EDGE_PERMISSIONS_KEY) return ['platform:vertical_control:quarantine'];
        return undefined;
      });
      edgeContext.get.mockReturnValue({
        permissions: ['platform:vertical_control:read', 'platform:vertical_control:handshake'],
      });
      expect(() => guard.canActivate(createContext())).toThrow(ForbiddenException);
    });
  });
});
