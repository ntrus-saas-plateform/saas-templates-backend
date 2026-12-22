import { generateKeyPairSync, sign } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyAuthorizationIntegrity } from '../provisioning/authorization-verification.js';
import {
  buildUnsignedProvisioningAuthorization,
  P5_AUTHORIZATION_ISSUER,
  type ProvisioningAuthorizationSignerPort,
  signProvisioningAuthorization,
} from './provisioning-authorization-issuer.js';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const signer: ProvisioningAuthorizationSignerPort = {
  keyId: 'p5-test-1',
  algorithm: 'EdDSA',
  isConfigured: () => true,
  sign: async (c) => sign(null, Buffer.from(c, 'utf8'), privateKey).toString('base64'),
};
const keys = [{ keyId: 'p5-test-1', algorithm: 'EdDSA', publicKeyPem: publicKey.export({ type: 'spki', format: 'pem' }).toString() }];
const subject = {
  subscriptionId: '11111111-1111-4111-8111-111111111111',
  subscriptionStatus: 'ACTIVE',
  accountId: '22222222-2222-4222-8222-222222222222',
  verticalId: '33333333-3333-4333-8333-333333333333',
  entitlementSnapshotReference: '44444444-4444-4444-8444-444444444444',
  entitlementVersion: '1',
};
const base = { subject, correlationId: '55555555-5555-4555-8555-555555555555', idempotencyKey: 'k1', keyId: 'p5-test-1' };

describe('P5 provisioning authorization issuer', () => {
  it('issues an authorization the P7 verifier accepts (EdDSA)', async () => {
    const signed = await signProvisioningAuthorization(buildUnsignedProvisioningAuthorization(base), signer);
    const res = verifyAuthorizationIntegrity({ authorization: signed, keys, allowedIssuers: [P5_AUTHORIZATION_ISSUER] });
    expect(res.ok).toBe(true);
  });

  it('any tampering breaks the digest or signature', async () => {
    const signed = await signProvisioningAuthorization(buildUnsignedProvisioningAuthorization(base), signer);
    const tampered = { ...signed, vertical_id: '66666666-6666-4666-8666-666666666666' };
    expect(verifyAuthorizationIntegrity({ authorization: tampered, keys, allowedIssuers: [P5_AUTHORIZATION_ISSUER] }).reasonCode).toBe('DIGEST_MISMATCH');
  });

  it('refuses subscriptions P5 has not commercially authorized (a payment alone is not enough)', () => {
    for (const status of ['DRAFT', 'PENDING_APPROVAL', 'PENDING_ACTIVATION', 'SUSPENDED', 'CANCELLED']) {
      expect(() => buildUnsignedProvisioningAuthorization({ ...base, subject: { ...subject, subscriptionStatus: status } })).toThrow(/cannot authorize/);
    }
  });

  it('extra slots require an explicit P5 entitlement', () => {
    expect(() => buildUnsignedProvisioningAuthorization({ ...base, subject: { ...subject, environmentSlot: 'STAGING' } })).toThrow(/entitlement/);
  });

  it('fails closed when the signer is unavailable', async () => {
    await expect(
      signProvisioningAuthorization(buildUnsignedProvisioningAuthorization(base), { ...signer, isConfigured: () => false }),
    ).rejects.toThrow(/fail-closed/);
  });
});
