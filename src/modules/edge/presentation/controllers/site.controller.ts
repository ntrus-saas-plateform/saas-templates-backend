import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  EdgeRoute,
  RequireEdgePermissions,
} from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import type { SiteEntityType } from '../../domain/site/site.entity.js';
import {
  DeleteSiteMediaUseCase,
  DeleteSiteNavItemUseCase,
  GetSitePageUseCase,
  GetSitePricingCopyUseCase,
  GetSiteVerticalUseCase,
  GetSiteResourceUseCase,
  GetSiteSettingsUseCase,
  ListSiteCapabilitiesUseCase,
  ListSiteIndustriesUseCase,
  ListSiteLeadsUseCase,
  ListSiteMediaUseCase,
  ListSiteNavUseCase,
  ListSitePagesUseCase,
  ListSitePlanPresentationsUseCase,
  ListSiteVerticalsUseCase,
  ListSiteResourceCategoriesUseCase,
  ListSiteResourcesUseCase,
  ListSiteSegmentsUseCase,
  ListSiteSolutionsUseCase,
  PublishSiteEntityUseCase,
  TransitionSiteEntityUseCase,
  UpdateSiteLeadStatusUseCase,
  UpsertSiteCapabilityUseCase,
  UpsertSiteIndustryUseCase,
  UpsertSiteMediaUseCase,
  UpsertSiteNavItemUseCase,
  UpsertSitePageUseCase,
  UpsertSitePlanPresentationUseCase,
  UpsertSitePricingCopyUseCase,
  UpsertSiteVerticalUseCase,
  UpsertSiteResourceCategoryUseCase,
  UpsertSiteResourceUseCase,
  UpsertSiteSegmentUseCase,
  UpsertSiteSettingsUseCase,
  UpsertSiteSolutionUseCase,
} from '../../application/site/site.use-cases.js';
import {
  CreateSiteNewsletterCampaignUseCase,
  DeleteSitePartnerUseCase,
  ListSiteNewsletterCampaignsUseCase,
  ListSiteNewsletterSubscribersUseCase,
  ListSitePartnersUseCase,
  SendSiteNewsletterCampaignUseCase,
  UpdateSiteNewsletterSubscriberStatusUseCase,
  UploadSiteMediaUseCase,
  UploadSitePartnerLogoUseCase,
  UpsertSitePartnerUseCase,
} from '../../application/site/site-newsletter-partners.use-cases.js';

import {
  CreateSiteNewsletterCampaignDto,
  SiteTransitionDto,
  UpdateSiteLeadStatusDto,
  UpdateSiteNewsletterSubscriberStatusDto,
  UploadSiteMediaDto,
  UploadSitePartnerLogoDto,
} from '../dto/site.dto.js';

