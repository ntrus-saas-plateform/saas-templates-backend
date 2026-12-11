import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import {
  EdgeRoute,
  RequireEdgePermissions,
} from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { IndustryClassificationUseCases } from '../../application/classification/industry-classification.use-cases.js';

function parseGroupBy(value: string | undefined): 'sector' | 'profile' {
  if (value !== 'sector' && value !== 'profile') {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Group type must be sector or profile',
    );
  }
  return value;
}

function parsePage(value: string | undefined, fallback: number): number {
  const parsed = value === undefined ? fallback : Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Pagination values must be positive integers',
    );
  }
  return parsed;
}

function requireArray<T>(value: T[] | undefined, field: string): T[] {
  if (!Array.isArray(value)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `${field} must be an array`,
    );
  }
  return value;
}

@ApiTags('edge-industry-classification')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/industry-classification')
export class EdgeIndustryClassificationController {
  constructor(
    private readonly classification: IndustryClassificationUseCases,
  ) {}

  @Get('sectors')
  @RequireEdgePermissions('platform:taxonomy:read')
  async listSectors(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('parentSectorId') parentSectorId?: string,
  ) {
    return {
      data: await this.classification.listSectors({
        status,
        search,
        parentSectorId,
      }),
    };
  }

  @Post('sectors')
  @RequireEdgePermissions('platform:taxonomy:manage')
  async createSector(
    @Body()
    body: {
      code: string;
      name: string;
      description?: string | null;
      parentSectorId?: string | null;
      status?: string;
      externalTaxonomy?: string | null;
      externalCode?: string | null;
      metadata?: Record<string, unknown>;
      iconRef?: string | null;
      imageRef?: string | null;
      translations?: Record<
        string,
        { name?: string; description?: string | null }
      >;
    },
  ) {
    return { data: await this.classification.createSector(body) };
  }

