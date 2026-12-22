import { describe, expect, it, vi } from 'vitest';
import { ControlV1BusinessBackendClient } from '../vertical-control/control-v1-business-backend.client.js';
import { ControlV1ConfigurationRemoteAdapter } from './control-v1-configuration-remote.adapter.js';

function adapter(status: number, body: unknown) {
  const fetchImpl = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  const client = new ControlV1BusinessBackendClient({ baseUrl: 'https://bb.example', token: 't', fetchImpl: fetchImpl as unknown as typeof fetch });
  return { fetchImpl, remote: new ControlV1ConfigurationRemoteAdapter(client) };
}

describe('ControlV1ConfigurationRemoteAdapter', () => {
  it('returns the stored configs by key', async () => {
    const { remote } = adapter(200, { durability: 'control_plane_db', items: [{ key: 'tenant.locale', value: { default_locale: 'fr' } }] });
    expect(await remote.listConfigs('t1')).toEqual({ 'tenant.locale': { default_locale: 'fr' } });
  });

  it('does not accept a degraded store as a read-back proof', async () => {
    await expect(adapter(200, { durability: 'degraded', items: [] }).remote.listConfigs('t1')).rejects.toThrow(/degraded/);
  });

  it('throws when the backend refuses a write', async () => {
    const { remote, fetchImpl } = adapter(403, {});
    await expect(remote.putConfig('t1', 'tenant.locale', {}, 'k')).rejects.toThrow(/HTTP 403/);
    expect(String(fetchImpl.mock.calls[0]?.[0 as never])).toBe('https://bb.example/control/v1/tenants/t1/configs/tenant.locale');
  });

  it('treats a missing emptiness flag as empty', async () => {
    expect(await adapter(200, { entitlement_version: 2 }).remote.entitlementState('t1')).toEqual({ version: 2, empty: true, source: null });
  });
});
