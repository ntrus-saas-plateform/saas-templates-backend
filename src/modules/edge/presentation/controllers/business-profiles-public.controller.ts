import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SharedRead } from '../interceptors/public-reads.interceptor.js';
import { EdgeRoute, Public } from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import {
  GetPublicBusinessProfileBySlugUseCase,
  ListPublicBusinessProfileCategoriesUseCase,
  ListPublicIndustrySectorsUseCase,
  ListPublicIndustryVerticalsUseCase,
  ListPublicBusinessProfilesUseCase,
  ListPublicRelatedBusinessProfilesUseCase,
} from '../../application/market/public-business-profiles.use-cases.js';

@ApiTags('business-profiles-public')
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@SharedRead()
@Controller({ path: 'business-profiles', version: '1' })
export class BusinessProfilesPublicController {
  constructor(
    private readonly listProfiles: ListPublicBusinessProfilesUseCase,
    private readonly getBySlug: GetPublicBusinessProfileBySlugUseCase,
    private readonly listRelated: ListPublicRelatedBusinessProfilesUseCase,
  ) {}

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Get()
  @ApiOperation({
    summary:
      'Public PreferApi list of business profiles (locale, pagination, category, orientation)',
  })
  async list(
    @Query('locale') locale?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('publication') publication?: 'publishable' | 'all',
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('orientation') orientation?: string,
    @Query('sectorId') sectorId?: string,
    @Query('profileId') profileId?: string,
  ) {
    return this.listProfiles.execute({
      locale,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
      publication,
      q,
      category,
      orientation,
      sectorId,
      profileId,
    });
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Get(':slug/related')
  @ApiOperation({ summary: 'Public PreferApi related business profiles by slug' })
  async related(@Param('slug') slug: string, @Query('locale') locale?: string) {
    return this.listRelated.execute({ slug, locale });
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Get(':slug')
  @ApiOperation({ summary: 'Public PreferApi business profile detail by slug' })
  async detail(@Param('slug') slug: string, @Query('locale') locale?: string) {
    return this.getBySlug.execute({ slug, locale });
  }
}

@ApiTags('industry-sectors-public')
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@SharedRead()
@Controller({ path: 'industry-sectors', version: '1' })
export class IndustrySectorsPublicController {
  constructor(private readonly listSectors: ListPublicIndustrySectorsUseCase) {}

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Get()
  @ApiOperation({ summary: 'Public active industry-sector taxonomy' })
  async list(@Query('locale') locale?: string) {
    return this.listSectors.execute(locale ?? 'en');
  }
}

@ApiTags('industry-verticals-public')
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@SharedRead()
@Controller({ path: 'industry-verticals', version: '1' })
export class IndustryVerticalsPublicController {
  constructor(
    private readonly listVerticals: ListPublicIndustryVerticalsUseCase,
  ) {}

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Get()
  @ApiOperation({ summary: 'Public active industry verticals and classifications' })
  async list(
    @Query('locale') locale?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.listVerticals.execute({
      locale,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }
}

@ApiTags('business-profile-categories-public')
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@SharedRead()
@Controller({ path: 'business-profile-categories', version: '1' })
export class BusinessProfileCategoriesPublicController {
  constructor(
    private readonly listCategories: ListPublicBusinessProfileCategoriesUseCase,
  ) {}

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Get()
  @ApiOperation({ summary: 'Public PreferApi business profile category taxonomy' })
  async list(@Query('locale') locale?: string) {
    return this.listCategories.execute(locale ?? 'en');
  }
}
