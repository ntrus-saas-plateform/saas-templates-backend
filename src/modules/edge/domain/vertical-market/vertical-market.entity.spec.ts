import { describe, expect, it } from 'vitest';
import {
  assertVerticalMarketReadinessTransition,
  canTransitionVerticalMarketReadiness,
  evaluateVerticalMarketReadiness,
  VerticalMarketReadinessResult,
  VerticalMarketReadinessStatus,
} from './vertical-market.entity.js';

describe('vertical-market readiness domain', () => {
  it('blocks illegal assessment transitions', () => {
    expect(
      canTransitionVerticalMarketReadiness('APPROVED', 'REJECTED'),
    ).toBe(false);
    expect(() =>
      assertVerticalMarketReadinessTransition('APPROVED', 'REJECTED'),
    ).toThrow(/Illegal vertical-market readiness transition/);
  });

  it('allows APPROVED from READY_FOR_REVIEW', () => {
    expect(
      canTransitionVerticalMarketReadiness('READY_FOR_REVIEW', 'APPROVED'),
    ).toBe(true);
  });

  it('evaluates mandatory blockers for unknown dimensions', () => {
    const out = evaluateVerticalMarketReadiness({
      verticalId: 'v1',
      marketVerticalId: 'v1',
      targetStatus: 'TARGETED',
      marketStatus: 'ACTIVE',
      marketAssessments: [],
      verticalLifecycleStatus: 'PUBLISHED',
    });
    expect(out.result).toBe(VerticalMarketReadinessResult.BLOCKED);
    expect(out.status).toBe(VerticalMarketReadinessStatus.BLOCKED);
    expect(out.blockers.some((b) => b.startsWith('mandatory_dimension'))).toBe(
      true,
    );
  });

  it('reaches READY_FOR_REVIEW when mandatory dimensions have provenance', () => {
    const out = evaluateVerticalMarketReadiness({
      verticalId: 'v1',
      marketVerticalId: 'v1',
      targetStatus: 'ACTIVE',
      marketStatus: 'ACTIVE',
      marketAssessments: [
        { dimension: 'regulatory', unknown: false, sourceRef: 'doc-1' },
        { dimension: 'localization', unknown: false, sourceRef: 'doc-2' },
        { dimension: 'currency', unknown: false, sourceRef: 'doc-3' },
      ],
      verticalLifecycleStatus: 'PUBLISHED',
    });
    expect(out.result).toBe(VerticalMarketReadinessResult.READY);
    expect(out.status).toBe(VerticalMarketReadinessStatus.READY_FOR_REVIEW);
    expect(out.blockers).toHaveLength(0);
  });

  it('cannot approve while blocked — transition still legal but use-case enforces', () => {
    expect(
      canTransitionVerticalMarketReadiness('BLOCKED', 'APPROVED'),
    ).toBe(false);
  });
});
