import {
  OVERVIEW_SOURCES,
  buildOverviewIndicators,
  findingSeverityBreakdown,
  type OverviewSource,
  type ProvisioningOverview,
  type ProvisioningOverviewFilters,
  type ProvisioningOverviewRepositoryPort,
} from '../../domain/provisioning/provisioning-overview.js';

/** P7 console dashboard (spec §3) — read-only, state-derived indicators. */
export class GetProvisioningOverviewUseCase {
  constructor(private readonly repo: ProvisioningOverviewRepositoryPort) {}

  async execute(filters: ProvisioningOverviewFilters): Promise<ProvisioningOverview> {
    const snap = await this.repo.snapshot(filters);
    const sources = Object.fromEntries(
      OVERVIEW_SOURCES.map((s) => [s, snap.counts[s] ? 'OK' : 'UNAVAILABLE']),
    ) as Record<OverviewSource, 'OK' | 'UNAVAILABLE'>;
    return {
      generatedAt: new Date().toISOString(),
      filters: {
        verticalId: filters.verticalId ?? null,
        environmentSlot: filters.environmentSlot ?? null,
        from: filters.from?.toISOString() ?? null,
        to: filters.to?.toISOString() ?? null,
      },
      indicators: buildOverviewIndicators(snap.counts),
      divergencesBySeverity: findingSeverityBreakdown(snap.findingsBySeverity),
      sources,
      queues: snap.queues,
    };
  }
}
