import { describe, expect, it } from 'vitest';
import {
  assertEndpointAllowsDispatch,
  assertEndpointTransition,
  canTransitionEndpoint,
  isEndpointOperational,
} from './endpoint-lifecycle.js';
import { VerticalControlEndpointStatus } from './vertical-control.types.js';

describe('endpoint lifecycle', () => {
  it('allows PENDING_VALIDATION → VALIDATING → ACTIVE', () => {
    expect(
      canTransitionEndpoint(
        VerticalControlEndpointStatus.PENDING_VALIDATION,
        VerticalControlEndpointStatus.VALIDATING,
      ),
    ).toBe(true);
    expect(
      canTransitionEndpoint(
        VerticalControlEndpointStatus.VALIDATING,
        VerticalControlEndpointStatus.ACTIVE,
      ),
    ).toBe(true);
  });

  it('allows ACTIVE ⇄ DEGRADED ⇄ UNAVAILABLE', () => {
    expect(
      canTransitionEndpoint(
        VerticalControlEndpointStatus.ACTIVE,
        VerticalControlEndpointStatus.DEGRADED,
      ),
    ).toBe(true);
    expect(
      canTransitionEndpoint(
        VerticalControlEndpointStatus.DEGRADED,
        VerticalControlEndpointStatus.UNAVAILABLE,
      ),
    ).toBe(true);
    expect(
      canTransitionEndpoint(
        VerticalControlEndpointStatus.UNAVAILABLE,
        VerticalControlEndpointStatus.ACTIVE,
      ),
    ).toBe(true);
  });

  it('requires reason for quarantine and revoke', () => {
    expect(() =>
      assertEndpointTransition(
        VerticalControlEndpointStatus.ACTIVE,
        VerticalControlEndpointStatus.QUARANTINED,
      ),
    ).toThrow();
    expect(() =>
      assertEndpointTransition(
        VerticalControlEndpointStatus.ACTIVE,
        VerticalControlEndpointStatus.QUARANTINED,
        'tls failure',
      ),
    ).not.toThrow();
  });

  it('blocks transitions from REVOKED', () => {
    expect(
      canTransitionEndpoint(
        VerticalControlEndpointStatus.REVOKED,
        VerticalControlEndpointStatus.ACTIVE,
      ),
    ).toBe(false);
  });

  it('forbids dispatch when QUARANTINED or REVOKED', () => {
    expect(() =>
      assertEndpointAllowsDispatch(VerticalControlEndpointStatus.QUARANTINED),
    ).toThrow();
    expect(() =>
      assertEndpointAllowsDispatch(VerticalControlEndpointStatus.REVOKED),
    ).toThrow();
    expect(() =>
      assertEndpointAllowsDispatch(VerticalControlEndpointStatus.ACTIVE),
    ).not.toThrow();
  });

  it('marks ACTIVE and DEGRADED as operational', () => {
    expect(isEndpointOperational(VerticalControlEndpointStatus.ACTIVE)).toBe(true);
    expect(isEndpointOperational(VerticalControlEndpointStatus.DEGRADED)).toBe(true);
    expect(isEndpointOperational(VerticalControlEndpointStatus.UNAVAILABLE)).toBe(false);
  });
});
