import { describe, expect, it, vi } from 'vitest';
import { UpdateOpportunityUseCase } from './sales-opportunity.use-cases.js';
import type { SalesRepositoryPort } from '../../domain/ports/sales-repository.port.js';

function useCase() {
  const sales = {
    getOpportunity: vi.fn().mockResolvedValue({ id: 'o1', status: 'OPEN' }),
    updateOpportunity: vi.fn().mockResolvedValue({ id: 'o1' }),
  } as unknown as SalesRepositoryPort;
  return { sales, uc: new UpdateOpportunityUseCase(sales) };
}

describe('UpdateOpportunityUseCase validation', () => {
  it.each([
    [{ probability: 1.5 }, /fraction between 0 and 1/],
    [{ currency: 'usd' }, /three-letter/],
    [{ estimatedValue: -1 }, /zero or more/],
    [{ forecastCategory: 'MAYBE' }, /forecast category/],
    [{ name: '  ' }, /name is required/],
    [{ expectedCloseDate: 'not-a-date' }, /valid date/],
  ])('rejects %o', async (patch, message) => {
    const { sales, uc } = useCase();
    await expect(uc.execute({ actorId: 'a', id: 'o1', ...patch })).rejects.toThrow(message);
    expect(sales.updateOpportunity).not.toHaveBeenCalled();
  });

  it('saves a valid change', async () => {
    const { sales, uc } = useCase();
    await uc.execute({
      actorId: 'a',
      id: 'o1',
      probability: 0.4,
      currency: 'EUR',
      estimatedValue: 1200,
      forecastCategory: 'COMMIT',
      expectedCloseDate: '2027-03-31',
    });
    expect(sales.updateOpportunity).toHaveBeenCalledOnce();
  });
});
