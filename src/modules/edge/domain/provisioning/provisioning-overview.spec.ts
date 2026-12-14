import { describe, expect, it } from 'vitest';
import {
  OVERVIEW_SOURCES,
  buildOverviewIndicators,
  findingSeverityBreakdown,
  type OverviewStateCounts,
} from './provisioning-overview.js';

function counts(partial: Partial<OverviewStateCounts>): OverviewStateCounts {
  const base = Object.fromEntries(OVERVIEW_SOURCES.map((s) => [s, {}])) as OverviewStateCounts;
  return { ...base, ...partial };
}
const byKey = (c: OverviewStateCounts) =>
  Object.fromEntries(buildOverviewIndicators(c).map((i) => [i.key, i]));

describe('buildOverviewIndicators', () => {
  it('counts states, not rows', () => {
    const k = byKey(
      counts({
        tenant_lifecycle: { ACTIVE: 4, SUSPENDED: 2, DEPROVISIONING: 1, ARCHIVED: 3 },
        workflows: { RUNNING: 2, RETRY_PENDING: 1, SUCCEEDED: 40, REQUIRES_INTERVENTION: 1, PAUSED: 1 },
      }),
    );
    expect(k.registeredTenants.value).toBe(10);
    expect(k.activeTenants.value).toBe(4);
    expect(k.suspendedTenants.value).toBe(2);
    expect(k.decommissioningTenants.value).toBe(1);
    expect(k.provisioningInProgress.value).toBe(3);
    expect(k.workflowsNeedIntervention.value).toBe(1);
    expect(k.workflowsNeedIntervention.tone).toBe('critical');
    expect(k.workflowsBlocked.value).toBe(1);
  });

  it('reports UNAVAILABLE (not zero) when a domain table is not deployed', () => {
    const k = byKey(counts({ reconciliation_findings: null }));
    expect(k.openDivergences.status).toBe('UNAVAILABLE');
    expect(k.openDivergences.value).toBeNull();
  });

  it('never fakes commercial grace periods — owned by P5/P6', () => {
    const k = byKey(counts({}));
    expect(k.gracePeriodTenants.status).toBe('NOT_TRACKED');
    expect(k.gracePeriodTenants.value).toBeNull();
  });

  it('keeps alert tones neutral at zero', () => {
    const k = byKey(counts({}));
    expect(k.backendsUnavailable.value).toBe(0);
    expect(k.backendsUnavailable.tone).toBe('neutral');
  });
});

describe('findingSeverityBreakdown', () => {
  it('fills missing severities and preserves null', () => {
    expect(findingSeverityBreakdown({ HIGH: 2 })).toEqual({ LOW: 0, MEDIUM: 0, HIGH: 2, CRITICAL: 0 });
    expect(findingSeverityBreakdown(null)).toBeNull();
  });
});
