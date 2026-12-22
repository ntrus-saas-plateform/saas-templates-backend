import 'reflect-metadata';
import { describe, expect, it, vi } from 'vitest';
import { EDGE_PERMISSIONS_KEY } from '../../../../shared/auth/decorators.js';
import { EdgeBillingController } from './billing.controller.js';
import { EdgeMarketingController } from './marketing.controller.js';
import { EdgePlatformOperationsController } from './platform-operations.controller.js';
import { ListMarketingDeliveriesUseCase } from '../../application/marketing/marketing-orchestration.use-cases.js';
import { ListStatusPublicationsUseCase } from '../../application/platform-operations/operations.use-cases.js';

/** Read-only lists the console picks records from. */
describe('choice lists', () => {
  it.each([
    [EdgeBillingController.prototype.listPeriodsHandler, 'platform:billing:invoices:read'],
    [EdgeMarketingController.prototype.deliveries, 'platform:marketing:integrations:manage'],
    [
      EdgePlatformOperationsController.prototype.getStatusPublications,
      'platform:operations:status:read',
    ],
  ])('%o requires %s', (handler, permission) => {
    expect(Reflect.getMetadata(EDGE_PERMISSIONS_KEY, handler)).toContain(permission);
  });

  it('tells which publications the caller wrote', async () => {
    const listStatusPublications = vi.fn().mockResolvedValue({
      items: [
        { id: 'a', authorId: 'me' },
        { id: 'b', authorId: 'other' },
      ],
      total: 2,
    });
    const result = await new ListStatusPublicationsUseCase({
      listStatusPublications,
    } as never).execute({ actorId: 'me', status: 'PENDING_APPROVAL' });
    expect(result.items.map((p) => p.authoredByMe)).toEqual([true, false]);
    expect(listStatusPublications).toHaveBeenCalledWith({ status: 'PENDING_APPROVAL' });
  });

  it('keeps the page of deliveries within bounds', async () => {
    const listDeliveryAttempts = vi.fn();
    const list = new ListMarketingDeliveriesUseCase({ listDeliveryAttempts } as never);
    await list.execute({ limit: 9999, offset: -5 });
    await list.execute({ limit: Number('abc') });
    expect(listDeliveryAttempts.mock.calls).toEqual([
      [{ limit: 200, offset: 0 }],
      [{ limit: 50, offset: 0 }],
    ]);
  });
});
