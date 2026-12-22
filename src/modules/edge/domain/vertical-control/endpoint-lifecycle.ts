import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { VerticalControlEndpointStatus } from './vertical-control.types.js';

const ENDPOINT_TRANSITIONS: Record<
  VerticalControlEndpointStatus,
  readonly VerticalControlEndpointStatus[]
> = {
  [VerticalControlEndpointStatus.PENDING_VALIDATION]: [
    VerticalControlEndpointStatus.VALIDATING,
    VerticalControlEndpointStatus.REVOKED,
  ],
  [VerticalControlEndpointStatus.VALIDATING]: [
    VerticalControlEndpointStatus.ACTIVE,
    VerticalControlEndpointStatus.PENDING_VALIDATION,
    VerticalControlEndpointStatus.QUARANTINED,
    VerticalControlEndpointStatus.REVOKED,
  ],
  [VerticalControlEndpointStatus.ACTIVE]: [
    VerticalControlEndpointStatus.DEGRADED,
    VerticalControlEndpointStatus.UNAVAILABLE,
    VerticalControlEndpointStatus.QUARANTINED,
    VerticalControlEndpointStatus.REVOKED,
  ],
  [VerticalControlEndpointStatus.DEGRADED]: [
    VerticalControlEndpointStatus.ACTIVE,
    VerticalControlEndpointStatus.UNAVAILABLE,
    VerticalControlEndpointStatus.QUARANTINED,
    VerticalControlEndpointStatus.REVOKED,
  ],
  [VerticalControlEndpointStatus.UNAVAILABLE]: [
    VerticalControlEndpointStatus.ACTIVE,
    VerticalControlEndpointStatus.DEGRADED,
    VerticalControlEndpointStatus.QUARANTINED,
    VerticalControlEndpointStatus.REVOKED,
  ],
  [VerticalControlEndpointStatus.QUARANTINED]: [
    VerticalControlEndpointStatus.PENDING_VALIDATION,
    VerticalControlEndpointStatus.REVOKED,
  ],
  [VerticalControlEndpointStatus.REVOKED]: [],
};

const SENSITIVE_TARGETS = new Set<VerticalControlEndpointStatus>([
  VerticalControlEndpointStatus.QUARANTINED,
  VerticalControlEndpointStatus.REVOKED,
]);

export function canTransitionEndpoint(
  from: VerticalControlEndpointStatus,
  to: VerticalControlEndpointStatus,
): boolean {
  if (from === to) return true;
  return ENDPOINT_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertEndpointTransition(
  from: VerticalControlEndpointStatus,
  to: VerticalControlEndpointStatus,
  reason?: string | null,
): void {
  if (from === to) return;
  if (!canTransitionEndpoint(from, to)) {
    throw new DomainError(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Invalid Vertical Control endpoint transition ${from} → ${to}`,
      [{ from, to }],
    );
  }
  if (SENSITIVE_TARGETS.has(to) && (!reason || reason.trim().length === 0)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `Reason required for endpoint transition to ${to}`,
      [{ from, to }],
    );
  }
}

/** QUARANTINED / REVOKED must never receive control operations. */
export function assertEndpointAllowsDispatch(status: VerticalControlEndpointStatus): void {
  if (
    status === VerticalControlEndpointStatus.QUARANTINED ||
    status === VerticalControlEndpointStatus.REVOKED
  ) {
    throw new DomainError(
      ErrorCode.FORBIDDEN,
      `Endpoint status ${status} forbids control dispatch`,
      [{ status }],
    );
  }
}

export function isEndpointOperational(status: VerticalControlEndpointStatus): boolean {
  return (
    status === VerticalControlEndpointStatus.ACTIVE ||
    status === VerticalControlEndpointStatus.DEGRADED
  );
}

export function allowedEndpointTransitions(
  from: VerticalControlEndpointStatus,
): readonly VerticalControlEndpointStatus[] {
  return ENDPOINT_TRANSITIONS[from] ?? [];
}
