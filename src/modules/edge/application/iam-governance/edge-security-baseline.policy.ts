import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export const EDGE_SECURITY_BASELINE_POLICY_CODE = 'EDGE_SECURITY_BASELINE';

export interface EdgeSecurityBaselinePolicy {
  schemaVersion: 1;
  mfaRequired: true;
  maxSessionAgeMinutes: number;
  privilegedAccessApprovalRequired: true;
  separationOfDutiesRequired: true;
}

export const DEFAULT_EDGE_SECURITY_BASELINE: EdgeSecurityBaselinePolicy = {
  schemaVersion: 1,
  mfaRequired: true,
  maxSessionAgeMinutes: 480,
  privilegedAccessApprovalRequired: true,
  separationOfDutiesRequired: true,
};

export function parseEdgeSecurityBaselinePolicy(
  policyData: Record<string, unknown>,
): EdgeSecurityBaselinePolicy {
  const maxSessionAgeMinutes = policyData.maxSessionAgeMinutes;
  const allowedKeys = new Set([
    'schemaVersion',
    'mfaRequired',
    'maxSessionAgeMinutes',
    'privilegedAccessApprovalRequired',
    'separationOfDutiesRequired',
  ]);
  if (
    Object.keys(policyData).some((key) => !allowedKeys.has(key)) ||
    policyData.schemaVersion !== 1 ||
    policyData.mfaRequired !== true ||
    typeof maxSessionAgeMinutes !== 'number' ||
    !Number.isInteger(maxSessionAgeMinutes) ||
    maxSessionAgeMinutes < 5 ||
    maxSessionAgeMinutes > 1440 ||
    policyData.privilegedAccessApprovalRequired !== true ||
    policyData.separationOfDutiesRequired !== true
  ) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Invalid Edge security baseline: MFA, approved privileged access, and separation of duties are mandatory; session age must be 5–1440 minutes',
    );
  }
  return {
    schemaVersion: 1,
    mfaRequired: true,
    maxSessionAgeMinutes,
    privilegedAccessApprovalRequired: true,
    separationOfDutiesRequired: true,
  };
}
