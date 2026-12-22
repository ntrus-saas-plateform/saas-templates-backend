import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type {
  EntitlementProjection,
  TenantConfigurationRemotePort,
} from '../../domain/configuration-entitlement/configuration-remote.port.js';
import type {
  ControlV1BbHttpResult,
  ControlV1BusinessBackendClient,
} from '../vertical-control/control-v1-business-backend.client.js';

/** P7.8 → Business Backend `/control/v1` (configs + entitlements), with read-back. */
export class ControlV1ConfigurationRemoteAdapter implements TenantConfigurationRemotePort {
  constructor(private readonly bb: ControlV1BusinessBackendClient) {}

  async putConfig(tenantId: string, key: string, value: Record<string, unknown>, idempotencyKey: string) {
    this.expectOk(await this.bb.putTenantConfig(tenantId, key, value, idempotencyKey), `write config ${key}`);
  }

  async listConfigs(tenantId: string) {
    const body = this.expectOk(await this.bb.listTenantConfigs(tenantId), 'read configs');
    // The backend answers 200 with an empty list when its store is down: not a proof.
    if (body.durability !== 'control_plane_db') {
      throw new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, `Business Backend config store is ${String(body.durability ?? 'unknown')}`);
    }
    const items = Array.isArray(body.items) ? (body.items as Array<{ key?: unknown; value?: unknown }>) : [];
    return Object.fromEntries(items.map((i) => [String(i.key), i.value]));
  }

  async applyEntitlements(tenantId: string, projection: EntitlementProjection, idempotencyKey: string) {
    const body = this.expectOk(
      await this.bb.putEntitlements(
        tenantId,
        { entitlement_version: projection.version, entitlements: projection.entitlements, grants: projection.grants },
        idempotencyKey,
      ),
      'apply entitlements',
    );
    return { status: String(body.status ?? 'UNKNOWN') };
  }

  async entitlementState(tenantId: string) {
    const body = this.expectOk(await this.bb.getTenantState(tenantId), 'read tenant state');
    return {
      version: Number(body.entitlement_version ?? 0),
      empty: body.entitlements_empty !== false,
      source: typeof body.entitlements_source === 'string' ? body.entitlements_source : null,
    };
  }

  private expectOk(result: ControlV1BbHttpResult, action: string): Record<string, unknown> {
    if (!result.ok) {
      throw new DomainError(ErrorCode.DEPENDENCY_UNAVAILABLE, `Business Backend refused to ${action} (HTTP ${result.status})`);
    }
    // Responses may be wrapped in a { data } envelope.
    const data = result.body.data;
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : result.body;
  }
}
