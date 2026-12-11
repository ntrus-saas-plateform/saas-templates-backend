import 'reflect-metadata';
import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import {
  EMPTY_EDGE_CONTEXT,
  EdgeContextService,
  type EdgeContextData,
} from '../../../../shared/auth/edge-context.service.js';
import { EdgeVerticalsController } from './verticals.controller.js';

const VERTICAL_A = '11111111-1111-4111-8111-111111111111';
const VERTICAL_B = '22222222-2222-4222-8222-222222222222';

function buildController() {
  const edgeContext = new EdgeContextService();
  const getConfig = { execute: vi.fn().mockResolvedValue({ active: null, draft: null }) };
  const updateDraft = { execute: vi.fn().mockResolvedValue({ id: 'draft' }) };
  const validateConfig = { execute: vi.fn().mockResolvedValue({ id: 'validated' }) };
  const activateConfig = { execute: vi.fn().mockResolvedValue({ id: 'active' }) };
  const configHistory = { execute: vi.fn().mockResolvedValue([]) };
  const unused = {} as never;

  const controller = new EdgeVerticalsController(
    edgeContext,
    unused, unused, unused, unused, unused, unused, unused,
    unused, unused, unused, unused, unused, unused, unused,
    unused, unused,
    getConfig as never,
    updateDraft as never,
    validateConfig as never,
    activateConfig as never,
    configHistory as never,
  );

  return {
    controller,
    edgeContext,
    useCases: [getConfig, updateDraft, validateConfig, activateConfig, configHistory],
  };
}

function context(verticalId: string | null): EdgeContextData {
  return {
    ...EMPTY_EDGE_CONTEXT,
    identityType: 'HUMAN',
    administratorId: 'admin-1',
    subjectId: 'subject-1',
    permissions: ['workspace:configuration:read', 'workspace:configuration:update'],
    workspaceSessionId: verticalId ? 'session-1' : null,
    verticalId,
  };
}

type Call = (c: EdgeVerticalsController, id: string) => Promise<unknown>;

const workspaceRoutes: Array<[string, Call]> = [
  ['configuration', (c, id) => c.configuration(id)],
  ['updateConfigurationDraft', (c, id) => c.updateConfigurationDraft(id, { config: {} })],
  ['validateConfiguration', (c, id) => c.validateConfiguration(id)],
  ['activateConfiguration', (c, id) => c.activateConfiguration(id)],
];

describe('EdgeVerticalsController workspace configuration scope', () => {
  for (const [name, call] of workspaceRoutes) {
    it(`${name} rejects a session bound to another vertical`, async () => {
      const { controller, edgeContext, useCases } = buildController();
      await edgeContext.run(context(VERTICAL_A), async () => {
        await expect(call(controller, VERTICAL_B)).rejects.toBeInstanceOf(
          ForbiddenException,
        );
      });
      for (const uc of useCases) expect(uc.execute).not.toHaveBeenCalled();
    });

    it(`${name} rejects calls without a workspace session`, async () => {
      const { controller, edgeContext } = buildController();
      await edgeContext.run(context(null), async () => {
        await expect(call(controller, VERTICAL_A)).rejects.toBeInstanceOf(
          ForbiddenException,
        );
      });
    });

    it(`${name} allows the session's own vertical`, async () => {
      const { controller, edgeContext } = buildController();
      await edgeContext.run(context(VERTICAL_A), async () => {
        await expect(call(controller, VERTICAL_A)).resolves.toBeDefined();
      });
    });
  }

  describe('configurationHistory', () => {
    it('rejects a session bound to another vertical', async () => {
      const { controller, edgeContext, useCases } = buildController();
      await edgeContext.run(context(VERTICAL_A), async () => {
        await expect(
          controller.configurationHistory(VERTICAL_B),
        ).rejects.toBeInstanceOf(ForbiddenException);
      });
      expect(useCases[4].execute).not.toHaveBeenCalled();
    });

    it('allows the Global Console path without a workspace session', async () => {
      const { controller, edgeContext, useCases } = buildController();
      await edgeContext.run(context(null), async () => {
        await expect(
          controller.configurationHistory(VERTICAL_B),
        ).resolves.toEqual({ data: [] });
      });
      expect(useCases[4].execute).toHaveBeenCalledWith(VERTICAL_B);
    });
  });
});
