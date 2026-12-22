import type {
  WorkflowHandlerInput,
  WorkflowHandlerOutcome,
  WorkflowHandlerRegistryPort,
  WorkflowStepHandler,
} from '../workflow/workflow-handler.port.js';
import { assertEndpointAllowsDispatch, isEndpointOperational } from './endpoint-lifecycle.js';
import {
  evaluateContractCompatibility,
  parseDiscoveryDocument,
} from './contract-validation.js';
import {
  FOUNDATION_OPERATION_CAPABILITIES,
  matchRequiredCapabilities,
} from './capability-matching.js';
import {
  classifyVerticalControlError,
  isRetryableVerticalControlError,
} from './error-classification.js';
import {
  VERTICAL_CONTROL_FOUNDATION_HANDLER_KEYS,
  VerticalControlEndpointStatus,
  VerticalControlErrorCode,
  type VerticalControlFoundationHandlerKey,
} from './vertical-control.types.js';

function readEndpointStatus(input: WorkflowHandlerInput): VerticalControlEndpointStatus | null {
  const raw =
    input.inputSnapshot.endpointStatus ??
    input.workflowInput.endpointStatus ??
    input.executionContext?.endpointStatus;
  if (typeof raw !== 'string') return null;
  if ((Object.values(VerticalControlEndpointStatus) as string[]).includes(raw)) {
    return raw as VerticalControlEndpointStatus;
  }
  return null;
}

function foundationFailure(
  code: VerticalControlErrorCode,
  message: string,
  diagnostics?: Record<string, unknown>,
): WorkflowHandlerOutcome {
  return {
    status: 'FAILED',
    errorClass: code,
    message,
    retryable: isRetryableVerticalControlError(code),
    diagnostics,
  };
}

/** Mutative BB control keys handled by the live executor when wired. */
export const VERTICAL_CONTROL_LIVE_MUTATIVE_HANDLER_KEYS = [
  'vertical_control.provision',
  'p7.5.vertical_control.provision',
  'vertical_control.activate',
  'p7.5.vertical_control.activate',
] as const;

export type VerticalControlLiveMutativeHandlerKey =
  (typeof VERTICAL_CONTROL_LIVE_MUTATIVE_HANDLER_KEYS)[number];

export type VerticalControlLiveHandlerKey =
  | VerticalControlFoundationHandlerKey
  | VerticalControlLiveMutativeHandlerKey;

/** Optional live wiring — use cases / client called when no discovery snapshot is supplied. */
export type VerticalControlLiveExecutor = (
  input: WorkflowHandlerInput,
  key: VerticalControlLiveHandlerKey,
) => Promise<WorkflowHandlerOutcome>;

/**
 * Thin handler for mutative provision/activate — always delegates to live executor.
 * When no executor is wired, fails DEPENDENCY_UNAVAILABLE (never invents success).
 */
export class VerticalControlMutativeLiveHandler implements WorkflowStepHandler {
  readonly version = '1.0.0-live-mutative';

  constructor(
    readonly key: VerticalControlLiveMutativeHandlerKey,
    private readonly liveExecutor?: VerticalControlLiveExecutor,
  ) {}

  async execute(input: WorkflowHandlerInput): Promise<WorkflowHandlerOutcome> {
    if (!this.liveExecutor) {
      return foundationFailure(
        VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE,
        `Live executor not wired for ${this.key}`,
        { handlerKey: this.key },
      );
    }
    return this.liveExecutor(input, this.key);
  }

  async compensate(_input: WorkflowHandlerInput): Promise<WorkflowHandlerOutcome> {
    return foundationFailure(
      VerticalControlErrorCode.OPERATION_NOT_IMPLEMENTED,
      `Compensation for "${this.key}" is not implemented`,
      { handlerKey: this.key },
    );
  }
}

export function registerVerticalControlMutativeLiveHandlers(
  registry: WorkflowHandlerRegistryPort,
  liveExecutor: VerticalControlLiveExecutor,
  keys: readonly VerticalControlLiveMutativeHandlerKey[] = VERTICAL_CONTROL_LIVE_MUTATIVE_HANDLER_KEYS,
): void {
  for (const key of keys) {
    registry.register(new VerticalControlMutativeLiveHandler(key, liveExecutor));
  }
}

/**
 * Real P7.5 foundation handler for non-mutative Vertical Control operations.
 * Prefers validated discovery/handshake snapshot in input; otherwise delegates
 * to a live executor (use cases + HTTP client) when wired.
 */
export class VerticalControlFoundationHandler implements WorkflowStepHandler {
  readonly version = '1.0.0-foundation';

  constructor(
    readonly key: VerticalControlFoundationHandlerKey,
    private readonly liveExecutor?: VerticalControlLiveExecutor,
  ) {}

