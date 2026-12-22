import type {
  ControlCallbackRecord,
  ControlCallbackStatus,
  ControlExchangeRecord,
  ControlExchangeStatus,
  CredentialBindingRecord,
  NegotiatedContractRecord,
  VerticalControlCapabilityRecord,
  VerticalControlEndpointRecord,
  VerticalControlEndpointStatus,
  VerticalControlHealthCheckRecord,
  VerticalControlHistoryRecord,
  VerticalControlReconciliationRecord,
} from './vertical-control.types.js';

export const VERTICAL_CONTROL_REPOSITORY_PORT = Symbol('VERTICAL_CONTROL_REPOSITORY_PORT');

export type VerticalControlHistoryInsert = {
  resourceType: string;
  resourceId: string;
  fromStatus: string | null;
  toStatus: string | null;
  action: string;
  reason: string | null;
  actorId: string;
  details?: Record<string, unknown>;
};

export type ControlExchangeAttemptInsert = {
  exchangeId: string;
  attemptNumber: number;
  outcome: string;
  httpStatus?: number | null;
  errorClassification?: string | null;
  durationMs?: number | null;
  requestDigest?: string | null;
  responseDigest?: string | null;
  diagnostics?: Record<string, unknown>;
  completedAt?: Date | null;
};

export interface VerticalControlRepositoryPort {
  findEndpointById(
    id: string,
    client?: unknown,
  ): Promise<VerticalControlEndpointRecord | null>;

  /** Row lock for quarantine-safe dispatch. */
  findEndpointByIdForUpdate(
    id: string,
    client?: unknown,
  ): Promise<VerticalControlEndpointRecord | null>;

  findEndpointByCode(
    code: string,
    client?: unknown,
  ): Promise<VerticalControlEndpointRecord | null>;

  listEndpoints(
    filter: {
      verticalId?: string;
      platformId?: string;
      status?: VerticalControlEndpointStatus;
      q?: string;
      limit?: number;
      offset?: number;
    },
    client?: unknown,
  ): Promise<VerticalControlEndpointRecord[]>;

  insertEndpoint(
    row: Omit<
      VerticalControlEndpointRecord,
      'id' | 'createdAt' | 'updatedAt' | 'version'
    > & { id?: string },
    client?: unknown,
  ): Promise<VerticalControlEndpointRecord>;

  updateEndpointStatus(
    id: string,
    fromStatus: VerticalControlEndpointStatus,
    toStatus: VerticalControlEndpointStatus,
    expectedVersion: number,
    patch: Partial<
      Pick<
        VerticalControlEndpointRecord,
        | 'contractFingerprint'
        | 'identityFingerprint'
        | 'lastHandshakeAt'
        | 'lastHandshakeStatus'
        | 'lastHandshakeError'
        | 'lastHealthCheckAt'
        | 'lastHealthStatus'
        | 'updatedBy'
        | 'metadata'
      >
    >,
    client?: unknown,
  ): Promise<VerticalControlEndpointRecord>;

  /**
   * Optimistic-lock configuration patch. Only the provided fields are written;
   * `version` must equal `expectedVersion` or the write conflicts.
   */
  patchEndpoint(
    id: string,
    expectedVersion: number,
    patch: Partial<
      Pick<
        VerticalControlEndpointRecord,
        | 'baseUrl'
        | 'contractVersion'
        | 'authProfile'
        | 'credentialRef'
        | 'allowedScopes'
        | 'metadata'
        | 'updatedBy'
      >
    >,
    client?: unknown,
  ): Promise<VerticalControlEndpointRecord>;

