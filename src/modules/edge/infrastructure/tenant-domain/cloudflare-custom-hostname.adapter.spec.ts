import { describe, expect, it, vi } from 'vitest';
import type { DomainError } from '../../../../core/domain/errors/domain-error.js';
import { CloudflareCustomHostnameAdapter } from './cloudflare-custom-hostname.adapter.js';

const result = {
  id: 'cf-1',
  hostname: 'erp.client.com',
  status: 'pending',
  ownership_verification: { type: 'txt', name: '_cf-custom-hostname.erp.client.com', value: 'own' },
  verification_errors: ['custom hostname does not CNAME to this zone.'],
  ssl: {
    status: 'pending_validation',
    validation_records: [{ txt_name: '_acme-challenge.erp.client.com', txt_value: 'dcv' }],
    validation_errors: [{ message: 'caa_error' }],
  },
};

function setup(answers: Array<{ status?: number; body?: unknown }>, configured = true) {
  const fetchImpl = vi.fn(async (_url: string, _init?: RequestInit) => {
    const a = answers.shift()!;
    return new Response(JSON.stringify(a.body ?? {}), { status: a.status ?? 200 });
  });
  const adapter = new CloudflareCustomHostnameAdapter({
    zoneId: configured ? 'zone' : undefined,
    cnameTarget: 'customers.okapi.app',
    tokenRef: 'sec_x',
    secrets: { get: async () => ({ token: 'cf-token-value' }) },
    fetchImpl: fetchImpl as never,
  });
  return { adapter, fetchImpl };
}

describe('CloudflareCustomHostnameAdapter', () => {
  it('creates the hostname and returns every record the customer must publish', async () => {
    const { adapter, fetchImpl } = setup([
      { body: { success: true, result: [] } },
      { status: 201, body: { success: true, result } },
    ]);
    const seen = await adapter.create('erp.client.com');
    expect(fetchImpl.mock.calls[1]![0]).toBe(
      'https://api.cloudflare.com/client/v4/zones/zone/custom_hostnames',
    );
    expect(JSON.parse(String(fetchImpl.mock.calls[1]![1]!.body))).toMatchObject({
      hostname: 'erp.client.com',
      ssl: { method: 'txt', type: 'dv' },
    });
    expect(seen.records.map((r) => [r.type, r.purpose, r.value])).toEqual([
      ['CNAME', 'ROUTING', 'customers.okapi.app'],
      ['TXT', 'OWNERSHIP', 'own'],
      ['TXT', 'CERTIFICATE', 'dcv'],
    ]);
    expect(seen).toMatchObject({ hostnameStatus: 'pending', tlsStatus: 'pending_validation' });
    expect(seen.errors).toHaveLength(2);
  });

  it('adopts the existing hostname, matched exactly', async () => {
    const { adapter, fetchImpl } = setup([
      {
        body: {
          success: true,
          result: [{ ...result, id: 'other', hostname: 'x.erp.client.com' }, result],
        },
      },
    ]);
    expect((await adapter.create('erp.client.com')).id).toBe('cf-1');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('treats an unknown id as already deleted', async () => {
    const { adapter } = setup([{ status: 404 }, { status: 404 }]);
    expect(await adapter.get('x')).toBeNull();
    await expect(adapter.remove('x')).resolves.toBeUndefined();
  });

  it('separates a refusal from an outage, and never leaks the token', async () => {
    const refused = {
      status: 400,
      body: { success: false, errors: [{ code: 1, message: 'bad' }] },
    };
    const down = { status: 502, body: {} };
    const { adapter } = setup([{ body: { success: true, result: [] } }, refused, down]);
    const e = (await adapter.create('erp.client.com').catch((x) => x)) as DomainError;
    expect(e.code).toBe('VALIDATION_ERROR');
    expect(e.message).not.toContain('cf-token-value');
    const o = (await adapter.get('cf-1').catch((x) => x)) as DomainError;
    expect(o.code).toBe('DEPENDENCY_UNAVAILABLE');
  });

  it('is unavailable without configuration and calls nobody', async () => {
    const { adapter, fetchImpl } = setup([], false);
    expect(adapter.isConfigured()).toBe(false);
    await expect(adapter.create('erp.client.com')).rejects.toThrow(/not configured/);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
