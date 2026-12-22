import { describe, expect, it } from 'vitest';
import {
  EDGE_VERTICAL_FAMILY_BINDINGS,
  assertSellableOrThrow,
  bindingForVerticalCode,
  defaultProfileForVerticalCode,
  toBbVerticalProfileBindingsJson,
} from './vertical-family-bindings.js';

describe('vertical-family-bindings', () => {
  it('covers all ADR-055 Edge Vertical Tenants in roadmap', () => {
    const codes = EDGE_VERTICAL_FAMILY_BINDINGS.map((b) => b.verticalCode);
    expect(codes).toEqual(
      expect.arrayContaining([
        'SYNTIX_PHARMA',
        'OKAPI_RESTAURANT',
        'OKAPI_RETAIL',
        'OKAPI_HOSPITALITY',
        'OKAPI_MANUFACTURING',
        'OKAPI_EQUIPMENT_RENTAL',
      ]),
    );
  });

  it('only beachhead verticals are AVAILABLE', () => {
    const available = EDGE_VERTICAL_FAMILY_BINDINGS.filter(
      (b) => b.commercialAvailability === 'AVAILABLE',
    ).map((b) => b.verticalCode);
    expect(available.sort()).toEqual(['OKAPI_RESTAURANT', 'SYNTIX_PHARMA'].sort());
  });

  it('maps default BB profiles', () => {
    expect(defaultProfileForVerticalCode('SYNTIX_PHARMA')).toBe('PHARMACY');
    expect(defaultProfileForVerticalCode('OKAPI_RESTAURANT')).toBe('RESTAURANT');
    expect(defaultProfileForVerticalCode('OKAPI_RETAIL')).toBe('SUPERMARKET');
    expect(defaultProfileForVerticalCode('OKAPI_HOSPITALITY')).toBe('HOTEL_HOSPITALITY');
  });

  it('refuses selling PLANNED verticals', () => {
    const retail = bindingForVerticalCode('OKAPI_RETAIL')!;
    expect(() => assertSellableOrThrow(retail)).toThrow(/VERTICAL_NOT_SELLABLE/);
  });

  it('exports BB bindings JSON shape', () => {
    const parsed = JSON.parse(toBbVerticalProfileBindingsJson()) as Array<{
      verticalCode: string;
      profileCode: string;
    }>;
    expect(parsed.length).toBe(EDGE_VERTICAL_FAMILY_BINDINGS.length);
    expect(parsed.find((r) => r.verticalCode === 'OKAPI_HOSPITALITY')?.profileCode).toBe(
      'HOTEL_HOSPITALITY',
    );
  });
});
