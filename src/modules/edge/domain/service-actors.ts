/**
 * Stable service identities for non-human actors of the Edge control plane.
 * Audit and workflow tables type actor ids as UUID, so machine actors use
 * reserved, well-known UUIDs (never a person, never a Keycloak subject).
 */
export const SERVICE_ACTORS = {
  /** P5 → P7 coordination (durable provisioning adapter). */
  P5_COORDINATION: '00000000-0000-4000-8000-0000000005c0',
  /** P7 tenant provisioning orchestrator worker. */
  TENANT_PROVISIONING_WORKER: '00000000-0000-4000-8000-0000000007b0',
  SUBSCRIPTION_ACTIVATION_WORKER: '00000000-0000-4000-8000-0000000005b0',
} as const;
