import { describe, expect, it } from 'vitest';
import {
  allMandateErrorCodes,
  classifyVerticalControlError,
  isRetryableVerticalControlError,
  isSecurityError,
} from './error-classification.js';
import { VerticalControlErrorCode } from './vertical-control.types.js';

describe('error classification', () => {
  it('covers all mandate error codes', () => {
    const codes = allMandateErrorCodes();
    expect(codes).toContain(VerticalControlErrorCode.AUTHENTICATION_FAILED);
    expect(codes).toContain(VerticalControlErrorCode.AUTHORIZATION_FAILED);
    expect(codes).toContain(VerticalControlErrorCode.CONTRACT_INCOMPATIBLE);
    expect(codes).toContain(VerticalControlErrorCode.CAPABILITY_UNSUPPORTED);
    expect(codes).toContain(VerticalControlErrorCode.ENDPOINT_UNAVAILABLE);
    expect(codes).toContain(VerticalControlErrorCode.TLS_VALIDATION_FAILED);
    expect(codes).toContain(VerticalControlErrorCode.SIGNATURE_INVALID);
    expect(codes).toContain(VerticalControlErrorCode.REQUEST_EXPIRED);
    expect(codes).toContain(VerticalControlErrorCode.RATE_LIMITED);
    expect(codes).toContain(VerticalControlErrorCode.TIMEOUT);
    expect(codes).toContain(VerticalControlErrorCode.UNKNOWN_OUTCOME);
    expect(codes).toContain(VerticalControlErrorCode.INVALID_RESPONSE);
    expect(codes).toContain(VerticalControlErrorCode.OPERATION_NOT_IMPLEMENTED);
    expect(codes).toContain(VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE);
  });

  it('marks security errors as non-retryable', () => {
    for (const code of [
      VerticalControlErrorCode.AUTHENTICATION_FAILED,
      VerticalControlErrorCode.AUTHORIZATION_FAILED,
      VerticalControlErrorCode.TLS_VALIDATION_FAILED,
      VerticalControlErrorCode.SIGNATURE_INVALID,
      VerticalControlErrorCode.REQUEST_EXPIRED,
    ]) {
      expect(isSecurityError(code)).toBe(true);
      expect(isRetryableVerticalControlError(code)).toBe(false);
    }
  });

  it('allows retry for transient availability / rate limit / timeout', () => {
    expect(
      isRetryableVerticalControlError(VerticalControlErrorCode.ENDPOINT_UNAVAILABLE),
    ).toBe(true);
    expect(isRetryableVerticalControlError(VerticalControlErrorCode.RATE_LIMITED)).toBe(
      true,
    );
    expect(isRetryableVerticalControlError(VerticalControlErrorCode.TIMEOUT)).toBe(true);
    expect(
      isRetryableVerticalControlError(VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE),
    ).toBe(true);
  });

  it('does not treat UNKNOWN_OUTCOME as a simple retry', () => {
    expect(isRetryableVerticalControlError(VerticalControlErrorCode.UNKNOWN_OUTCOME)).toBe(
      false,
    );
  });

  it('classifies raw strings and HTTP status objects', () => {
    expect(classifyVerticalControlError('signature invalid')).toBe(
      VerticalControlErrorCode.SIGNATURE_INVALID,
    );
    expect(classifyVerticalControlError('rate limit 429')).toBe(
      VerticalControlErrorCode.RATE_LIMITED,
    );
    expect(classifyVerticalControlError({ status: 401 })).toBe(
      VerticalControlErrorCode.AUTHENTICATION_FAILED,
    );
    expect(classifyVerticalControlError({ status: 503 })).toBe(
      VerticalControlErrorCode.ENDPOINT_UNAVAILABLE,
    );
  });
});
