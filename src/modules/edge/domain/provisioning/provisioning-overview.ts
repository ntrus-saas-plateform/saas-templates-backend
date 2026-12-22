/**
 * P7 — Provisioning Overview (console dashboard, spec §3).
 *
 * Every indicator is derived from the *states* of its owning domain table —
 * never from raw row counts — and declares which states it counts so the
 * console can explain it. When a domain's table is not deployed the section is
 * reported UNAVAILABLE instead of a misleading zero. Indicators whose source of
 * truth lives outside P7 (e.g. commercial grace periods → P5/P6) are reported
 * NOT_TRACKED.
 */

export const OVERVIEW_SOURCES = [
  'provisioning_requests',
  'provisioning_authorizations',
  'tenant_lifecycle',
  'workflows',
  'workflow_human_tasks',
  'workflow_dead_letters',
  'activation_records',
  'vertical_control_endpoints',
  'placement_requests',
  'capacity_inventory',
  'reconciliation_findings',
] as const;
export type OverviewSource = (typeof OVERVIEW_SOURCES)[number];

/** Status → count, per source. `null` = source table not deployed. */
export type OverviewStateCounts = Record<OverviewSource, Record<string, number> | null>;

export type OverviewIndicatorStatus = 'OK' | 'UNAVAILABLE' | 'NOT_TRACKED';
export type OverviewTone = 'neutral' | 'positive' | 'warning' | 'critical';

export interface OverviewIndicator {
  readonly key: string;
  readonly value: number | null;
  readonly status: OverviewIndicatorStatus;
  readonly tone: OverviewTone;
  readonly source: OverviewSource | 'external';
  /** States counted — lets the console explain the figure. */
  readonly states: readonly string[];
  readonly href?: string;
}

interface IndicatorSpec {
  key: string;
  source: OverviewSource;
  states: readonly string[] | '*';
  /** Tone applied when value > 0. */
  alertTone?: OverviewTone;
  positive?: boolean;
  href?: string;
}

const WORKFLOW_IN_PROGRESS = ['CREATED', 'READY', 'RUNNING', 'WAITING', 'RETRY_PENDING', 'COMPENSATING'];

const SPECS: readonly IndicatorSpec[] = [
  { key: 'registeredTenants', source: 'tenant_lifecycle', states: '*', href: '/edge/provisioning/registry' },
  { key: 'activeTenants', source: 'tenant_lifecycle', states: ['ACTIVE'], positive: true, href: '/edge/provisioning/lifecycle' },
  { key: 'pendingRequests', source: 'provisioning_requests', states: ['REQUESTED'], href: '/edge/provisioning-requests' },
  { key: 'provisioningInProgress', source: 'workflows', states: WORKFLOW_IN_PROGRESS, href: '/edge/provisioning/workflows' },
  { key: 'provisioningSucceeded', source: 'activation_records', states: ['ACTIVE'], positive: true, href: '/edge/provisioning/readiness' },
  { key: 'provisioningFailed', source: 'workflows', states: ['FAILED', 'TIMED_OUT', 'COMPENSATION_FAILED'], alertTone: 'critical', href: '/edge/provisioning/workflows' },
  { key: 'requestsFailed', source: 'provisioning_requests', states: ['FAILED', 'REJECTED'], alertTone: 'warning', href: '/edge/provisioning-requests' },
  { key: 'suspendedTenants', source: 'tenant_lifecycle', states: ['SUSPENDING', 'SUSPENDED'], alertTone: 'warning', href: '/edge/provisioning/lifecycle' },
  { key: 'decommissioningTenants', source: 'tenant_lifecycle', states: ['ARCHIVING', 'DEPROVISIONING'], alertTone: 'warning', href: '/edge/provisioning/lifecycle' },
  { key: 'workflowsBlocked', source: 'workflows', states: ['PAUSED', 'WAITING_APPROVAL'], alertTone: 'warning', href: '/edge/provisioning/workflows' },
  { key: 'workflowsNeedIntervention', source: 'workflows', states: ['REQUIRES_INTERVENTION'], alertTone: 'critical', href: '/edge/provisioning/workflows' },
  { key: 'openHumanTasks', source: 'workflow_human_tasks', states: ['OPEN', 'ASSIGNED', 'IN_PROGRESS'], alertTone: 'warning', href: '/edge/provisioning/workflows' },
  { key: 'openDeadLetters', source: 'workflow_dead_letters', states: ['OPEN'], alertTone: 'critical', href: '/edge/provisioning/workflows' },
  { key: 'authorizationsAtRisk', source: 'provisioning_authorizations', states: ['REVOKED', 'EXPIRED'], alertTone: 'critical', href: '/edge/provisioning-requests' },
  { key: 'backendsUnavailable', source: 'vertical_control_endpoints', states: ['DEGRADED', 'UNAVAILABLE', 'QUARANTINED'], alertTone: 'critical', href: '/edge/provisioning/vertical-controls' },
  { key: 'capacityShortfalls', source: 'placement_requests', states: ['NO_CAPACITY', 'NO_COMPATIBLE_TARGET', 'REQUIRES_REVIEW'], alertTone: 'warning', href: '/edge/provisioning/capacity' },
  { key: 'staleCapacity', source: 'capacity_inventory', states: ['STALE'], alertTone: 'warning', href: '/edge/provisioning/capacity' },
  { key: 'openDivergences', source: 'reconciliation_findings', states: ['OPEN', 'REMEDIATING', 'QUARANTINED'], alertTone: 'warning', href: '/edge/provisioning/reconciliation' },
  { key: 'activationsPending', source: 'activation_records', states: ['READY_FOR_ACTIVATION', 'ACTIVATING'], href: '/edge/provisioning/readiness' },
];

