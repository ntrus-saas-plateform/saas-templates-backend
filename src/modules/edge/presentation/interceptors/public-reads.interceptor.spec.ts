import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { defer, lastValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicReadsInterceptor, SharedRead } from './public-reads.interceptor.js';

class Lists {
  @SharedRead() shared() {}
  own() {}
}

const URL = 'http://site.test/api/edge-refresh';

function setup(config = { SITE_REFRESH_URL: URL, SITE_REFRESH_SECRET: 's'.repeat(32) }) {
  const interceptor = new PublicReadsInterceptor(new Reflector(), config);
  const call = (
    read: () => Promise<unknown>,
    url: string,
    { method = 'GET', handler = Lists.prototype.shared as () => void } = {},
  ) =>
    lastValueFrom(
      interceptor.intercept(
        {
          getType: () => 'http',
          getHandler: () => handler,
          getClass: () => Lists,
          switchToHttp: () => ({
            getRequest: () => ({ method, originalUrl: url, path: url.split('?')[0] }),
          }),
        } as unknown as ExecutionContext,
        { handle: () => defer(read) } as CallHandler,
      ),
    );
  return call;
}

describe('PublicReadsInterceptor', () => {
  const site = vi.fn(async () => new Response(null, { status: 204 }));
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', site.mockClear());
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reads once for callers that ask together, and again after a minute', async () => {
    const call = setup();
    const read = vi.fn(async () => ['a']);
    await Promise.all([call(read, '/list?locale=fr'), call(read, '/list?locale=fr')]);
    expect(read).toHaveBeenCalledTimes(1);
    await call(read, '/list?locale=sw');
    expect(read).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(60_001);
    await call(read, '/list?locale=fr');
    expect(read).toHaveBeenCalledTimes(3);
  });

  it('never shares an answer that was not declared public', async () => {
    const call = setup();
    const read = vi.fn(async () => 1);
    await call(read, '/mine', { handler: Lists.prototype.own });
    await call(read, '/mine', { handler: Lists.prototype.own });
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('does not keep a failure', async () => {
    const call = setup();
    await expect(call(async () => Promise.reject(new Error('down')), '/list')).rejects.toThrow('down');
    await expect(call(async () => 'ok', '/list')).resolves.toBe('ok');
  });

  it('forgets the answers and tells the site once after several saves', async () => {
    const call = setup();
    const read = vi.fn(async () => 1);
    await call(read, '/list');
    const save = { method: 'PUT' };
    await call(async () => 1, '/api/v1/edge/acquisition/plan-contents/p1', save);
    await call(async () => 1, '/api/v1/edge/commercial/price-books/b1/entries', { method: 'POST' });
    await call(read, '/list');
    expect(read).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(3_000);
    expect(site).toHaveBeenCalledTimes(1);
    expect(site).toHaveBeenCalledWith(
      URL,
      expect.objectContaining({ headers: { authorization: `Bearer ${'s'.repeat(32)}` } }),
    );
  });

  it('stays silent for writes the site does not show, and for failed ones', async () => {
    const call = setup();
    await call(async () => 1, '/api/v1/edge/site/public/leads', { method: 'POST' });
    await call(async () => 1, '/api/v1/edge/acquisition/leads', { method: 'POST' });
    await call(async () => Promise.reject(new Error('refused')), '/api/v1/edge/commercial/plans', {
      method: 'POST',
    }).catch(() => undefined);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(site).not.toHaveBeenCalled();
  });
});