  async execute(input: WorkflowHandlerInput): Promise<WorkflowHandlerOutcome> {
    const endpointStatus = readEndpointStatus(input);
    if (!endpointStatus) {
      return foundationFailure(
        VerticalControlErrorCode.VALIDATION,
        `Handler ${this.key} requires endpointStatus in input`,
        { handlerKey: this.key },
      );
    }

    try {
      assertEndpointAllowsDispatch(endpointStatus);
    } catch (err) {
      const code = classifyVerticalControlError(err);
      return foundationFailure(
        code === VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE
          ? VerticalControlErrorCode.AUTHORIZATION_FAILED
          : code,
        `Endpoint forbids dispatch (${endpointStatus})`,
        { endpointStatus, handlerKey: this.key },
      );
    }

    if (
      !isEndpointOperational(endpointStatus) &&
      endpointStatus !== VerticalControlEndpointStatus.VALIDATING &&
      endpointStatus !== VerticalControlEndpointStatus.PENDING_VALIDATION
    ) {
      return foundationFailure(
        VerticalControlErrorCode.ENDPOINT_UNAVAILABLE,
        `Endpoint status ${endpointStatus} is not operational`,
        { endpointStatus },
      );
    }

    const requiredCapability = FOUNDATION_OPERATION_CAPABILITIES[this.key];
    const declaredCaps = input.inputSnapshot.declaredCapabilities;
    if (requiredCapability && Array.isArray(declaredCaps)) {
      const match = matchRequiredCapabilities({
        required: [requiredCapability],
        declared: declaredCaps.filter((c): c is string => typeof c === 'string'),
        knownCatalog: Object.values(FOUNDATION_OPERATION_CAPABILITIES),
      });
      if (!match.matched) {
        return foundationFailure(match.code, 'Required capability not declared', {
          missing: match.missing,
          unknownDeclared: match.unknownDeclared,
        });
      }
    }

    const discoveryRaw =
      input.inputSnapshot.discovery ??
      input.inputSnapshot.handshake ??
      input.workflowInput.discovery;

    if (discoveryRaw !== undefined) {
      const parsed = parseDiscoveryDocument(discoveryRaw);
      if (!parsed.ok) {
        return foundationFailure(parsed.code, parsed.reasons.join('; '), {
          reasons: parsed.reasons,
        });
      }

      const requiredVersion =
        (typeof input.inputSnapshot.requiredContractVersion === 'string'
          ? input.inputSnapshot.requiredContractVersion
          : null) ??
        (typeof input.workflowInput.requiredContractVersion === 'string'
          ? input.workflowInput.requiredContractVersion
          : parsed.document.supportedContractVersions[0]);

      if (requiredVersion) {
        const compat = evaluateContractCompatibility({
          requiredContractVersion: requiredVersion,
          supportedContractVersions: parsed.document.supportedContractVersions,
        });
        if (!compat.compatible) {
          return foundationFailure(compat.code, compat.reasons.join('; '), {
            reasons: compat.reasons,
          });
        }
      }

      return {
        status: 'SUCCEEDED',
        outputSnapshot: {
          handlerKey: this.key,
          foundation: true,
          operation: this.key,
          verticalId: parsed.document.verticalId,
          contractFingerprint: parsed.document.contractFingerprint,
          supportedCapabilities: parsed.document.supportedCapabilities,
          healthStatus: parsed.document.healthStatus,
        },
      };
    }

    if (this.liveExecutor) {
      return this.liveExecutor(input, this.key);
    }

    return foundationFailure(
      VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE,
      `Vertical Control client not configured for live ${this.key}; provide discovery snapshot or wire client adapter`,
      { handlerKey: this.key, foundation: true },
    );
  }
}

export class OperationNotImplementedHandler implements WorkflowStepHandler {
  readonly version = '0.0.0-not-implemented';

  constructor(readonly key: string) {}

  async execute(_input: WorkflowHandlerInput): Promise<WorkflowHandlerOutcome> {
    return {
      status: 'FAILED',
      errorClass: VerticalControlErrorCode.OPERATION_NOT_IMPLEMENTED,
      message: `Handler "${this.key}" is not implemented (mutative / future P7.6–P7.7)`,
      retryable: false,
      diagnostics: { handlerKey: this.key, available: false },
    };
  }

  async compensate(_input: WorkflowHandlerInput): Promise<WorkflowHandlerOutcome> {
    return {
      status: 'FAILED',
      errorClass: VerticalControlErrorCode.OPERATION_NOT_IMPLEMENTED,
      message: `Compensation for "${this.key}" is not implemented`,
      retryable: false,
      diagnostics: { handlerKey: this.key, available: false },
    };
  }
}

export function registerVerticalControlFoundationHandlers(
  registry: WorkflowHandlerRegistryPort,
  keys: readonly VerticalControlFoundationHandlerKey[] = VERTICAL_CONTROL_FOUNDATION_HANDLER_KEYS,
  liveExecutor?: VerticalControlLiveExecutor,
): void {
  for (const key of keys) {
    registry.register(new VerticalControlFoundationHandler(key, liveExecutor));
  }
}

export function registerOperationNotImplementedHandlers(
  registry: WorkflowHandlerRegistryPort,
  keys: readonly string[],
): void {
  for (const key of keys) {
    registry.register(new OperationNotImplementedHandler(key));
  }
}
