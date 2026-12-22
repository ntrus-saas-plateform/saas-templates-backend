import type { VerticalControlDiscoveryDocument } from './vertical-control.types.js';

export const VERTICAL_CONTROL_CLIENT_PORT = Symbol('VERTICAL_CONTROL_CLIENT_PORT');

export type VerticalControlClientRequest = {
  endpointId: string;
  baseUrl: string;
  apiVersion: string;
  contractVersion: string;
  credentialRef: string;
  authProfile: string;
  operationCode: string;
  requestId: string;
  correlationId: string;
  causationId?: string | null;
  idempotencyKey: string;
  payload?: Record<string, unknown>;
  deadlineAt?: Date;
};

export type VerticalControlClientResponse = {
  httpStatus: number;
  body: Record<string, unknown>;
  responseDigest?: string;
  durationMs: number;
  discovery?: VerticalControlDiscoveryDocument;
};

/**
 * Typed outbound Vertical Control client.
 * Implementations must enforce TLS, allowlists, timeouts, size limits —
 * secrets resolved via CredentialProviderPort only.
 */
export interface VerticalControlClientPort {
  handshake(req: VerticalControlClientRequest): Promise<VerticalControlClientResponse>;
  discoverContract(req: VerticalControlClientRequest): Promise<VerticalControlClientResponse>;
  discoverCapabilities(
    req: VerticalControlClientRequest,
  ): Promise<VerticalControlClientResponse>;
  verifyConnectivity(
    req: VerticalControlClientRequest,
  ): Promise<VerticalControlClientResponse>;
  verifyHealth(req: VerticalControlClientRequest): Promise<VerticalControlClientResponse>;
  verifyConformance(
    req: VerticalControlClientRequest,
  ): Promise<VerticalControlClientResponse>;
}
