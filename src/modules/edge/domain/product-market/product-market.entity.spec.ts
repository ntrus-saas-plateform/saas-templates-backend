import { describe, expect, it } from 'vitest';
import {
  assertProductMarketReadinessTransition,
  canTransitionProductMarketReadiness,
  evaluateProductMarketReadiness,
  ProductMarketReadinessResult,
  ProductMarketReadinessStatus,
} from './product-market.entity.js';

describe('product-market readiness domain', () => {
  it('blocks illegal assessment transitions', () => {
    expect(
      canTransitionProductMarketReadiness('APPROVED', 'REJECTED'),
    ).toBe(false);
    expect(() =>
      assertProductMarketReadinessTransition('APPROVED', 'REJECTED'),
    ).toThrow(/Illegal product-market readiness transition/);
  });

  it('allows APPROVED from READY_FOR_REVIEW', () => {
    expect(
      canTransitionProductMarketReadiness('READY_FOR_REVIEW', 'APPROVED'),
    ).toBe(true);
  });

  it('evaluates mandatory blockers for unknown dimensions', () => {
    const out = evaluateProductMarketReadiness({
      productVerticalId: 'v1',
      marketVerticalId: 'v1',
      targetStatus: 'TARGETED',
      marketStatus: 'ACTIVE',
      marketAssessments: [],
      productLifecycleStatus: 'PUBLISHED',
    });
    expect(out.result).toBe(ProductMarketReadinessResult.BLOCKED);
    expect(out.status).toBe(ProductMarketReadinessStatus.BLOCKED);
    expect(out.blockers.some((b) => b.startsWith('mandatory_dimension'))).toBe(
      true,
    );
  });

  it('reaches READY_FOR_REVIEW when mandatory dimensions have provenance', () => {
    const out = evaluateProductMarketReadiness({
      productVerticalId: 'v1',
      marketVerticalId: 'v1',
      targetStatus: 'ACTIVE',
      marketStatus: 'ACTIVE',
      marketAssessments: [
        { dimension: 'regulatory', unknown: false, sourceRef: 'doc-1' },
        { dimension: 'localization', unknown: false, sourceRef: 'doc-2' },
        { dimension: 'currency', unknown: false, sourceRef: 'doc-3' },
      ],
      productLifecycleStatus: 'PUBLISHED',
    });
    expect(out.result).toBe(ProductMarketReadinessResult.READY);
    expect(out.status).toBe(ProductMarketReadinessStatus.READY_FOR_REVIEW);
    expect(out.blockers).toHaveLength(0);
  });

  it('cannot approve while blocked — transition still legal but use-case enforces', () => {
    expect(
      canTransitionProductMarketReadiness('BLOCKED', 'APPROVED'),
    ).toBe(false);
  });
});
