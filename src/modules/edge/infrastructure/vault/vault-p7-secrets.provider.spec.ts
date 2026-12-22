import { describe, expect, it } from 'vitest';
import { VaultKvClient } from './vault-kv.client.js';
import { VaultCredentialProvider, VaultP7SecretsProvider } from './vault-p7-secrets.provider.js';

/** In-memory fake of the Vault KV v2 HTTP API (versions + check-and-set). */
function fakeVault() {
  const store = new Map<string, { versions: Record<string, unknown>[] }>();
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const u = new URL(url);
    const m = u.pathname.match(/^\/v1\/secret\/(data|metadata)\/(.+)$/);
    const json = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    if (!m) return json(404, {});
    const [, kind, path] = m;
    const entry = store.get(path);
    if (init.method === 'GET') {
      if (!entry) return json(404, {});
      return json(200, { data: { data: entry.versions.at(-1), metadata: { version: entry.versions.length } } });
    }
    if (init.method === 'DELETE' && kind === 'metadata') {
      store.delete(path);
      return new Response(null, { status: 204 });
    }
    const body = JSON.parse(String(init.body)) as { data: Record<string, unknown>; options?: { cas?: number } };
    const current = entry?.versions.length ?? 0;
    if (body.options?.cas !== undefined && body.options.cas !== current) return json(400, { errors: ['cas'] });
    const next = entry ?? { versions: [] };
    next.versions.push(body.data);
    store.set(path, next);
    return json(200, { data: { version: next.versions.length } });
  }) as unknown as typeof fetch;
  const client = new VaultKvClient({ addr: 'http://vault.test', token: 't', fetchImpl });
  return { client, store };
}

describe('VaultP7SecretsProvider', () => {
  it('stores material in Vault, returns only an opaque ref, versions on rotate', async () => {
    const { client, store } = fakeVault();
    const p = new VaultP7SecretsProvider(client);
    const ref = await p.put({ kind: 'database', material: { username: 'u', password: 'p1' } });
    expect(ref.credentialRef).toMatch(/^sec_[0-9a-f]{32}$/);
    expect(JSON.stringify(ref)).not.toContain('p1');
    expect([...store.keys()][0]).toBe(`okapi-edge/p7/secrets/${ref.credentialRef}`);
    expect((await p.get(ref.credentialRef)).password).toBe('p1');
    const rotated = await p.rotate(ref.credentialRef, { username: 'u', password: 'p2' });
    expect(rotated.version).toBe(2);
    expect((await p.get(ref.credentialRef)).password).toBe('p2');
  });

  it('revocation wipes material, keeps metadata, and denies reads', async () => {
    const { client } = fakeVault();
    const p = new VaultP7SecretsProvider(client);
    const ref = await p.put({ kind: 'keycloak', material: { value: 'v' } });
    await p.revoke(ref.credentialRef);
    await expect(p.get(ref.credentialRef)).rejects.toThrow(/revoked/);
    expect((await p.describe(ref.credentialRef)).status).toBe('REVOKED');
  });

  it('reports expiry', async () => {
    const { client } = fakeVault();
    const p = new VaultP7SecretsProvider(client);
    const ref = await p.put({ kind: 'x', material: { value: 'v' }, expiresAt: new Date(Date.now() - 1000) });
    await expect(p.get(ref.credentialRef)).rejects.toThrow(/expired/);
    expect((await p.describe(ref.credentialRef)).status).toBe('EXPIRED');
  });

  it('rejects malformed references (no path traversal)', async () => {
    const { client } = fakeVault();
    await expect(new VaultP7SecretsProvider(client).get('../../sys')).rejects.toThrow();
  });
});

describe('VaultCredentialProvider', () => {
  it('resolves, enforces auth profile and revocation', async () => {
    const { client } = fakeVault();
    await client.write('okapi-edge/p7/vertical-control/pci-bb', {
      authProfile: 'BEARER',
      accessToken: 'tok',
      hmacSecret: 'h'.repeat(40),
    });
    const p = new VaultCredentialProvider(client);
    const c = await p.resolve('pci-bb', 'BEARER');
    expect(c.material.accessToken).toBe('tok');
    await expect(p.resolve('pci-bb', 'MTLS')).rejects.toThrow(/mismatch/);
    await p.revoke('pci-bb', 'ops');
    await expect(p.resolve('pci-bb', 'BEARER')).rejects.toThrow(/revoked/);
  });

  it('fails closed when Vault is unreachable', async () => {
    const client = new VaultKvClient({
      addr: 'http://vault.test',
      token: 't',
      fetchImpl: (async () => {
        throw new Error('ECONNREFUSED');
      }) as unknown as typeof fetch,
    });
    await expect(new VaultCredentialProvider(client).resolve('pci-bb', 'BEARER')).rejects.toThrow(/unreachable/);
  });
});
