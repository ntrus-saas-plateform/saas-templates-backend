import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { EMAIL_SENDER_PORT } from '../../../core/domain/ports/email-sender.port.js';
import type { EmailSenderPort } from '../../../core/domain/ports/email-sender.port.js';
import { JOB_SCHEDULER_PORT } from '../../../core/domain/ports/job-scheduler.port.js';
import type { JobSchedulerPort } from '../../../core/domain/ports/job-scheduler.port.js';
import { IAM_ADVANCED_REPOSITORY_PORT } from '../domain/ports/iam-advanced-repository.port.js';
import type { IamAdvancedRepositoryPort } from '../domain/ports/iam-advanced-repository.port.js';

const EMAIL_SUBJECT = 'Okapi Edge security governance notice';
const SUPPORTED_EVENTS = new Set([
  'edge.iam.access_review.created',
  'edge.iam.access_review.reminder',
  'edge.iam.access_review.decided',
  'edge.iam.privileged_access.approved',
  'edge.iam.privileged_access.denied',
  'edge.iam.privileged_access.revoked',
]);

@Injectable()
export class IamNotificationDeliveryBootstrap implements OnModuleInit {
  constructor(
    @Inject(JOB_SCHEDULER_PORT)
    private readonly scheduler: JobSchedulerPort,
    @Inject(IAM_ADVANCED_REPOSITORY_PORT)
    private readonly iam: IamAdvancedRepositoryPort,
    @Inject(EMAIL_SENDER_PORT)
    private readonly emailSender: EmailSenderPort,
  ) {}

  onModuleInit(): void {
    this.scheduler.register({
      name: 'edge-iam-notification-delivery',
      cronExpression: 'every:30s',
      handler: () => this.deliverPendingNotifications(),
    });
  }

  private async deliverPendingNotifications(): Promise<void> {
    const dueReviews = await this.iam.accessReviewDueSoonList();
    for (const review of dueReviews) {
      await this.iam.iamNotificationCreate({
        eventType: 'edge.iam.access_review.reminder',
        recipientAdministratorId: review.reviewerId,
        subjectType: 'access-review',
        subjectId: review.id,
      });
    }
    const pending = await this.iam.iamNotificationPendingList(100);
    for (const notification of pending) {
      const id = notification.id;
      const eventType = notification.event_type;
      const recipientEmail = notification.recipient_email;
      if (typeof id !== 'string') continue;
      if (
        typeof eventType !== 'string' ||
        !SUPPORTED_EVENTS.has(eventType) ||
        typeof recipientEmail !== 'string' ||
        !recipientEmail.includes('@')
      ) {
        await this.iam.iamNotificationUpdateDelivery({
          id,
          status: 'SKIPPED',
          error:
            typeof recipientEmail !== 'string'
              ? 'Recipient has no active email address'
              : 'Unsupported notification event type',
          attemptedAt: new Date(),
        });
        continue;
      }

      let deliveryStatus: 'SENT' | 'FAILED' = 'FAILED';
      let error = 'Email sender did not confirm delivery';
      try {
        const result = await this.emailSender.send({
          to: recipientEmail,
          subject: EMAIL_SUBJECT,
          text: messageFor(eventType),
          html: `<p>${messageFor(eventType)}</p>`,
        });
        if (result.sent) {
          deliveryStatus = 'SENT';
          error = '';
        }
      } catch {
        error = 'Email sender failed during delivery';
      }
      await this.iam.iamNotificationUpdateDelivery({
        id,
        status: deliveryStatus,
        error: error || null,
        attemptedAt: new Date(),
      });
    }
  }
}

function messageFor(eventType: string): string {
  switch (eventType) {
    case 'edge.iam.access_review.created':
      return 'An access review requires your attention. Sign in to Okapi Edge to review assigned access.';
    case 'edge.iam.access_review.reminder':
      return 'An assigned access review is due within 24 hours. Sign in to Okapi Edge to complete the review.';
    case 'edge.iam.access_review.decided':
      return 'A reviewer has completed an access review affecting your assigned access. Sign in to Okapi Edge to review the outcome.';
    case 'edge.iam.privileged_access.approved':
      return 'Your privileged access request was approved. Sign in to Okapi Edge to review its scope and expiry.';
    case 'edge.iam.privileged_access.denied':
      return 'Your privileged access request was denied. Sign in to Okapi Edge to review the decision.';
    case 'edge.iam.privileged_access.revoked':
      return 'Your privileged access was revoked. Sign in to Okapi Edge to review the decision.';
    default:
      throw new Error('Unsupported IAM notification event type');
  }
}
