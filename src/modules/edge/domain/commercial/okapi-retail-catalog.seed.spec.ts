import { describe, expect, it } from 'vitest';
import {
  RETAIL_PLANS,
  RETAIL_BRAND_CODE,
  retailPlannedCapsAreQuotaOnly,
} from './okapi-retail-catalog.seed.js';
import { bindingForVerticalCode } from './vertical-family-bindings.js';

describe('okapi-retail-catalog', () => {
  it('keeps vertical INTERNAL_ONLY in bindings', () => {
    expect(bindingForVerticalCode(RETAIL_BRAND_CODE)?.commercialAvailability).toBe(
      'INTERNAL_ONLY',
    );
  });

  it('has distinct Lite→Enterprise tiers', () => {
    expect(RETAIL_PLANS.map((p) => p.tier)).toEqual([
      'LITE',
      'PROFESSIONAL',
      'BUSINESS',
      'ENTERPRISE',
    ]);
    expect(RETAIL_PLANS.every((p) => p.bbProfileCode === 'SUPERMARKET')).toBe(true);
    expect(retailPlannedCapsAreQuotaOnly()).toBe(true);
  });
});
