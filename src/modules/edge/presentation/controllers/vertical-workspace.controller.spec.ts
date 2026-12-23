import { describe, expect, it, vi } from 'vitest';
import type { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import type { VerticalWorkspaceService } from '../../application/vertical-workspace/vertical-workspace.service.js';
import { EdgeVerticalWorkspaceController } from './vertical-workspace.controller.js';

const right = (a: string) => `platform:vertical_workspace:${a}`;

/** A person in the workspace of `pharmacy`, with the rights of that workspace and global ones. */
function open(workspaceRights: string[], globalRights: string[] = []) {
  const service = {
    list: vi
      .fn()
      .mockResolvedValue([
        { verticalId: 'pharmacy' },
        { verticalId: 'restaurant' },
      ]),
    overview: vi.fn().mockResolvedValue({}),
    saveDraft: vi.fn(),
    publish: vi.fn(),
    updateMedia: vi.fn(),
  };
  const context = {
    getOrThrow: () => ({
      administratorId: 'me',
      verticalId: 'pharmacy',
      permissions: [...workspaceRights, ...globalRights].map(right),
      globalPermissions: globalRights.map(right),
    }),
  };
  const controller = new EdgeVerticalWorkspaceController(
    service as unknown as VerticalWorkspaceService,
    context as unknown as EdgeContextService,
    {} as never,
    {} as never,
  );
  return { service, controller };
}

describe('rights per vertical', () => {
  it('a right held in one vertical opens no other', async () => {
    const { controller, service } = open(['read', 'content', 'publish']);
    await controller.overview('pharmacy');
    await expect(controller.overview('restaurant')).rejects.toThrow(
      'cette verticale',
    );
    await expect(
      controller.publish('restaurant', 'page', 'home', { revision: 1 }),
    ).rejects.toThrow('cette verticale');
    expect(service.publish).not.toHaveBeenCalled();
  });

  it('lists only the vertical of the person, all of them with a global right', async () => {
    expect((await open(['read']).controller.list()).data).toEqual([
      { verticalId: 'pharmacy' },
    ]);
    expect((await open([], ['read']).controller.list()).data).toHaveLength(2);
  });

  it('separates the domains: a writer changes neither the settings nor the publication', async () => {
    const { controller, service } = open(['read', 'content']);
    const body = { revision: 1, content: {} };
    await controller.saveDraft('pharmacy', 'PAGE', 'home', body);
    await expect(
      controller.saveDraft('pharmacy', 'SETTINGS', 'settings', body),
    ).rejects.toThrow('cette verticale');
    await expect(
      controller.publish('pharmacy', 'PAGE', 'home', body),
    ).rejects.toThrow();
    expect(service.saveDraft).toHaveBeenCalledOnce();
  });

  it('only an approver certifies the rights of a visual', async () => {
    const { controller } = open(['read', 'media']);
    await controller.updateMedia('pharmacy', 'm', { rights: 'Studio' });
    await expect(
      controller.updateMedia('pharmacy', 'm', { verified: true }),
    ).rejects.toThrow();
  });
});
