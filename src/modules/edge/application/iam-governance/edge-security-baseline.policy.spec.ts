import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EDGE_SECURITY_BASELINE,
  parseEdgeSecurityBaselinePolicy,
} from './edge-security-baseline.policy.js';

describe('Edge security baseline policy', () => {
  it('accepts a bounded session age while requiring the approved controls', () => {
    expect(
      parseEdgeSecurityBaselinePolicy({
        ...DEFAULT_EDGE_SECURITY_BASELINE,
        maxSessionAgeMinutes: 5,
      }),
    ).toMatchObject({ maxSessionAgeMinutes: 5, mfaRequired: true });
    expect(
      parseEdgeSecurityBaselinePolicy({
        ...DEFAULT_EDGE_SECURITY_BASELINE,
        maxSessionAgeMinutes: 1440,
      }),
    ).toMatchObject({ maxSessionAgeMinutes: 1440 });
  });

  it('rejects weakened controls, out-of-range sessions, and unknown fields', () => {
    expect(() =>
      parseEdgeSecurityBaselinePolicy({
        ...DEFAULT_EDGE_SECURITY_BASELINE,
        mfaRequired: false,
      }),
    ).toThrow('MFA, approved privileged access, and separation of duties are mandatory');
    expect(() =>
      parseEdgeSecurityBaselinePolicy({
        ...DEFAULT_EDGE_SECURITY_BASELINE,
        maxSessionAgeMinutes: 1441,
      }),
    ).toThrow('session age must be 5–1440 minutes');
    expect(() =>
      parseEdgeSecurityBaselinePolicy({
        ...DEFAULT_EDGE_SECURITY_BASELINE,
        failOpen: true,
      }),
    ).toThrow('Invalid Edge security baseline');
  });
});
