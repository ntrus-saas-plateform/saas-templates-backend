import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export type VaultKvClientOptions = {
  addr: string;
  /** Static token (dev / CI) — prefer AppRole in production. */
  token?: string;
  /** AppRole login (production). */
  roleId?: string;
  secretId?: string;
  mount?: string;
  namespace?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

const SAFE_PATH = /^[A-Za-z0-9._/-]+$/;

function assertSafePath(path: string): void {
  if (
    !path ||
    path.length > 512 ||
    !SAFE_PATH.test(path) ||
    path.split('/').some((s) => !s || s === '.' || s === '..')
  ) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Unsafe Vault path');
  }
}

/**
 * Minimal HashiCorp Vault KV v2 client.
 *
 * - Token or AppRole authentication (AppRole token cached until ~80% of its TTL).
 * - Explicit timeout on every call; Vault unavailability surfaces as
 *   DEPENDENCY_UNAVAILABLE (fail-closed — callers never fall back to memory).
 * - Never logs secret values.
 */
export class VaultKvClient {
  private readonly addr: string;
  private readonly mount: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;
  private cachedToken: { value: string; renewAt: number } | null = null;

  constructor(private readonly opts: VaultKvClientOptions) {
    this.addr = opts.addr.replace(/\/+$/, '');
    this.mount = (opts.mount ?? 'secret').replace(/^\/+|\/+$/g, '');
    this.timeoutMs = opts.timeoutMs ?? 5_000;
    this.fetchImpl = opts.fetchImpl ?? fetch.bind(globalThis);
    if (!opts.token && !(opts.roleId && opts.secretId)) {
      throw new Error('Vault requires VAULT_TOKEN or VAULT_ROLE_ID + VAULT_SECRET_ID');
    }
  }

  async read(path: string): Promise<{ data: Record<string, unknown>; version: number } | null> {
    assertSafePath(path);
    const res = await this.call('GET', `/v1/${this.mount}/data/${path}`);
    if (res.status === 404) return null;
    await this.ensureOk(res, 'read', path);
    const json = (await res.json()) as {
      data?: { data?: Record<string, unknown> | null; metadata?: { version?: number; deletion_time?: string } };
    };
    if (!json.data?.data || json.data.metadata?.deletion_time) return null;
    return { data: json.data.data, version: json.data.metadata?.version ?? 1 };
  }

  /** Write a new version. `cas` enforces check-and-set (0 = must not exist). */
  async write(path: string, data: Record<string, unknown>, cas?: number): Promise<number> {
    assertSafePath(path);
    const body: Record<string, unknown> = { data };
    if (cas !== undefined) body.options = { cas };
    const res = await this.call('POST', `/v1/${this.mount}/data/${path}`, body);
    await this.ensureOk(res, 'write', path);
    const json = (await res.json()) as { data?: { version?: number } };
    return json.data?.version ?? 1;
  }

  /** Permanently remove all versions and metadata. */
  async destroy(path: string): Promise<void> {
    assertSafePath(path);
    const res = await this.call('DELETE', `/v1/${this.mount}/metadata/${path}`);
    if (res.status === 404) return;
    await this.ensureOk(res, 'destroy', path);
  }

  async health(): Promise<boolean> {
    try {
      const res = await this.call('GET', '/v1/sys/health', undefined, false);
      return res.status === 200;
    } catch {
      return false;
    }
  }

  private async token(): Promise<string> {
    if (this.opts.token) return this.opts.token;
    const now = Date.now();
    if (this.cachedToken && this.cachedToken.renewAt > now) return this.cachedToken.value;
    const res = await this.call(
      'POST',
      '/v1/auth/approle/login',
      { role_id: this.opts.roleId, secret_id: this.opts.secretId },
      false,
    );
    await this.ensureOk(res, 'approle login', 'auth/approle');
    const json = (await res.json()) as { auth?: { client_token?: string; lease_duration?: number } };
    const value = json.auth?.client_token;
    if (!value) throw this.unavailable('AppRole login returned no token');
    const ttlMs = Math.max(30, json.auth?.lease_duration ?? 300) * 1000;
    this.cachedToken = { value, renewAt: now + ttlMs * 0.8 };
    return value;
  }

  private async call(
    method: string,
    path: string,
    body?: unknown,
    authenticated = true,
  ): Promise<Response> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authenticated) headers['X-Vault-Token'] = await this.token();
    if (this.opts.namespace) headers['X-Vault-Namespace'] = this.opts.namespace;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await this.fetchImpl(`${this.addr}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
        redirect: 'error',
      });
    } catch (err) {
      throw this.unavailable(
        controller.signal.aborted ? `Vault ${method} timed out` : `Vault unreachable`,
        err,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureOk(res: Response, op: string, path: string): Promise<void> {
    if (res.ok) return;
    if (res.status === 403) {
      this.cachedToken = null;
      throw new DomainError(ErrorCode.UNAUTHORIZED, `Vault ${op} denied for ${path}`);
    }
    if (res.status === 400 && op === 'write') {
      throw new DomainError(ErrorCode.CONFLICT, `Vault ${op} rejected for ${path} (check-and-set)`);
    }
    throw this.unavailable(`Vault ${op} failed for ${path}: HTTP ${res.status}`);
  }

  private unavailable(message: string, cause?: unknown): DomainError {
    return new DomainError(
      ErrorCode.DEPENDENCY_UNAVAILABLE,
      message,
      [{ dependency: 'vault' }],
      cause instanceof Error ? cause : undefined,
    );
  }
}