  @Patch('sectors/:id')
  @RequireEdgePermissions('platform:taxonomy:manage')
  async updateSector(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      name?: string;
      description?: string | null;
      parentSectorId?: string | null;
      status?: string;
      expectedVersion?: number;
      externalTaxonomy?: string | null;
      externalCode?: string | null;
      metadata?: Record<string, unknown>;
      iconRef?: string | null;
      imageRef?: string | null;
      translations?: Record<
        string,
        { name?: string; description?: string | null }
      >;
    },
  ) {
    return { data: await this.classification.updateSector({ id, ...body }) };
  }

  @Patch('sectors/:id/status')
  @RequireEdgePermissions('platform:taxonomy:manage')
  async setSectorStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { status: string; expectedVersion?: number },
  ) {
    return {
      data: await this.classification.updateSector({ id, ...body }),
    };
  }

  @Delete('sectors/:id')
  @RequireEdgePermissions('platform:taxonomy:manage')
  async deleteSector(@Param('id', ParseUUIDPipe) id: string) {
    await this.classification.deleteSector(id);
    return { data: { deleted: true } };
  }

  @Get('profiles')
  @RequireEdgePermissions('platform:profiles:manage')
  async listProfiles(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('sectorId') sectorId?: string,
  ) {
    return {
      data: await this.classification.listProfiles({ status, search, sectorId }),
    };
  }

  @Post('profiles')
  @RequireEdgePermissions('platform:profiles:manage')
  async createProfile(
    @Body()
    body: {
      code: string;
      name: string;
      description?: string | null;
      status?: string;
      metadata?: Record<string, unknown>;
      sectorIds?: string[];
      iconRef?: string | null;
      imageRef?: string | null;
      translations?: Record<
        string,
        { name?: string; description?: string | null }
      >;
    },
  ) {
    return { data: await this.classification.createProfile(body) };
  }

  @Patch('profiles/:id')
  @RequireEdgePermissions('platform:profiles:manage')
  async updateProfile(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      name?: string;
      description?: string | null;
      status?: string;
      expectedVersion?: number;
      metadata?: Record<string, unknown>;
      sectorIds?: string[];
      iconRef?: string | null;
      imageRef?: string | null;
      translations?: Record<
        string,
        { name?: string; description?: string | null }
      >;
    },
  ) {
    return { data: await this.classification.updateProfile({ id, ...body }) };
  }

  @Patch('profiles/:id/status')
  @RequireEdgePermissions('platform:profiles:manage')
  async setProfileStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { status: string; expectedVersion?: number },
  ) {
    return {
      data: await this.classification.updateProfile({ id, ...body }),
    };
  }

  @Delete('profiles/:id')
  @RequireEdgePermissions('platform:profiles:manage')
  async deleteProfile(@Param('id', ParseUUIDPipe) id: string) {
    await this.classification.deleteProfile(id);
    return { data: { deleted: true } };
  }

  @Get('verticals')
  @RequireEdgePermissions('platform:verticals:read')
  async listClassifiedVerticals(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('verticalId') verticalId?: string,
    @Query('sectorId') sectorId?: string,
    @Query('profileId') profileId?: string,
    @Query('groupBy') groupBy?: string,
    @Query('groupId') groupId?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('applicationSlug') applicationSlug?: string,
    @Query('applicationFamily') applicationFamily?: string,
    @Query('applicationFitment') applicationFitment?: string,
    @Query('mobileAssessment') mobileAssessment?: string,
    @Query('mobilePlatform') mobilePlatform?: string,
    @Query('mobileCapability') mobileCapability?: string,
    @Query('orientation') orientation?: string,
  ) {
    return {
      data: await this.classification.listClassifiedVerticals({
        page: parsePage(page, 1),
        limit: Math.min(parsePage(limit, 25), 100),
        verticalId,
        sectorId,
        profileId,
        ...(groupBy ? { groupBy: parseGroupBy(groupBy) } : {}),
        groupId,
        status,
        search,
        applicationSlug,
        applicationFamily,
        applicationFitment,
        mobileAssessment,
        mobilePlatform,
        mobileCapability,
        orientation,
      }),
    };
  }

  @Get('profiles/:profileId/verticals')
  @RequireEdgePermissions('platform:verticals:read')
  async listVerticalsByProfile(
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return {
      data: await this.classification.listClassifiedVerticals({
        page: parsePage(page, 1),
        limit: Math.min(parsePage(limit, 25), 100),
        profileId,
      }),
    };
  }

  @Get('sectors/:sectorId/verticals')
  @RequireEdgePermissions('platform:verticals:read')
  async listVerticalsBySector(
    @Param('sectorId', ParseUUIDPipe) sectorId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return {
      data: await this.classification.listClassifiedVerticals({
        page: parsePage(page, 1),
        limit: Math.min(parsePage(limit, 25), 100),
        sectorId,
      }),
    };
  }

  @Get('verticals/:verticalId')
  @RequireEdgePermissions('platform:verticals:read')
  async getVerticalClassification(
    @Param('verticalId', ParseUUIDPipe) verticalId: string,
  ) {
    return {
      data: await this.classification.getVerticalClassification(verticalId),
    };
  }

  @Put('verticals/:verticalId')
  @RequireEdgePermissions('platform:verticals:update')
  async setVerticalClassification(
    @Param('verticalId', ParseUUIDPipe) verticalId: string,
    @Body()
    body: {
      sectors?: Array<{ sectorId: string; isPrimary: boolean }>;
      profiles?: Array<{
        profileId: string;
        profileTemplateId?: string | null;
        isPrimary: boolean;
      }>;
    },
  ) {
    return {
      data: await this.classification.setVerticalClassification({
        verticalId,
        sectors: requireArray(body.sectors, 'sectors'),
        profiles: requireArray(body.profiles, 'profiles'),
      }),
    };
  }

  @Get('groups')
  @RequireEdgePermissions('platform:verticals:read')
  async listGroups(@Query('by') by: string | undefined) {
    return { data: await this.classification.listGroups(parseGroupBy(by)) };
  }

  @Get('groups/:groupId/verticals')
  @RequireEdgePermissions('platform:verticals:read')
  async listVerticalsByGroup(
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Query('by') by: string | undefined,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return {
      data: await this.classification.listVerticalsByGroup({
        by: parseGroupBy(by),
        groupId,
        page: parsePage(page, 1),
        limit: Math.min(parsePage(limit, 25), 100),
      }),
    };
  }
}
