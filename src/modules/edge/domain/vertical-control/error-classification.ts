import { VerticalControlErrorCode } from './vertical-control.types.js';

const SECURITY_CODES = new Set<VerticalControlErrorCode>([
  VerticalControlErrorCode.AUTHENTICATION_FAILED,
  VerticalControlErrorCode.AUTHORIZATION_FAILED,
  VerticalControlErrorCode.TLS_VALIDATION_FAILED,
  VerticalControlErrorCode.SIGNATURE_INVALID,
  VerticalControlErrorCode.REQUEST_EXPIRED,
]);

const NON_RETRYABLE = new Set<VerticalControlErrorCode>([
  ...SECURITY_CODES,
  VerticalControlErrorCode.CONTRACT_INCOMPATIBLE,
  VerticalControlErrorCode.CAPABILITY_UNSUPPORTED,
  VerticalControlErrorCode.INVALID_RESPONSE,
  VerticalControlErrorCode.OPERATION_NOT_IMPLEMENTED,
  VerticalControlErrorCode.VALIDATION,
]);

const RETRYABLE = new Set<VerticalControlErrorCode>([
  VerticalControlErrorCode.ENDPOINT_UNAVAILABLE,
  VerticalControlErrorCode.RATE_LIMITED,
  VerticalControlErrorCode.TIMEOUT,
  VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE,
]);

export function isSecurityError(code: VerticalControlErrorCode | string): boolean {
  return SECURITY_CODES.has(code as VerticalControlErrorCode);
}

export function isRetryableVerticalControlError(
  code: VerticalControlErrorCode | string,
): boolean {
  if (isSecurityError(code)) return false;
  if (NON_RETRYABLE.has(code as VerticalControlErrorCode)) return false;
  if (RETRYABLE.has(code as VerticalControlErrorCode)) return true;
  // UNKNOWN_OUTCOME is not a simple retry — needs reconciliation first.
  if (code === VerticalControlErrorCode.UNKNOWN_OUTCOME) return false;
  return false;
}

export function classifyVerticalControlError(raw: unknown): VerticalControlErrorCode {
  if (raw == null) return VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE;

  if (typeof raw === 'string') {
    const upper = raw.toUpperCase().replace(/[\s-]+/g, '_');
    if ((Object.values(VerticalControlErrorCode) as string[]).includes(upper)) {
      return upper as VerticalControlErrorCode;
    }
    if (/authn|unauthori[sz]ed|401|invalid.?token|credential/i.test(raw)) {
      return VerticalControlErrorCode.AUTHENTICATION_FAILED;
    }
    if (/forbidden|403|authz|permission/i.test(raw)) {
      return VerticalControlErrorCode.AUTHORIZATION_FAILED;
    }
    if (/tls|certificate|ssl/i.test(raw)) {
      return VerticalControlErrorCode.TLS_VALIDATION_FAILED;
    }
    if (/signature|hmac|digest.?mismatch/i.test(raw)) {
      return VerticalControlErrorCode.SIGNATURE_INVALID;
    }
    if (/expired|clock.?skew/i.test(raw)) {
      return VerticalControlErrorCode.REQUEST_EXPIRED;
    }
    if (/contract|incompat/i.test(raw)) {
      return VerticalControlErrorCode.CONTRACT_INCOMPATIBLE;
    }
    if (/capability|unsupported.?op/i.test(raw)) {
      return VerticalControlErrorCode.CAPABILITY_UNSUPPORTED;
    }
    if (/429|rate.?limit/i.test(raw)) {
      return VerticalControlErrorCode.RATE_LIMITED;
    }
    if (/timeout|timed.?out|ETIMEDOUT/i.test(raw)) {
      return VerticalControlErrorCode.TIMEOUT;
    }
    if (/unknown.?outcome/i.test(raw)) {
      return VerticalControlErrorCode.UNKNOWN_OUTCOME;
    }
    if (/not.?implemented|OPERATION_NOT_IMPLEMENTED/i.test(raw)) {
      return VerticalControlErrorCode.OPERATION_NOT_IMPLEMENTED;
    }
    if (/invalid.?response|schema|json/i.test(raw)) {
      return VerticalControlErrorCode.INVALID_RESPONSE;
    }
    if (/unavailable|ECONN|ENOTFOUND|5\d\d/i.test(raw)) {
      return VerticalControlErrorCode.ENDPOINT_UNAVAILABLE;
    }
    return VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE;
  }

  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (typeof obj.code === 'string') return classifyVerticalControlError(obj.code);
    if (typeof obj.errorClass === 'string') {
      return classifyVerticalControlError(obj.errorClass);
    }
    if (typeof obj.message === 'string') return classifyVerticalControlError(obj.message);
    if (typeof obj.status === 'number') {
      if (obj.status === 401) return VerticalControlErrorCode.AUTHENTICATION_FAILED;
      if (obj.status === 403) return VerticalControlErrorCode.AUTHORIZATION_FAILED;
      if (obj.status === 429) return VerticalControlErrorCode.RATE_LIMITED;
      if (obj.status >= 500) return VerticalControlErrorCode.ENDPOINT_UNAVAILABLE;
    }
  }

  return VerticalControlErrorCode.DEPENDENCY_UNAVAILABLE;
}

export function allMandateErrorCodes(): readonly VerticalControlErrorCode[] {
  return Object.values(VerticalControlErrorCode);
}
