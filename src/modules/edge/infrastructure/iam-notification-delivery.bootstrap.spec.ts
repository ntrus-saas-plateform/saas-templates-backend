import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IamNotificationDeliveryBootstrap } from './iam-notification-delivery.bootstrap.js';

describe('IamNotificationDeliveryBootstrap', () => {
  const pendingNotification = {
    id: 'notification-1',
    event_type: 'edge.iam.access_review.created',
    recipient_email: 'reviewer@example.com',
  };
  let handler: (() => Promise<void>) | undefined;
  let iam: {
    accessReviewDueSoonList: ReturnType<typeof vi.fn>;
    iamNotificationCreate: ReturnType<typeof vi.fn>;
    iamNotificationPendingList: ReturnType<typeof vi.fn>;
    iamNotificationUpdateDelivery: ReturnType<typeof vi.fn>;
  };
  let emailSender: { send: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    handler = undefined;
    iam = {
      accessReviewDueSoonList: vi.fn().mockResolvedValue([]),
      iamNotificationCreate: vi.fn().mockResolvedValue(undefined),
      iamNotificationPendingList: vi
        .fn()
        .mockResolvedValue([pendingNotification]),
      iamNotificationUpdateDelivery: vi.fn().mockResolvedValue(undefined),
    };
    emailSender = {
      send: vi.fn().mockResolvedValue({ sent: true, provider: 'smtp' }),
    };
  });

  function createBootstrap() {
    const scheduler = {
      register: vi.fn((job: { handler: () => Promise<void> }) => {
        handler = job.handler;
      }),
    };
    const bootstrap = new IamNotificationDeliveryBootstrap(
      scheduler as never,
      iam as never,
      emailSender as never,
    );
    bootstrap.onModuleInit();
    return scheduler;
  }

  it('registers a distributed scheduled worker and records successful delivery', async () => {
    const scheduler = createBootstrap();
    expect(scheduler.register).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'edge-iam-notification-delivery',
        cronExpression: 'every:30s',
      }),
    );

    await handler?.();

    expect(emailSender.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'reviewer@example.com',
        text: expect.stringContaining('access review'),
      }),
    );
    expect(iam.iamNotificationUpdateDelivery).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'notification-1',
        status: 'SENT',
        error: null,
      }),
    );
  });

  it('marks unknown events as skipped without sending untrusted payloads', async () => {
    iam.iamNotificationPendingList.mockResolvedValue([
      { ...pendingNotification, event_type: 'unknown', payload: { secret: 'private' } },
    ]);
    createBootstrap();

    await handler?.();

    expect(emailSender.send).not.toHaveBeenCalled();
    expect(iam.iamNotificationUpdateDelivery).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'SKIPPED' }),
    );
  });

  it('records provider non-delivery for retries', async () => {
    emailSender.send.mockResolvedValue({
      sent: false,
      provider: 'none',
      error: 'provider unavailable',
    });
    createBootstrap();

    await handler?.();

    expect(iam.iamNotificationUpdateDelivery).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'FAILED',
        error: 'Email sender did not confirm delivery',
      }),
    );
  });

  it('queues one reminder for each review due within 24 hours', async () => {
    iam.accessReviewDueSoonList.mockResolvedValue([
      { id: 'review-1', reviewerId: 'reviewer-1' },
    ]);
    createBootstrap();

    await handler?.();

    expect(iam.iamNotificationCreate).toHaveBeenCalledWith({
      eventType: 'edge.iam.access_review.reminder',
      recipientAdministratorId: 'reviewer-1',
      subjectType: 'access-review',
      subjectId: 'review-1',
    });
  });
});
