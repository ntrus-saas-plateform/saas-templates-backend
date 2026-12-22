import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import { SiteAssetStorage } from './site-asset-storage.js';

describe('SiteAssetStorage', () => {
  let root: string;
  let storage: SiteAssetStorage;
  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'site-assets-'));
    vi.spyOn(process, 'cwd').mockReturnValue(root);
    storage = new SiteAssetStorage({ STORAGE_PROVIDER: 'local' } as unknown as EnvironmentConfig);
  });
  afterAll(async () => {
    vi.restoreAllMocks();
    await rm(root, { recursive: true, force: true });
  });

  it('reads back what it stored, in a nested folder', async () => {
    const { storageKey } = await storage.upload(Buffer.from('x'), {
      filename: 'a.png',
      mimeType: 'image/png',
      folder: 'verticals/pharmacy',
    });
    const file = await storage.read(storageKey);
    expect([file.body.toString(), file.contentType]).toEqual(['x', 'image/png']);
  });

  it.each(['site/../../.env', 'site/..\\..\\.env', 'site/C:/x', '.env', 'site/missing.png'])(
    'never serves %s',
    async (key) => {
      await expect(storage.read(key)).rejects.toThrow('Asset not found');
    },
  );
});