@ApiTags('edge-site')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/site')
export class EdgeSiteController {
  constructor(
    private readonly edgeContext: EdgeContextService,
    private readonly getSettings: GetSiteSettingsUseCase,
    private readonly upsertSettings: UpsertSiteSettingsUseCase,
    private readonly listNav: ListSiteNavUseCase,
    private readonly upsertNav: UpsertSiteNavItemUseCase,
    private readonly deleteNav: DeleteSiteNavItemUseCase,
    private readonly listPages: ListSitePagesUseCase,
    private readonly getPage: GetSitePageUseCase,
    private readonly upsertPage: UpsertSitePageUseCase,
    private readonly listVerticals: ListSiteVerticalsUseCase,
    private readonly getVertical: GetSiteVerticalUseCase,
    private readonly upsertVertical: UpsertSiteVerticalUseCase,
    private readonly listIndustries: ListSiteIndustriesUseCase,
    private readonly upsertIndustry: UpsertSiteIndustryUseCase,
    private readonly listSegments: ListSiteSegmentsUseCase,
    private readonly upsertSegment: UpsertSiteSegmentUseCase,
    private readonly listSolutions: ListSiteSolutionsUseCase,
    private readonly upsertSolution: UpsertSiteSolutionUseCase,
    private readonly listCapabilities: ListSiteCapabilitiesUseCase,
    private readonly upsertCapability: UpsertSiteCapabilityUseCase,
    private readonly listResourceCategories: ListSiteResourceCategoriesUseCase,
    private readonly upsertResourceCategory: UpsertSiteResourceCategoryUseCase,
    private readonly listResources: ListSiteResourcesUseCase,
    private readonly getResource: GetSiteResourceUseCase,
    private readonly upsertResource: UpsertSiteResourceUseCase,
    private readonly listPlanPresentations: ListSitePlanPresentationsUseCase,
    private readonly upsertPlanPresentation: UpsertSitePlanPresentationUseCase,
    private readonly getPricingCopy: GetSitePricingCopyUseCase,
    private readonly upsertPricingCopy: UpsertSitePricingCopyUseCase,
    private readonly listMedia: ListSiteMediaUseCase,
    private readonly upsertMedia: UpsertSiteMediaUseCase,
    private readonly deleteMedia: DeleteSiteMediaUseCase,
    private readonly listLeads: ListSiteLeadsUseCase,
    private readonly updateLeadStatus: UpdateSiteLeadStatusUseCase,
    private readonly transition: TransitionSiteEntityUseCase,
    private readonly publish: PublishSiteEntityUseCase,
    private readonly listSubscribers: ListSiteNewsletterSubscribersUseCase,
    private readonly updateSubscriberStatus: UpdateSiteNewsletterSubscriberStatusUseCase,
    private readonly listCampaigns: ListSiteNewsletterCampaignsUseCase,
    private readonly createCampaign: CreateSiteNewsletterCampaignUseCase,
    private readonly sendCampaign: SendSiteNewsletterCampaignUseCase,
    private readonly listPartners: ListSitePartnersUseCase,
    private readonly upsertPartner: UpsertSitePartnerUseCase,
    private readonly deletePartner: DeleteSitePartnerUseCase,
    private readonly uploadMedia: UploadSiteMediaUseCase,
    private readonly uploadPartnerLogo: UploadSitePartnerLogoUseCase,
  ) {}

  private actorId(): string | null {
    return this.edgeContext.getOrThrow().administratorId ?? null;
  }

  private statusFilter(publicationStatus?: string) {
    if (!publicationStatus) return undefined;
    return publicationStatus.includes(',')
      ? publicationStatus.split(',').map((s) => s.trim()).filter(Boolean)
      : publicationStatus;
  }

  @Get('settings')
  @RequireEdgePermissions('platform:site:read')
  async settings() {
    return { data: await this.getSettings.execute() };
  }

