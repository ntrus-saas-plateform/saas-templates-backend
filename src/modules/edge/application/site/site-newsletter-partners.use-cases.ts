import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { EmailSenderPort } from '../../../../core/domain/ports/email-sender.port.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import type { SiteRepositoryPort } from '../../domain/ports/site-repository.port.js';
import type { SiteAssetStoragePort } from '../../infrastructure/site/site-asset-storage.js';

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function resolveSiteFrom(config: EnvironmentConfig, override?: string | null): string {
  return (
    override?.trim() ||
    config.SITE_RESEND_FROM ||
    config.MARKETING_RESEND_FROM ||
    config.MAIL_FROM
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class SubscribeSiteNewsletterUseCase {
  constructor(
    private readonly site: SiteRepositoryPort,
    private readonly email: EmailSenderPort,
    private readonly config: EnvironmentConfig,
  ) {}

  async execute(input: {
    email: string;
    locale?: string;
    consent?: Record<string, unknown>;
    sourcePath?: string | null;
    sendWelcome?: boolean;
  }) {
    const email = normalizeEmail(input.email);
    if (!email.includes('@')) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Invalid email');
    }

    const subscriber = await this.site.upsertNewsletterSubscriber({
      email,
      locale: input.locale ?? 'en',
      status: 'active',
      consent: input.consent ?? {},
      sourcePath: input.sourcePath ?? null,
      confirmedAt: new Date(),
      unsubscribedAt: null,
    });

    await this.site.createLead({
      intent: 'newsletter',
      email,
      locale: input.locale ?? 'en',
      sourcePath: input.sourcePath ?? null,
      consent: input.consent ?? {},
      payload: { source: 'newsletter_subscribe' },
    });

    if (input.sendWelcome !== false) {
      const from = resolveSiteFrom(this.config);
      await this.email.send({
        to: email,
        from,
        subject: 'You are subscribed to Okapi Edge updates',
        text: 'Thanks for subscribing to the Okapi Edge newsletter. You can unsubscribe any time from future emails.',
        html: '<p>Thanks for subscribing to the Okapi Edge newsletter.</p><p>You can unsubscribe any time from future emails.</p>',
      });
    }

    return subscriber;
  }
}

export class UnsubscribeSiteNewsletterUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}

  async execute(input: { email: string }) {
    const email = normalizeEmail(input.email);
    const existing = await this.site.getSubscriberByEmail(email);
    if (!existing) {
      // Idempotent public unsubscribe
      return { email, status: 'unsubscribed' as const };
    }
    const updated = await this.site.updateSubscriberStatus(existing.id, 'unsubscribed');
    return updated;
  }
}

export class ListSiteNewsletterSubscribersUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: { status?: string | string[] }) {
    return this.site.listSubscribers(opts);
  }
}

export class UpdateSiteNewsletterSubscriberStatusUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(id: string, status: string) {
    return this.site.updateSubscriberStatus(id, status);
  }
}

export class ListSiteNewsletterCampaignsUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute() {
    return this.site.listCampaigns();
  }
}

export class CreateSiteNewsletterCampaignUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: {
    code: string;
    subject: string;
    htmlBody?: string | null;
    textBody?: string | null;
    fromAddress?: string | null;
    metadata?: Record<string, unknown>;
    createdBy?: string | null;
  }) {
    return this.site.createCampaign(input);
  }
}

export class SendSiteNewsletterCampaignUseCase {
  constructor(
    private readonly site: SiteRepositoryPort,
    private readonly email: EmailSenderPort,
    private readonly config: EnvironmentConfig,
  ) {}

