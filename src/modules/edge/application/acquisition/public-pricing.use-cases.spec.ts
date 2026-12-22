import { describe, expect, it } from 'vitest';
import type { FxRate } from '../../domain/ports/billing-repository.port.js';
import { GetPublicPricingUseCase, resolvePublicRates } from './public-pricing.use-cases.js';

const fx = (
  base: string,
  quote: string,
  rate: string,
  version: number,
  at = '2026-12-01T00:00:00Z',
): FxRate => ({
  id: `${base}${quote}${version}`,
  baseCurrency: base,
  quoteCurrency: quote,
  rate,
  source: 'console',
  version,
  effectiveAt: new Date(at),
});

describe('resolvePublicRates', () => {
  it('keeps the latest version per pair and derives inverse rates', () => {
    const rates = resolvePublicRates(
      [
        fx('USD', 'CDF', '2800', 1),
        fx('USD', 'CDF', '2850', 2),
        fx('EUR', 'USD', '1.25', 1),
        fx('USD', 'USD', '1', 1),
      ],
      'USD',
    );
    expect(rates).toEqual([
      expect.objectContaining({ currency: 'CDF', rate: '2850', direct: true, version: 2 }),
      expect.objectContaining({ currency: 'EUR', rate: '0.8', direct: false }),
    ]);
  });

  it('prefers a direct rate over a derived one', () => {
    const rates = resolvePublicRates(
      [fx('USD', 'XAF', '600', 1), fx('XAF', 'USD', '0.002', 1)],
      'USD',
    );
    expect(rates).toEqual([expect.objectContaining({ currency: 'XAF', rate: '600' })]);
  });
});

describe('GetPublicPricingUseCase', () => {
  it('returns published plans with amounts of published price books only', async () => {
    const plan = (id: string, status: string) => ({
      id,
      code: id.toUpperCase(),
      name: id,
      description: null,
      productId: 'prod-1',
      verticalId: 'v',
      planTier: 'LITE',
      solutionPackageId: null,
      status,
      version: 1,
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const commercial = {
      listPlans: async () => [plan('lite', 'PUBLISHED'), plan('draft', 'DRAFT')],
      listPriceBooks: async () => [
        { id: 'pb-pub', status: 'PUBLISHED', currency: 'USD' },
        { id: 'pb-draft', status: 'DRAFT', currency: 'USD' },
      ],
      listPriceBookEntries: async (id: string) =>
        id === 'pb-pub'
          ? [
              {
                id: 'e1',
                priceBookId: id,
                commercialItemType: 'PLAN',
                commercialItemId: 'lite',
                currency: 'USD',
                amount: '25.00',
                billingFrequency: 'MONTHLY',
                conditions: { priceSource: 'MEASURED' },
              },
              {
                id: 'e2',
                priceBookId: id,
                commercialItemType: 'PLAN',
                commercialItemId: 'draft',
                currency: 'USD',
                amount: '99.00',
                billingFrequency: 'MONTHLY',
              },
            ]
          : [
              {
                id: 'e3',
                priceBookId: id,
                commercialItemType: 'PLAN',
                commercialItemId: 'lite',
                currency: 'USD',
                amount: '1.00',
                billingFrequency: 'MONTHLY',
              },
            ],
    };
    const billing = { listFxRates: async () => [fx('USD', 'CDF', '2850', 1)] };
    const result = await new GetPublicPricingUseCase(
      commercial as never,
      billing as never,
    ).execute();

    expect(result.baseCurrency).toBe('USD');
    expect(result.rates.map((r) => r.currency)).toEqual(['CDF']);
    expect(result.plans).toHaveLength(1);
    expect(result.plans[0].prices).toEqual([
      { currency: 'USD', amount: '25.00', billingFrequency: 'MONTHLY' },
    ]);
  });
});
