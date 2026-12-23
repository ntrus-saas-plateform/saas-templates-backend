import { Body, Controller, Get, Param, Post, Query, StreamableFile, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SharedRead } from '../interceptors/public-reads.interceptor.js';
import { EdgeRoute, Public } from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import {
  CreateSiteLeadUseCase,
  GetPublicSiteBundleUseCase,
  GetPublicSiteEntityUseCase,
  ListSiteIndustriesUseCase,
  ListSiteMediaUseCase,
  ListSiteVerticalsUseCase,
  ListSiteResourcesUseCase,
  ListSiteSegmentsUseCase,
  ListSiteSolutionsUseCase,
} from '../../application/site/site.use-cases.js';
import {
  GetSitePartnerUseCase,
  ListSitePartnersUseCase,
  StreamSitePublicAssetUseCase,
  SubscribeSiteNewsletterUseCase,
  UnsubscribeSiteNewsletterUseCase,
} from '../../application/site/site-newsletter-partners.use-cases.js';

import {
  CreateSiteLeadDto,
  SubscribeSiteNewsletterDto,
  UnsubscribeSiteNewsletterDto,
} from '../dto/site.dto.js';

@ApiTags('edge-site-public')
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/site/public')
export class EdgeSitePublicController {
  constructor(
    private readonly getBundle: GetPublicSiteBundleUseCase,
    private readonly getEntity: GetPublicSiteEntityUseCase,
    private readonly listVerticals: ListSiteVerticalsUseCase,
    private readonly listIndustries: ListSiteIndustriesUseCase,
    private readonly listSegments: ListSiteSegmentsUseCase,
    private readonly listSolutions: ListSiteSolutionsUseCase,
    private readonly listResources: ListSiteResourcesUseCase,
    private readonly listMedia: ListSiteMediaUseCase,
    private readonly createLead: CreateSiteLeadUseCase,
    private readonly subscribeNewsletter: SubscribeSiteNewsletterUseCase,
    private readonly unsubscribeNewsletter: UnsubscribeSiteNewsletterUseCase,
    private readonly listPartners: ListSitePartnersUseCase,
    private readonly getPartner: GetSitePartnerUseCase,
    private readonly streamAsset: StreamSitePublicAssetUseCase,
  ) {}

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('bundle')
  @ApiOperation({ summary: 'Published corporate site CMS bundle' })
  async bundle(@Query('locale') locale?: string) {
    return { data: await this.getBundle.execute(locale), locale: locale ?? 'en' };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('verticals')
  async verticals() {
    return {
      data: await this.listVerticals.execute({ publicationStatus: 'published' }),
    };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('verticals/:slug')
  async vertical(@Param('slug') slug: string) {
    return { data: await this.getEntity.execute({ kind: 'vertical', slug }) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('industries')
  async industries() {
    return {
      data: await this.listIndustries.execute({ publicationStatus: 'published' }),
    };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('industries/:slug')
  async industry(@Param('slug') slug: string) {
    return { data: await this.getEntity.execute({ kind: 'industry', slug }) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('segments')
  async segments() {
    return {
      data: await this.listSegments.execute({ publicationStatus: 'published' }),
    };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('segments/:slug')
  async segment(@Param('slug') slug: string) {
    return { data: await this.getEntity.execute({ kind: 'segment', slug }) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('solutions')
  async solutions() {
    return {
      data: await this.listSolutions.execute({ publicationStatus: 'published' }),
    };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('solutions/:slug')
  async solution(@Param('slug') slug: string) {
    return { data: await this.getEntity.execute({ kind: 'solution', slug }) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('resources')
  async resources(@Query('verticalSlug') verticalSlug?: string) {
    return {
      data: await this.listResources.execute({
        publicationStatus: 'published',
        verticalSlug,
      }),
    };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('resources/:slug')
  async resource(@Param('slug') slug: string) {
    return { data: await this.getEntity.execute({ kind: 'resource', slug }) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('pages/:pageKey')
  async page(@Param('pageKey') pageKey: string) {
    return { data: await this.getEntity.execute({ kind: 'page', slug: pageKey }) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('pricing/:verticalSlug')
  async pricing(@Param('verticalSlug') verticalSlug: string) {
    return { data: await this.getEntity.execute({ kind: 'pricing', slug: verticalSlug }) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('media')
  async media(@Query('verticalSlug') verticalSlug?: string) {
    return {
      data: await this.listMedia.execute({
        publicationStatus: 'published',
        verticalSlug,
      }),
    };
  }


  @Public()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('newsletter/subscribe')
  async newsletterSubscribe(@Body() body: SubscribeSiteNewsletterDto) {
    return { data: await this.subscribeNewsletter.execute(body) };
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('newsletter/unsubscribe')
  async newsletterUnsubscribe(@Body() body: UnsubscribeSiteNewsletterDto) {
    return { data: await this.unsubscribeNewsletter.execute(body) };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('partners')
  async partners() {
    return {
      data: await this.listPartners.execute({ publicationStatus: 'published' }),
    };
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @SharedRead()
  @Get('partners/:slug')
  async partner(@Param('slug') slug: string) {
    return { data: await this.getPartner.execute(slug, true) };
  }

  @Public()
  @Throttle({ default: { limit: 120, ttl: 60_000 } })
  @Get('assets/*path')
  async assets(@Param('path') path: string | string[]) {
    // Express 5 gives the segments of a wildcard as a list.
    const key = Array.isArray(path) ? path.join('/') : path;
    const file = await this.streamAsset.execute(key);
    return new StreamableFile(file.body, {
      type: file.contentType,
      disposition: 'inline',
    });
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('leads')
  async leads(@Body() body: CreateSiteLeadDto) {
    return { data: await this.createLead.execute(body) };
  }
}
