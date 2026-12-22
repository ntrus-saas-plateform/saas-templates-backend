import {
  Body,
  Controller,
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
import { EdgeRoute, RequireEdgePermissions } from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import {
  CreateVerticalCatalogUseCase,
  GetVerticalCatalogUseCase,
  ListVerticalCatalogsUseCase,
  TransitionVerticalLifecycleUseCase,
  UpdateVerticalCatalogUseCase,
} from '../../application/vertical/vertical-catalog.use-cases.js';
import {
  CreateVerticalVersionUseCase,
  GetVerticalVersionUseCase,
  ListVerticalVersionsUseCase,
  PublishVerticalVersionUseCase,
  TransitionVerticalVersionUseCase,
  UpdateVerticalVersionDraftUseCase,
} from '../../application/vertical/vertical-version.use-cases.js';
import {
  ListCompatibilitiesByVerticalUseCase,
  UpsertCompatibilityUseCase,
} from '../../application/vertical/compatibility.use-cases.js';
import {
  ListVerticalCapabilityMappingsUseCase,
  UpsertVerticalCapabilityMappingUseCase,
} from '../../application/capability/capability.use-cases.js';
import {
  CreateVerticalBackendBindingUseCase,
  ListVerticalBackendBindingsUseCase,
} from '../../application/backend/backend.use-cases.js';
import { EvaluateVerticalReadinessUseCase } from '../../application/readiness/readiness.use-cases.js';
import { PublishVerticalUseCase } from '../../application/publication/publication.use-cases.js';
import {
  CommercialAvailability,
  CatalogLifecycleStatus,
} from '../../domain/vertical/vertical-catalog.entity.js';
import {
  VerticalReleaseType,
  VerticalVersionStatus,
} from '../../domain/vertical/vertical-version.entity.js';
import {
  CompatibilityStatus,
  CompatibilityTargetType,
} from '../../domain/vertical/vertical-compatibility.entity.js';
import { CapabilityMappingClassification } from '../../domain/capability/technical-capability.entity.js';
import { BackendBindingType } from '../../domain/backend/business-backend.entity.js';

@ApiTags('edge-vertical-catalog')
@ApiBearerAuth()
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/vertical-catalog')
export class EdgeVerticalCatalogController {
  constructor(
    private readonly edgeContext: EdgeContextService,
    private readonly createVertical: CreateVerticalCatalogUseCase,
    private readonly updateVertical: UpdateVerticalCatalogUseCase,
    private readonly getVertical: GetVerticalCatalogUseCase,
    private readonly listVerticals: ListVerticalCatalogsUseCase,
    private readonly transitionLifecycle: TransitionVerticalLifecycleUseCase,
    private readonly createVersion: CreateVerticalVersionUseCase,
    private readonly updateVersion: UpdateVerticalVersionDraftUseCase,
    private readonly getVersion: GetVerticalVersionUseCase,
    private readonly listVersions: ListVerticalVersionsUseCase,
    private readonly publishVersion: PublishVerticalVersionUseCase,
    private readonly transitionVersion: TransitionVerticalVersionUseCase,
    private readonly upsertCompatibility: UpsertCompatibilityUseCase,
    private readonly listCompatibilities: ListCompatibilitiesByVerticalUseCase,
    private readonly upsertCapabilityMapping: UpsertVerticalCapabilityMappingUseCase,
    private readonly listCapabilityMappings: ListVerticalCapabilityMappingsUseCase,
    private readonly createBinding: CreateVerticalBackendBindingUseCase,
    private readonly listBindings: ListVerticalBackendBindingsUseCase,
    private readonly evaluateReadiness: EvaluateVerticalReadinessUseCase,
    private readonly publishVertical: PublishVerticalUseCase,
  ) {}

  @Get()
  @RequireEdgePermissions('platform:verticals:read')
  async list(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('verticalId') verticalId?: string,
    @Query('status') status?: CatalogLifecycleStatus,
  ) {
    const ctx = this.edgeContext.getOrThrow();
    const result = await this.listVerticals.execute({
      page: Number(page) || 1,
      limit: Math.min(Number(limit) || 20, 100),
      verticalId,
      status,
      scopeVerticalId: ctx.verticalId,
    });
    return { data: result.items, pagination: { total: result.total } };
  }

  @Post()
  @RequireEdgePermissions('platform:verticals:create')
  async create(
    @Body()
    body: {
      code: string;
      slug: string;
      name: string;
      shortDescription?: string | null;
      description?: string | null;
      verticalId: string;
      verticalType?: string | null;
      technicalStatus?: string | null;
      commercialAvailability?: CommercialAvailability;
      iconRef?: string | null;
      metadata?: Record<string, unknown>;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.createVertical.execute({
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
        ...body,
      }),
    };
  }

  @Get(':id')
  @RequireEdgePermissions('platform:verticals:read')
  async get(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return { data: await this.getVertical.execute(id, ctx.verticalId) };
  }

  @Patch(':id')
  @RequireEdgePermissions('platform:verticals:update')
  async patch(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      name?: string;
      shortDescription?: string | null;
      description?: string | null;
      verticalType?: string | null;
      technicalStatus?: string | null;
      commercialAvailability?: CommercialAvailability;
      iconRef?: string | null;
      metadata?: Record<string, unknown>;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.updateVertical.execute({
        id,
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
        ...body,
      }),
    };
  }

  @Post(':id/lifecycle')
  @RequireEdgePermissions('platform:verticals:lifecycle')
  async lifecycle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { toStatus: CatalogLifecycleStatus },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.transitionLifecycle.execute({
        id,
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
        toStatus: body.toStatus,
      }),
    };
  }

  @Get(':id/versions')
  @RequireEdgePermissions('platform:verticals:read')
  async versions(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    return { data: await this.listVersions.execute(id, ctx.verticalId) };
  }

  @Post(':id/versions')
  @RequireEdgePermissions('platform:verticals:create')
  async createVerticalVersion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      version: string;
      releaseName?: string | null;
      description?: string | null;
      releaseType: VerticalReleaseType;
      apiCompatibility?: string | null;
      eventCompatibility?: string | null;
      minimumBackendVersion?: string | null;
      metadata?: Record<string, unknown>;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.createVersion.execute({
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
        verticalId: id,
        ...body,
      }),
    };
  }

  @Get(':id/versions/:versionId')
  @RequireEdgePermissions('platform:verticals:read')
  async getVerticalVersion(@Param('versionId', ParseUUIDPipe) versionId: string) {
    const ctx = this.edgeContext.getOrThrow();
    return { data: await this.getVersion.execute(versionId, ctx.verticalId) };
  }

  @Patch(':id/versions/:versionId')
  @RequireEdgePermissions('platform:verticals:update')
  async patchVersion(
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @Body()
    body: {
      releaseName?: string | null;
      description?: string | null;
      apiCompatibility?: string | null;
      eventCompatibility?: string | null;
      minimumBackendVersion?: string | null;
      metadata?: Record<string, unknown>;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.updateVersion.execute({
        id: versionId,
        scopeVerticalId: ctx.verticalId,
        ...body,
      }),
    };
  }

  @Post(':id/versions/:versionId/transition')
  @RequireEdgePermissions('platform:verticals:update', 'platform:verticals:lifecycle')
  async transitionVerticalVersion(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @Body() body: { toStatus: VerticalVersionStatus | string },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.transitionVersion.execute({
        verticalId: id,
        versionId,
        toStatus: body.toStatus,
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
      }),
    };
  }

  @Post(':id/versions/:versionId/publish')
  @RequireEdgePermissions('platform:verticals:publish')
  async publishVerticalVersion(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.publishVersion.execute({
        verticalId: id,
        versionId,
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
      }),
    };
  }

  @Get(':id/compatibilities')
  @RequireEdgePermissions('platform:verticals:read')
  async compatibilities(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    await this.getVertical.execute(id, ctx.verticalId);
    return { data: await this.listCompatibilities.execute(id) };
  }

  @Put(':id/compatibilities')
  @RequireEdgePermissions('platform:verticals:update')
  async putCompatibility(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      verticalVersionId?: string | null;
      targetType: CompatibilityTargetType;
      targetId: string;
      status: CompatibilityStatus;
      justification?: string | null;
      restrictions?: Record<string, unknown>;
      evidence?: Record<string, unknown>;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    await this.getVertical.execute(id, ctx.verticalId);
    return {
      data: await this.upsertCompatibility.execute({
        verticalId: id,
        validatedBy: ctx.administratorId!,
        ...body,
      }),
    };
  }

  @Get(':id/capabilities')
  @RequireEdgePermissions('platform:capabilities:read')
  async capabilities(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    await this.getVertical.execute(id, ctx.verticalId);
    return { data: await this.listCapabilityMappings.execute(id) };
  }

  @Put(':id/capabilities')
  @RequireEdgePermissions('platform:capabilities:manage')
  async putCapability(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      verticalVersionId?: string | null;
      capabilityId: string;
      classification: CapabilityMappingClassification;
      technicalStatus?: string | null;
      commercialAvailability?: string | null;
      restrictions?: Record<string, unknown>;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    await this.getVertical.execute(id, ctx.verticalId);
    return {
      data: await this.upsertCapabilityMapping.execute({ verticalId: id, ...body }),
    };
  }

  @Get(':id/bindings')
  @RequireEdgePermissions('platform:backends:read')
  async bindings(@Param('id', ParseUUIDPipe) id: string) {
    const ctx = this.edgeContext.getOrThrow();
    await this.getVertical.execute(id, ctx.verticalId);
    return { data: await this.listBindings.execute(id) };
  }

  @Post(':id/bindings')
  @RequireEdgePermissions('platform:backends:manage')
  async createVerticalBinding(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      verticalVersionId?: string | null;
      backendId: string;
      bindingType: BackendBindingType;
      deploymentMode?: string | null;
      compatibilityStatus?: string | null;
      effectiveFrom?: string | null;
      metadata?: Record<string, unknown>;
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    await this.getVertical.execute(id, ctx.verticalId);
    return {
      data: await this.createBinding.execute({
        verticalId: id,
        verticalVersionId: body.verticalVersionId,
        backendId: body.backendId,
        bindingType: body.bindingType,
        deploymentMode: body.deploymentMode,
        compatibilityStatus: body.compatibilityStatus,
        effectiveFrom: body.effectiveFrom ? new Date(body.effectiveFrom) : null,
        metadata: body.metadata,
      }),
    };
  }

  @Post(':id/readiness')
  @RequireEdgePermissions('platform:readiness:evaluate')
  async readiness(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: { verticalVersionId: string; profileId?: string | null; profileCode?: string | null },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.evaluateReadiness.execute({
        verticalId: id,
        verticalVersionId: body.verticalVersionId,
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
        profileId: body.profileId,
        profileCode: body.profileCode,
      }),
    };
  }

  @Post(':id/publish')
  @RequireEdgePermissions('platform:publication:approve')
  async publish(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    body: {
      verticalVersionId: string;
      profileId?: string | null;
      approvalRefs?: readonly unknown[];
    },
  ) {
    const ctx = this.edgeContext.getOrThrow();
    return {
      data: await this.publishVertical.execute({
        verticalId: id,
        verticalVersionId: body.verticalVersionId,
        actorId: ctx.administratorId!,
        scopeVerticalId: ctx.verticalId,
        profileId: body.profileId,
        approvalRefs: body.approvalRefs,
      }),
    };
  }
}