  async execute(input: { campaignId: string; batchSize?: number; delayMs?: number }) {
    const campaign = await this.site.getCampaign(input.campaignId);
    if (!campaign) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Newsletter campaign not found');
    }
    if (campaign.status !== 'draft' && campaign.status !== 'failed') {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Only draft or failed campaigns can be sent',
        [{ status: campaign.status }],
      );
    }

    const batchSize = Math.min(Math.max(input.batchSize ?? 100, 1), 100);
    const delayMs = input.delayMs ?? 25;
    const subscribers = await this.site.listSubscribers({ status: 'active' });
    const batch = subscribers.slice(0, batchSize);
    const from = resolveSiteFrom(this.config, campaign.fromAddress);

    await this.site.updateCampaign(campaign.id, { status: 'sending' });

    let sentCount = campaign.sentCount;
    let failCount = campaign.failCount;

    const queued = await this.site.insertSends(
      batch.map((s) => ({
        campaignId: campaign.id,
        subscriberId: s.id,
        email: s.email,
        status: 'queued',
      })),
    );

    for (const send of queued) {
      const result = await this.email.send({
        to: send.email,
        from,
        subject: campaign.subject,
        html: campaign.htmlBody ?? `<p>${campaign.subject}</p>`,
        text: campaign.textBody ?? campaign.subject,
      });

      if (result.sent) {
        sentCount += 1;
        await this.site.markSendResult(send.id, {
          status: 'sent',
          resendMessageId: result.messageId ?? null,
          sentAt: new Date(),
        });
      } else {
        failCount += 1;
        await this.site.markSendResult(send.id, {
          status: 'failed',
          error: result.error ?? 'send failed',
        });
      }

      if (delayMs > 0) await sleep(delayMs);
    }

    const finalStatus = failCount > 0 && sentCount === campaign.sentCount ? 'failed' : 'sent';
    const updated = await this.site.updateCampaign(campaign.id, {
      status: finalStatus,
      sentAt: new Date(),
      sentCount,
      failCount,
      fromAddress: from,
    });

    return {
      campaign: updated,
      attempted: batch.length,
      remaining: Math.max(subscribers.length - batch.length, 0),
    };
  }
}

export class ListSitePartnersUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(opts?: { publicationStatus?: string | string[] }) {
    return this.site.listPartners(opts);
  }
}

export class GetSitePartnerUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  async execute(slug: string, publishedOnly = false) {
    const partner = await this.site.getPartnerBySlug(slug);
    if (!partner || (publishedOnly && partner.publicationStatus !== 'published')) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Partner not found');
    }
    return partner;
  }
}

export class UpsertSitePartnerUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(input: Parameters<SiteRepositoryPort['upsertPartner']>[0]) {
    return this.site.upsertPartner(input);
  }
}

export class DeleteSitePartnerUseCase {
  constructor(private readonly site: SiteRepositoryPort) {}
  execute(id: string) {
    return this.site.deletePartner(id);
  }
}

export class UploadSiteMediaUseCase {
  constructor(
    private readonly site: SiteRepositoryPort,
    private readonly assets: SiteAssetStoragePort,
  ) {}

  async execute(input: {
    code: string;
    filename: string;
    mimeType: string;
    buffer: Buffer;
    alt?: Record<string, unknown>;
    verticalSlug?: string | null;
    slot?: string | null;
    folder?: string;
    updatedBy?: string | null;
  }) {
    const uploaded = await this.assets.upload(input.buffer, {
      filename: input.filename,
      mimeType: input.mimeType,
      folder: input.folder ?? 'media',
    });
    return this.site.upsertMedia({
      code: input.code,
      url: uploaded.url,
      storageKey: uploaded.storageKey,
      mimeType: input.mimeType,
      alt: input.alt ?? {},
      verticalSlug: input.verticalSlug ?? null,
      slot: input.slot ?? null,
      updatedBy: input.updatedBy ?? null,
    });
  }
}

export class UploadSitePartnerLogoUseCase {
  constructor(
    private readonly site: SiteRepositoryPort,
    private readonly assets: SiteAssetStoragePort,
  ) {}

  async execute(input: {
    partnerId: string;
    filename: string;
    mimeType: string;
    buffer: Buffer;
    updatedBy?: string | null;
  }) {
    const partner =
      (await this.site.getPartnerById(input.partnerId)) ??
      (await this.site.getPartnerBySlug(input.partnerId));
    if (!partner) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Partner not found');
    }

    if (partner.logoStorageKey) {
      await this.assets.delete(partner.logoStorageKey).catch(() => undefined);
    }

    const uploaded = await this.assets.upload(input.buffer, {
      filename: input.filename,
      mimeType: input.mimeType,
      folder: 'partners',
    });

    return this.site.upsertPartner({
      slug: partner.slug,
      name: partner.name,
      summary: partner.summary,
      websiteUrl: partner.websiteUrl,
      partnerType: partner.partnerType,
      sortOrder: partner.sortOrder,
      publicationStatus: partner.publicationStatus,
      metadata: partner.metadata,
      logoUrl: uploaded.url,
      logoStorageKey: uploaded.storageKey,
      updatedBy: input.updatedBy ?? null,
    });
  }
}

export class StreamSitePublicAssetUseCase {
  constructor(private readonly assets: SiteAssetStoragePort) {}

  execute(relativeKey: string) {
    const cleaned = relativeKey.replace(/^\/+/, '').split('/').map(decodeURIComponent).join('/');
    if (!cleaned || cleaned.includes('..')) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Invalid asset key');
    }
    const storageKey = cleaned.startsWith('site/') ? cleaned : `site/${cleaned}`;
    return this.assets.read(storageKey);
  }
}