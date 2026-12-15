import { describe, expect, it, vi } from 'vitest';
import { CreateFxRateUseCase, CreateSettlementBatchUseCase } from './billing-ops.use-cases.js';
import type { BillingRepositoryPort } from '../../domain/ports/billing-repository.port.js';

const repo = () =>
  ({
    createSettlementBatch: vi.fn(async (input: unknown) => input),
    createFxRate: vi.fn(async (input: unknown) => input),
  }) as unknown as BillingRepositoryPort & {
    createSettlementBatch: ReturnType<typeof vi.fn>;
    createFxRate: ReturnType<typeof vi.fn>;
  };

const settlement = {
  provider: 'stripe',
  settlementDate: '2026-12-14',
  grossAmount: '1000.00',
  fees: '29.00',
  refunds: '50.00',
  chargebacks: '0',
  netAmount: '921.00',
  currency: 'EUR',
};

describe('CreateSettlementBatchUseCase', () => {
  it('records a balanced provider statement', async () => {
    const billing = repo();
    await new CreateSettlementBatchUseCase(billing).execute(settlement);
    expect(billing.createSettlementBatch).toHaveBeenCalledWith(expect.objectContaining({ netAmount: '921.00' }));
  });

  it('refuses a statement whose net does not balance, a bad amount or currency', async () => {
    const billing = repo();
    const uc = new CreateSettlementBatchUseCase(billing);
    await expect(uc.execute({ ...settlement, netAmount: '950.00' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(uc.execute({ ...settlement, grossAmount: '1 000' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(uc.execute({ ...settlement, currency: 'eur' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(billing.createSettlementBatch).not.toHaveBeenCalled();
  });
});

describe('CreateFxRateUseCase', () => {
  it('accepts a positive rate between two currencies', async () => {
    const billing = repo();
    await new CreateFxRateUseCase(billing).execute({ baseCurrency: 'EUR', quoteCurrency: 'XAF', rate: '655.957' });
    expect(billing.createFxRate).toHaveBeenCalled();
  });

  it('refuses the same currency twice or a non-positive rate', async () => {
    const billing = repo();
    const uc = new CreateFxRateUseCase(billing);
    await expect(uc.execute({ baseCurrency: 'EUR', quoteCurrency: 'EUR', rate: '1' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(uc.execute({ baseCurrency: 'EUR', quoteCurrency: 'USD', rate: '0' })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(billing.createFxRate).not.toHaveBeenCalled();
  });
});