function sum(counts: Record<string, number>, states: readonly string[] | '*'): number {
  if (states === '*') return Object.values(counts).reduce((a, b) => a + b, 0);
  return states.reduce((a, s) => a + (counts[s] ?? 0), 0);
}

export function buildOverviewIndicators(counts: OverviewStateCounts): OverviewIndicator[] {
  const out: OverviewIndicator[] = SPECS.map((spec) => {
    const bucket = counts[spec.source];
    const states = spec.states === '*' ? ['*'] : spec.states;
    if (!bucket) {
      return { key: spec.key, value: null, status: 'UNAVAILABLE', tone: 'neutral', source: spec.source, states, href: spec.href };
    }
    const value = sum(bucket, spec.states);
    const tone: OverviewTone =
      value > 0 ? (spec.alertTone ?? (spec.positive ? 'positive' : 'neutral')) : 'neutral';
    return { key: spec.key, value, status: 'OK', tone, source: spec.source, states, href: spec.href };
  });
  // Commercial grace periods are P5/P6 facts; P7 does not own them.
  out.splice(out.findIndex((i) => i.key === 'suspendedTenants') + 1, 0, {
    key: 'gracePeriodTenants',
    value: null,
    status: 'NOT_TRACKED',
    tone: 'neutral',
    source: 'external',
    states: [],
  });
  return out;
}

/** Severity breakdown for open reconciliation findings. */
export function findingSeverityBreakdown(
  bySeverity: Record<string, number> | null,
): Record<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', number> | null {
  if (!bySeverity) return null;
  return {
    LOW: bySeverity.LOW ?? 0,
    MEDIUM: bySeverity.MEDIUM ?? 0,
    HIGH: bySeverity.HIGH ?? 0,
    CRITICAL: bySeverity.CRITICAL ?? 0,
  };
}

export interface OverviewActivityItem {
  readonly kind:
    | 'request'
    | 'workflow_failed'
    | 'workflow_intervention'
    | 'human_task'
    | 'activation'
    | 'lifecycle'
    | 'divergence'
    | 'backend';
  readonly id: string;
  readonly status: string;
  readonly verticalId: string | null;
  readonly tenantId: string | null;
  readonly label: string;
  readonly at: string;
  readonly href: string;
}

export interface ProvisioningOverviewFilters {
  readonly verticalId?: string;
  readonly environmentSlot?: string;
  readonly from?: Date;
  readonly to?: Date;
}

export interface ProvisioningOverview {
  readonly generatedAt: string;
  readonly filters: {
    verticalId: string | null;
    environmentSlot: string | null;
    from: string | null;
    to: string | null;
  };
  readonly indicators: OverviewIndicator[];
  readonly divergencesBySeverity: ReturnType<typeof findingSeverityBreakdown>;
  readonly sources: Record<OverviewSource, 'OK' | 'UNAVAILABLE'>;
  readonly queues: {
    readonly recentRequests: OverviewActivityItem[];
    readonly interventions: OverviewActivityItem[];
    readonly failures: OverviewActivityItem[];
    readonly recentActivations: OverviewActivityItem[];
    readonly recentLifecycle: OverviewActivityItem[];
    readonly divergences: OverviewActivityItem[];
    readonly backendAlerts: OverviewActivityItem[];
  };
}

export interface ProvisioningOverviewSnapshot {
  counts: OverviewStateCounts;
  findingsBySeverity: Record<string, number> | null;
  queues: {
    recentRequests: OverviewActivityItem[];
    interventions: OverviewActivityItem[];
    failures: OverviewActivityItem[];
    recentActivations: OverviewActivityItem[];
    recentLifecycle: OverviewActivityItem[];
    divergences: OverviewActivityItem[];
    backendAlerts: OverviewActivityItem[];
  };
}

export interface ProvisioningOverviewRepositoryPort {
  snapshot(filters: ProvisioningOverviewFilters): Promise<ProvisioningOverviewSnapshot>;
}
export const PROVISIONING_OVERVIEW_REPOSITORY_PORT = Symbol('PROVISIONING_OVERVIEW_REPOSITORY_PORT');