  @Put('settings')
  @RequireEdgePermissions('platform:site:manage')
  async putSettings(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertSettings.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteSettingsUseCase['execute']>[0]),
    };
  }

  @Get('nav')
  @RequireEdgePermissions('platform:site:read')
  async nav(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listNav.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Post('nav')
  @RequireEdgePermissions('platform:site:manage')
  async postNav(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertNav.execute(
        body as Parameters<UpsertSiteNavItemUseCase['execute']>[0],
      ),
    };
  }

  @Delete('nav/:id')
  @RequireEdgePermissions('platform:site:manage')
  async removeNav(@Param('id') id: string) {
    await this.deleteNav.execute(id);
    return { data: { deleted: true } };
  }

  @Get('pages')
  @RequireEdgePermissions('platform:site:read')
  async pages(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listPages.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Get('pages/:pageKey')
  @RequireEdgePermissions('platform:site:read')
  async page(@Param('pageKey') pageKey: string) {
    return { data: await this.getPage.execute(pageKey) };
  }

  @Put('pages')
  @RequireEdgePermissions('platform:site:manage')
  async putPage(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertPage.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSitePageUseCase['execute']>[0]),
    };
  }

  @Get('verticals')
  @RequireEdgePermissions('platform:site:read')
  async verticals(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listVerticals.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Get('verticals/:slug')
  @RequireEdgePermissions('platform:site:read')
  async vertical(@Param('slug') slug: string) {
    return { data: await this.getVertical.execute(slug) };
  }

  @Put('verticals')
  @RequireEdgePermissions('platform:site:manage')
  async putVertical(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertVertical.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteVerticalUseCase['execute']>[0]),
    };
  }

  @Get('industries')
  @RequireEdgePermissions('platform:site:read')
  async industries(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listIndustries.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Put('industries')
  @RequireEdgePermissions('platform:site:manage')
  async putIndustry(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertIndustry.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteIndustryUseCase['execute']>[0]),
    };
  }

  @Get('segments')
  @RequireEdgePermissions('platform:site:read')
  async segments(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listSegments.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Put('segments')
  @RequireEdgePermissions('platform:site:manage')
  async putSegment(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertSegment.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteSegmentUseCase['execute']>[0]),
    };
  }

  @Get('solutions')
  @RequireEdgePermissions('platform:site:read')
  async solutions(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listSolutions.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Put('solutions')
  @RequireEdgePermissions('platform:site:manage')
  async putSolution(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertSolution.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteSolutionUseCase['execute']>[0]),
    };
  }

  @Get('capabilities')
  @RequireEdgePermissions('platform:site:read')
  async capabilities(
    @Query('publicationStatus') publicationStatus?: string,
    @Query('verticalSlug') verticalSlug?: string,
  ) {
    return {
      data: await this.listCapabilities.execute({
        publicationStatus: this.statusFilter(publicationStatus),
        verticalSlug,
      }),
    };
  }

  @Put('capabilities')
  @RequireEdgePermissions('platform:site:manage')
  async putCapability(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertCapability.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteCapabilityUseCase['execute']>[0]),
    };
  }

  @Get('resource-categories')
  @RequireEdgePermissions('platform:site:read')
  async resourceCategories(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listResourceCategories.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Put('resource-categories')
  @RequireEdgePermissions('platform:site:manage')
  async putResourceCategory(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertResourceCategory.execute(
        body as Parameters<UpsertSiteResourceCategoryUseCase['execute']>[0],
      ),
    };
  }

  @Get('resources')
  @RequireEdgePermissions('platform:site:read')
  async resources(
    @Query('publicationStatus') publicationStatus?: string,
    @Query('verticalSlug') verticalSlug?: string,
  ) {
    return {
      data: await this.listResources.execute({
        publicationStatus: this.statusFilter(publicationStatus),
        verticalSlug,
      }),
    };
  }

  @Get('resources/:slug')
  @RequireEdgePermissions('platform:site:read')
  async resource(@Param('slug') slug: string) {
    return { data: await this.getResource.execute(slug) };
  }

  @Put('resources')
  @RequireEdgePermissions('platform:site:manage')
  async putResource(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertResource.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteResourceUseCase['execute']>[0]),
    };
  }

  @Get('plan-presentations')
  @RequireEdgePermissions('platform:site:read')
  async planPresentations(
    @Query('publicationStatus') publicationStatus?: string,
    @Query('verticalSlug') verticalSlug?: string,
  ) {
    return {
      data: await this.listPlanPresentations.execute({
        publicationStatus: this.statusFilter(publicationStatus),
        verticalSlug,
      }),
    };
  }

  @Put('plan-presentations')
  @RequireEdgePermissions('platform:site:manage')
  async putPlanPresentation(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertPlanPresentation.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSitePlanPresentationUseCase['execute']>[0]),
    };
  }

  @Get('pricing/:verticalSlug')
  @RequireEdgePermissions('platform:site:read')
  async pricing(@Param('verticalSlug') verticalSlug: string) {
    return { data: await this.getPricingCopy.execute(verticalSlug) };
  }

  @Put('pricing/:verticalSlug')
  @RequireEdgePermissions('platform:site:manage')
  async putPricing(
    @Param('verticalSlug') verticalSlug: string,
    @Body() body: Record<string, unknown>,
  ) {
    return {
      data: await this.upsertPricingCopy.execute({
        ...body,
        verticalSlug,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSitePricingCopyUseCase['execute']>[0]),
    };
  }

  @Get('media')
  @RequireEdgePermissions('platform:site:read')
  async media(
    @Query('publicationStatus') publicationStatus?: string,
    @Query('verticalSlug') verticalSlug?: string,
  ) {
    return {
      data: await this.listMedia.execute({
        publicationStatus: this.statusFilter(publicationStatus),
        verticalSlug,
      }),
    };
  }

  @Put('media')
  @RequireEdgePermissions('platform:site:media:manage')
  async putMedia(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertMedia.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSiteMediaUseCase['execute']>[0]),
    };
  }

  @Delete('media/:id')
  @RequireEdgePermissions('platform:site:media:manage')
  async removeMedia(@Param('id') id: string) {
    await this.deleteMedia.execute(id);
    return { data: { deleted: true } };
  }

  @Get('leads')
  @RequireEdgePermissions('platform:site:leads:read')
  async leads(@Query('status') status?: string) {
    return {
      data: await this.listLeads.execute({
        status: this.statusFilter(status),
      }),
    };
  }

  @Patch('leads/:id')
  @RequireEdgePermissions('platform:site:leads:manage')
  async patchLead(@Param('id') id: string, @Body() body: UpdateSiteLeadStatusDto) {
    return { data: await this.updateLeadStatus.execute(id, body.status) };
  }


  @Get('newsletter/subscribers')
  @RequireEdgePermissions('platform:site:newsletter:read')
  async newsletterSubscribers(@Query('status') status?: string) {
    return {
      data: await this.listSubscribers.execute({
        status: this.statusFilter(status),
      }),
    };
  }

  @Patch('newsletter/subscribers/:id')
  @RequireEdgePermissions('platform:site:newsletter:manage')
  async patchNewsletterSubscriber(
    @Param('id') id: string,
    @Body() body: UpdateSiteNewsletterSubscriberStatusDto,
  ) {
    return { data: await this.updateSubscriberStatus.execute(id, body.status) };
  }

  @Get('newsletter/campaigns')
  @RequireEdgePermissions('platform:site:newsletter:read')
  async newsletterCampaigns() {
    return { data: await this.listCampaigns.execute() };
  }

  @Post('newsletter/campaigns')
  @RequireEdgePermissions('platform:site:newsletter:manage')
  async postNewsletterCampaign(@Body() body: CreateSiteNewsletterCampaignDto) {
    return {
      data: await this.createCampaign.execute({
        ...body,
        createdBy: this.actorId(),
      }),
    };
  }

  @Post('newsletter/campaigns/:id/send')
  @RequireEdgePermissions('platform:site:newsletter:send')
  async sendNewsletterCampaign(@Param('id') id: string) {
    return { data: await this.sendCampaign.execute({ campaignId: id }) };
  }

  @Get('partners')
  @RequireEdgePermissions('platform:site:read')
  async partners(@Query('publicationStatus') publicationStatus?: string) {
    return {
      data: await this.listPartners.execute({
        publicationStatus: this.statusFilter(publicationStatus),
      }),
    };
  }

  @Put('partners')
  @RequireEdgePermissions('platform:site:partners:manage')
  async putPartner(@Body() body: Record<string, unknown>) {
    return {
      data: await this.upsertPartner.execute({
        ...body,
        updatedBy: this.actorId(),
      } as Parameters<UpsertSitePartnerUseCase['execute']>[0]),
    };
  }

  @Delete('partners/:id')
  @RequireEdgePermissions('platform:site:partners:manage')
  async removePartner(@Param('id') id: string) {
    await this.deletePartner.execute(id);
    return { data: { deleted: true } };
  }

  @Post('media/upload')
  @RequireEdgePermissions('platform:site:media:manage')
  async mediaUpload(@Body() body: UploadSiteMediaDto) {
    const buffer = Buffer.from(body.base64, 'base64');
    return {
      data: await this.uploadMedia.execute({
        code: body.code,
        filename: body.filename,
        mimeType: body.mimeType,
        buffer,
        alt: body.alt,
        verticalSlug: body.verticalSlug,
        slot: body.slot,
        folder: body.folder,
        updatedBy: this.actorId(),
      }),
    };
  }

  @Post('partners/:id/logo')
  @RequireEdgePermissions('platform:site:partners:manage')
  async partnerLogo(@Param('id') id: string, @Body() body: UploadSitePartnerLogoDto) {
    const buffer = Buffer.from(body.base64, 'base64');
    return {
      data: await this.uploadPartnerLogo.execute({
        partnerId: id,
        filename: body.filename,
        mimeType: body.mimeType,
        buffer,
        updatedBy: this.actorId(),
      }),
    };
  }

  @Post(':entityType/:id/transition')
  @RequireEdgePermissions('platform:site:publish')
  async transitionEntity(
    @Param('entityType') entityType: SiteEntityType,
    @Param('id') id: string,
    @Body() body: SiteTransitionDto,
  ) {
    const toStatus = body.status;
    if (toStatus === 'published' || toStatus === 'approved') {
      if (toStatus === 'published') {
        return {
          data: await this.publish.execute({
            entityType,
            idOrKey: id,
            updatedBy: this.actorId(),
          }),
        };
      }
    }
    return {
      data: await this.transition.execute({
        entityType,
        idOrKey: id,
        toStatus,
        updatedBy: this.actorId(),
      }),
    };
  }
}
