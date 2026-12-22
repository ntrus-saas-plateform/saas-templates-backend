import { describe, expect, it } from 'vitest';
import {
  HOSPITALITY_PLANS,
  HOSPITALITY_BRAND_CODE,
  hospitalityPlannedCapsAreQuotaOnly,
} from './okapi-hospitality-catalog.seed.js';
import { bindingForVerticalCode } from './vertical-family-bindings.js';

describe('okapi-hospitality-catalog', () => {
  it('keeps vertical INTERNAL_ONLY in bindings', () => {
    expect(bindingForVerticalCode(HOSPITALITY_BRAND_CODE)?.commercialAvailability).toBe(
      'INTERNAL_ONLY',
    );
  });

  it('maps all plans to HOTEL_HOSPITALITY', () => {
    expect(HOSPITALITY_PLANS).toHaveLength(4);
    expect(HOSPITALITY_PLANS.every((p) => p.bbProfileCode === 'HOTEL_HOSPITALITY')).toBe(true);
    expect(hospitalityPlannedCapsAreQuotaOnly()).toBe(true);
  });
});
