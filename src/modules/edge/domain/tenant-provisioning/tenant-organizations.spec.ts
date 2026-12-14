import { describe, expect, it } from 'vitest';
import { planTenantOrganizations } from './tenant-organizations.js';

const TENANT = '9227d2d9-a908-4c72-8f51-d70700ac71ed';
const plan = (declared: unknown, max: unknown) =>
  planTenantOrganizations({
    tenantId: TENANT,
    declared,
    defaultName: 'Supermarché Démo',
    entitlements: { quotas: max === undefined ? {} : { max_organizations: max } },
  });
const codeOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (e) {
    return (e as { details?: Array<{ code?: string }> }).details?.[0]?.code;
  }
  return 'NO_ERROR';
};

describe('planTenantOrganizations', () => {
  it('defaults to one primary organization', () => {
    expect(plan(undefined, 1)).toEqual([
      { name: 'Supermarché Démo', slug: 'supermarche-demo', isPrimary: true, alias: 't-9227d2d9a908' },
    ]);
  });

  it('accepts several organizations within the plan, with tenant-prefixed aliases', () => {
    const orgs = plan([{ name: 'Siège' }, { name: 'Dépôt Nord' }], 3);
    expect(orgs.map((o) => [o.alias, o.isPrimary])).toEqual([
      ['t-9227d2d9a908', true],
      ['t-9227d2d9a908-depot-nord', false],
    ]);
  });

  it('honours an explicit primary', () => {
    expect(plan([{ name: 'A' }, { name: 'B', isPrimary: true }], 2).map((o) => o.isPrimary)).toEqual([false, true]);
  });

  it('refuses instead of truncating above the plan', () => {
    expect(codeOf(() => plan([{ name: 'A' }, { name: 'B' }], 1))).toBe('ORGANIZATION_QUOTA_EXCEEDED');
  });

  it.each([undefined, null, 0, 'many'])('fails closed on an unusable quota (%s)', (max) => {
    expect(codeOf(() => plan(undefined, max))).toBe('ORGANIZATION_QUOTA_UNAVAILABLE');
  });

  it('refuses duplicates and two primaries', () => {
    expect(codeOf(() => plan([{ name: 'Dépôt' }, { name: 'depot' }], 5))).toBe('ORGANIZATION_DUPLICATE');
    expect(codeOf(() => plan([{ name: 'A', isPrimary: true }, { name: 'B', isPrimary: true }], 5))).toBe(
      'ORGANIZATION_PRIMARY_AMBIGUOUS',
    );
  });
});
