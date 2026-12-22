/** P5 entitlement projection of a subscription, loaded server-side (never client-supplied). */
export type EntitlementProjection = {
  version: number;
  entitlements: Record<string, unknown>;
  grants: unknown[];
};

export interface EntitlementProjectionPort {
  forSubscription(subscriptionId: string): Promise<EntitlementProjection | null>;
}

/**
 * The vertical side of P7.8: a configuration is DEPLOYED only when the Business
 * Backend stored it and returned it on read-back. Implementations throw when the
 * backend refuses or cannot be reached.
 */
export interface TenantConfigurationRemotePort {
  putConfig(tenantId: string, key: string, value: Record<string, unknown>, idempotencyKey: string): Promise<void>;
  listConfigs(tenantId: string): Promise<Record<string, unknown>>;
  applyEntitlements(tenantId: string, projection: EntitlementProjection, idempotencyKey: string): Promise<{ status: string }>;
  entitlementState(tenantId: string): Promise<{ version: number; empty: boolean; source: string | null }>;
}

/** `desiredConfig.configs` = Business Backend config key → value. */
export function remoteConfigsOf(config: Record<string, unknown>): Record<string, Record<string, unknown>> {
  const configs = config.configs;
  if (!configs || typeof configs !== 'object' || Array.isArray(configs)) return {};
  return configs as Record<string, Record<string, unknown>>;
}
