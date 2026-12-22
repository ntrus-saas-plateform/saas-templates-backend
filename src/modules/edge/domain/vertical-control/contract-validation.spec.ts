import { describe, expect, it } from 'vitest';
import {
  assertDiscoveryNotExpired,
  assertFingerprintMatches,
  assertVerticalIdMatches,
  evaluateContractCompatibility,
  isHttpSuccessProofOfCompatibility,
  parseDiscoveryDocument,
} from './contract-validation.js';
import { VerticalControlErrorCode } from './vertical-control.types.js';

function validDoc(overrides: Record<string, unknown> = {}) {
  return {
    verticalId: 'prod-1',
    verticalCode: 'PHARMA',
    verticalControlId: 'pc-1',
    verticalControlVersion: '1.0.0',
    supportedProtocolVersions: ['1'],
    supportedContractVersions: ['1.0.0', '1.1.0'],
    supportedCapabilities: ['control.handshake'],
    supportedOperationTypes: ['handshake'],
    authenticationMethods: ['OAUTH2_CC'],
    signatureAlgorithms: ['HS256'],
    callbackSupport: true,
    idempotencySupport: true,
    correlationSupport: true,
    healthStatus: 'HEALTHY',
    contractFingerprint: 'fp-abc',
    issuedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 120_000).toISOString(),
    ...overrides,
  };
}

describe('contract validation', () => {
  it('accepts a complete discovery document', () => {
    const result = parseDiscoveryDocument(validDoc());
    expect(result.ok).toBe(true);
  });

  it('rejects missing required fields', () => {
    const { verticalId: _, ...rest } = validDoc();
    const result = parseDiscoveryDocument(rest);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe(VerticalControlErrorCode.INVALID_RESPONSE);
    }
  });

  it('detects expired discovery', () => {
    const doc = validDoc({
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    });
    const parsed = parseDiscoveryDocument(doc);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(() => assertDiscoveryNotExpired(parsed.document)).toThrow();
    }
  });

  it('rejects verticalId mismatch', () => {
    const parsed = parseDiscoveryDocument(validDoc());
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(() => assertVerticalIdMatches('other', parsed.document)).toThrow();
    }
  });

  it('rejects fingerprint mismatch', () => {
    const parsed = parseDiscoveryDocument(validDoc());
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(() => assertFingerprintMatches('other-fp', parsed.document)).toThrow();
    }
  });

  it('evaluates contract version compatibility', () => {
    expect(
      evaluateContractCompatibility({
        requiredContractVersion: '1.0.0',
        supportedContractVersions: ['1.0.0', '1.1.0'],
      }).compatible,
    ).toBe(true);
    const bad = evaluateContractCompatibility({
      requiredContractVersion: '2.0.0',
      supportedContractVersions: ['1.0.0'],
    });
    expect(bad.compatible).toBe(false);
    if (!bad.compatible) {
      expect(bad.code).toBe(VerticalControlErrorCode.CONTRACT_INCOMPATIBLE);
    }
  });

  it('never treats HTTP 200 as proof of compatibility', () => {
    expect(isHttpSuccessProofOfCompatibility(200)).toBe(false);
  });
});