  insertNegotiatedContract(
    row: Omit<NegotiatedContractRecord, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
    },
    client?: unknown,
  ): Promise<NegotiatedContractRecord>;

  replaceCapabilities(
    endpointId: string,
    capabilities: Array<{ capabilityCode: string; metadata?: Record<string, unknown> }>,
    client?: unknown,
  ): Promise<VerticalControlCapabilityRecord[]>;

  listCapabilities(
    endpointId: string,
    client?: unknown,
  ): Promise<VerticalControlCapabilityRecord[]>;

  insertExchange(
    row: Omit<ControlExchangeRecord, 'id' | 'createdAt' | 'updatedAt' | 'version'> & {
      id?: string;
    },
    client?: unknown,
  ): Promise<ControlExchangeRecord>;

  updateExchangeStatus(
    id: string,
    fromStatus: ControlExchangeStatus,
    toStatus: ControlExchangeStatus,
    expectedVersion: number,
    patch: Partial<
      Pick<
        ControlExchangeRecord,
        | 'attemptCount'
        | 'httpStatus'
        | 'errorClassification'
        | 'durationMs'
        | 'retryEligible'
        | 'reconciliationStatus'
        | 'responseDigest'
        | 'responseTimestamp'
        | 'responsePayload'
        | 'diagnostics'
      >
    >,
    client?: unknown,
  ): Promise<ControlExchangeRecord>;

  findExchangeById(
    id: string,
    client?: unknown,
  ): Promise<ControlExchangeRecord | null>;

  findExchangeByIdempotencyKey(
    idempotencyKey: string,
    client?: unknown,
  ): Promise<ControlExchangeRecord | null>;

  listExchanges(
    filter: {
      endpointId?: string;
      status?: ControlExchangeStatus;
      q?: string;
      limit?: number;
      offset?: number;
    },
    client?: unknown,
  ): Promise<ControlExchangeRecord[]>;

  insertExchangeAttempt(
    row: ControlExchangeAttemptInsert,
    client?: unknown,
  ): Promise<void>;

  insertCallback(
    row: Omit<ControlCallbackRecord, 'id' | 'createdAt' | 'receivedAt'> & {
      id?: string;
      receivedAt?: Date;
    },
    client?: unknown,
  ): Promise<ControlCallbackRecord>;

  findCallbackByIdempotencyKey(
    idempotencyKey: string,
    client?: unknown,
  ): Promise<ControlCallbackRecord | null>;

  updateCallbackStatus(
    id: string,
    status: ControlCallbackStatus,
    patch?: Partial<Pick<ControlCallbackRecord, 'signatureValid' | 'rejectionReason' | 'exchangeId'>>,
    client?: unknown,
  ): Promise<ControlCallbackRecord>;

  insertHealthCheck(
    row: Omit<VerticalControlHealthCheckRecord, 'id' | 'createdAt' | 'checkedAt'> & {
      id?: string;
      checkedAt?: Date;
    },
    client?: unknown,
  ): Promise<VerticalControlHealthCheckRecord>;

  insertReconciliation(
    row: Omit<
      VerticalControlReconciliationRecord,
      'id' | 'createdAt' | 'updatedAt' | 'openedAt'
    > & { id?: string; openedAt?: Date },
    client?: unknown,
  ): Promise<VerticalControlReconciliationRecord>;

  updateReconciliation(
    id: string,
    patch: Partial<
      Pick<
        VerticalControlReconciliationRecord,
        'status' | 'resolvedAt' | 'resolvedBy' | 'resolutionNotes' | 'details'
      >
    >,
    client?: unknown,
  ): Promise<VerticalControlReconciliationRecord>;

  findOpenReconciliationByExchangeId(
    exchangeId: string,
    client?: unknown,
  ): Promise<VerticalControlReconciliationRecord | null>;

  upsertCredentialBinding(
    row: Omit<CredentialBindingRecord, 'id' | 'createdAt' | 'updatedAt' | 'boundAt'> & {
      id?: string;
      boundAt?: Date;
    },
    client?: unknown,
  ): Promise<CredentialBindingRecord>;

  findCredentialBinding(
    endpointId: string,
    credentialRef: string,
    client?: unknown,
  ): Promise<CredentialBindingRecord | null>;

  listCredentialBindings(
    filter: {
      endpointId?: string;
      status?: string;
      q?: string;
      limit?: number;
      offset?: number;
    },
    client?: unknown,
  ): Promise<CredentialBindingRecord[]>;

  listNegotiatedContracts(
    endpointId: string,
    client?: unknown,
  ): Promise<NegotiatedContractRecord[]>;

  listHealthChecks(
    filter: {
      endpointId: string;
      limit?: number;
      offset?: number;
    },
    client?: unknown,
  ): Promise<VerticalControlHealthCheckRecord[]>;

  listEndpointHistory(
    endpointId: string,
    filter: { limit?: number; offset?: number },
    client?: unknown,
  ): Promise<VerticalControlHistoryRecord[]>;

  insertHistory(row: VerticalControlHistoryInsert, client?: unknown): Promise<void>;
}
