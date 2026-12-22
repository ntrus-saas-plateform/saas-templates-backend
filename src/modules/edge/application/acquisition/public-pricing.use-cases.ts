/**
 * Public pricing for the marketing site: published plans with the amounts of
 * PUBLISHED price books, plus the latest exchange rates of the Edge FX registry.
 *
 * Amounts are never invented here: a plan without a published price entry is
 * returned with an empty `prices` list. Conversion to other currencies is done
 * by the client with `rates` (each rate = units of `currency` for 1 base unit),
 * so any currency an administrator adds in the console becomes available.
 */

import type {
  CommercialPlan,
  CommercialRepositoryPort,
  PriceBookEntry,
} from '../../domain/ports/commercial-repository.port.js';
import type {
  BillingRepositoryPort,
  FxRate,
} from '../../domain/ports/billing-repository.port.js';

export const PUBLIC_PRICING_BASE_CURRENCY = 'USD';

export type PublicPlanPrice = {
  currency: string;
  amount: string;
  billingFrequency: string | null;
};

export type PublicPricingPlan = {
  id: string;
  code: string;
  name: string;
  tier: string;
  verticalId: string;
  prices: PublicPlanPrice[];
};

export type PublicFxRate = {
  /** Units of `currency` for 1 unit of the base currency. */
  currency: string;
  rate: string;
  /** true when entered as BASE→currency; false when derived from currency→BASE. */
  direct: boolean;
  source: string;
  version: number;
  effectiveAt: string;
};

export type PublicPricing = {
  baseCurrency: string;
  rates: PublicFxRate[];
  plans: PublicPricingPlan[];
};

const isPublished = (status: unknown) => String(status ?? '').toUpperCase() === 'PUBLISHED';

/** Latest rate per (base, quote) pair: highest version, then most recent. */
function latestByPair(rows: readonly FxRate[]): FxRate[] {
  const best = new Map<string, FxRate>();
  for (const row of rows) {
    const key = `${row.baseCurrency.toUpperCase()}/${row.quoteCurrency.toUpperCase()}`;
    const current = best.get(key);
    if (
      !current ||
      row.version > current.version ||
      (row.version === current.version &&
        new Date(row.effectiveAt).getTime() > new Date(current.effectiveAt).getTime())
    ) {
      best.set(key, row);
    }
  }
  return [...best.values()];
}

export function resolvePublicRates(rows: readonly FxRate[], base: string): PublicFxRate[] {
  const baseCode = base.toUpperCase();
  const out = new Map<string, PublicFxRate>();
  const latest = latestByPair(rows);
  // Direct rates (BASE → X) win over derived ones.
  for (const row of latest) {
    const from = row.baseCurrency.toUpperCase();
    const to = row.quoteCurrency.toUpperCase();
    const value = Number(row.rate);
    if (from !== baseCode || to === baseCode || !(value > 0)) continue;
    out.set(to, {
      currency: to,
      rate: String(row.rate),
      direct: true,
      source: row.source,
      version: row.version,
      effectiveAt: new Date(row.effectiveAt).toISOString(),
    });
  }
  for (const row of latest) {
    const from = row.baseCurrency.toUpperCase();
    const to = row.quoteCurrency.toUpperCase();
    const value = Number(row.rate);
    if (to !== baseCode || from === baseCode || out.has(from) || !(value > 0)) continue;
    out.set(from, {
      currency: from,
      rate: String(Number((1 / value).toPrecision(12))),
      direct: false,
      source: row.source,
      version: row.version,
      effectiveAt: new Date(row.effectiveAt).toISOString(),
    });
  }
  return [...out.values()].sort((a, b) => a.currency.localeCompare(b.currency));
}

export class GetPublicPricingUseCase {
  constructor(
    private readonly commercial: CommercialRepositoryPort,
    private readonly billing: BillingRepositoryPort,
  ) {}

  async execute(input?: { verticalId?: string }): Promise<PublicPricing> {
    const [plans, books, fx] = await Promise.all([
      this.commercial.listPlans(input?.verticalId),
      this.commercial.listPriceBooks(input?.verticalId),
      this.billing.listFxRates(),
    ]);

    const publishedPlans = plans.filter((plan) => isPublished(plan.status));
    const planIds = new Set(publishedPlans.map((plan) => plan.id));

    const pricesByPlan = new Map<string, PublicPlanPrice[]>();
    for (const book of books.filter((b) => isPublished(b.status))) {
      const entries: readonly PriceBookEntry[] = await this.commercial.listPriceBookEntries(
        book.id,
      );
      for (const entry of entries) {
        if (String(entry.commercialItemType).toUpperCase() !== 'PLAN') continue;
        if (!planIds.has(entry.commercialItemId)) continue;
        const source = String(entry.conditions?.priceSource ?? '').toUpperCase();
        if (source === 'NEEDS_RESEARCH') continue;
        const list = pricesByPlan.get(entry.commercialItemId) ?? [];
        list.push({
          currency: (entry.currency || book.currency).toUpperCase(),
          amount: String(entry.amount),
          billingFrequency: entry.billingFrequency,
        });
        pricesByPlan.set(entry.commercialItemId, list);
      }
    }

    return {
      baseCurrency: PUBLIC_PRICING_BASE_CURRENCY,
      rates: resolvePublicRates(fx, PUBLIC_PRICING_BASE_CURRENCY),
      plans: publishedPlans.map((plan: CommercialPlan) => ({
        id: plan.id,
        code: plan.code,
        name: plan.name,
        tier: String(plan.planTier),
        verticalId: plan.verticalId,
        prices: pricesByPlan.get(plan.id) ?? [],
      })),
    };
  }
}
