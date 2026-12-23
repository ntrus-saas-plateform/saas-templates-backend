import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { SharedRead } from '../interceptors/public-reads.interceptor.js';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import {
  EdgeRoute,
  Public,
  RequireEdgePermissions,
} from '../../../../shared/auth/decorators.js';
import { EdgeAuthGuard } from '../../../../shared/auth/edge-auth.guard.js';
import { EdgeContextService } from '../../../../shared/auth/edge-context.service.js';
import { EdgeOptionalWorkspaceGuard } from '../../../../shared/auth/edge-optional-workspace.guard.js';
import { EdgePermissionGuard } from '../../../../shared/auth/edge-permission.guard.js';
import {
  CustomerRequestService,
  type PublicRequestInput,
} from '../../application/vertical-workspace/customer-request.service.js';
import { VerticalFormService } from '../../application/vertical-workspace/vertical-form.service.js';
import { VerticalWorkspaceService } from '../../application/vertical-workspace/vertical-workspace.service.js';
import type { DocumentKind } from '../../domain/vertical-workspace/vertical-workspace.js';
import {
  SECTION_SPACINGS,
  SECTION_TONES,
  SECTION_TYPES,
} from '../../domain/vertical-workspace/section-catalog.js';

const can = (action: string) => `platform:vertical_workspace:${action}`;
const READ = can('read');
/** Deciding on a request remains a right of the acquisition domain. */
const DECIDE = 'platform:acquisition:review';
const EDIT: Record<DocumentKind, string> = {
  IDENTITY: can('brand'),
  SETTINGS: can('settings'),
  PAGE: can('content'),
};
const EDIT_ANY = Object.values(EDIT);
const DOCUMENT = ':verticalId/documents/:kind/:key';

const revisionOf = (v: unknown) => {
  if (typeof v === 'number' && Number.isInteger(v) && v > 0) return v;
  throw new DomainError(ErrorCode.VALIDATION_ERROR, 'revision is required');
};

/**
 * The management space of each vertical. A right held in one workspace never opens another
 * vertical: the guard admits the route, `actor()` checks the targeted vertical.
 */
@EdgeRoute()
@UseGuards(EdgeAuthGuard, EdgeOptionalWorkspaceGuard, EdgePermissionGuard)
@Controller('edge/vertical-workspaces')
export class EdgeVerticalWorkspaceController {
  constructor(
    private readonly workspaces: VerticalWorkspaceService,
    private readonly context: EdgeContextService,
    private readonly forms: VerticalFormService,
    private readonly requests: CustomerRequestService,
  ) {}

  @Get()
  @RequireEdgePermissions(READ)
  async list() {
    const ctx = this.context.getOrThrow();
    const all = await this.workspaces.list();
    const global = (ctx.globalPermissions ?? ctx.permissions).includes(READ);
    return {
      data: global ? all : all.filter((w) => w.verticalId === ctx.verticalId),
    };
  }

  @Get('section-types')
  @RequireEdgePermissions(READ)
  sectionTypes() {
    return {
      data: {
        types: SECTION_TYPES,
        tones: SECTION_TONES,
        spacings: SECTION_SPACINGS,
      },
    };
  }

  @Get(':verticalId')
  @RequireEdgePermissions(READ)
  async overview(@Param('verticalId', ParseUUIDPipe) id: string) {
    return { data: await this.workspaces.overview(id, this.actor(id, READ)) };
  }

  @Patch(':verticalId')
  @RequireEdgePermissions(can('settings'))
  async update(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Body() body: { publicSlug?: unknown; status?: unknown },
  ) {
    await this.workspaces.updateWorkspace(
      id,
      body ?? {},
      this.actor(id, can('settings')),
    );
    return this.overview(id);
  }

  @Get(':verticalId/activity')
  @RequireEdgePermissions(READ)
  async activity(@Param('verticalId', ParseUUIDPipe) id: string) {
    this.actor(id, READ);
    return { data: await this.workspaces.activity(id) };
  }

  @Post(':verticalId/pages')
  @RequireEdgePermissions(can('content'))
  async createPage(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Body() body: { key?: unknown; title?: unknown; copyFrom?: unknown },
  ) {
    return {
      data: await this.workspaces.createPage(
        id,
        body ?? {},
        this.actor(id, can('content')),
      ),
    };
  }

  @Delete(':verticalId/pages/:key')
  @RequireEdgePermissions(can('content'))
  async archivePage(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('key') key: string,
  ) {
    await this.workspaces.archivePage(id, key, this.actor(id, can('content')));
    return { data: { archived: true } };
  }

  @Put(`${DOCUMENT}/draft`)
  @RequireEdgePermissions(...EDIT_ANY)
  async saveDraft(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('kind') rawKind: string,
    @Param('key') key: string,
    @Body() body: { revision?: unknown; content?: unknown },
  ) {
    const kind = this.kind(rawKind);
    const actor = this.actor(id, EDIT[kind]);
    const revision = revisionOf(body?.revision);
    await this.workspaces.saveDraft(
      id,
      kind,
      key,
      { revision, content: body.content },
      actor,
    );
    return this.overview(id);
  }

  @Put(':verticalId/pages/:key/seo')
  @RequireEdgePermissions(can('seo'), can('content'))
  async saveSeo(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('key') key: string,
    @Body() body: { revision?: unknown; seo?: unknown },
  ) {
    const actor = this.actor(id, can('seo'), can('content'));
    const revision = revisionOf(body?.revision);
    await this.workspaces.saveSeo(id, key, { revision, seo: body.seo }, actor);
    return this.overview(id);
  }

  @Post(`${DOCUMENT}/submit`)
  @HttpCode(200)
  @RequireEdgePermissions(...EDIT_ANY, can('seo'))
  async submit(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('kind') rawKind: string,
    @Param('key') key: string,
    @Body() body: { revision?: unknown },
  ) {
    const kind = this.kind(rawKind);
    const actor = this.actor(
      id,
      EDIT[kind],
      ...(kind === 'PAGE' ? [can('seo')] : []),
    );
    await this.workspaces.submit(
      id,
      kind,
      key,
      revisionOf(body?.revision),
      actor,
    );
    return this.overview(id);
  }

  @Post(`${DOCUMENT}/review`)
  @HttpCode(200)
  @RequireEdgePermissions(can('approve'))
  async review(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('kind') kind: string,
    @Param('key') key: string,
    @Body() body: { revision?: unknown; decision?: unknown; note?: unknown },
  ) {
    const actor = this.actor(id, can('approve'));
    const revision = revisionOf(body?.revision);
    await this.workspaces.review(
      id,
      this.kind(kind),
      key,
      { ...body, decision: body.decision, revision },
      actor,
    );
    return this.overview(id);
  }

  @Post(`${DOCUMENT}/publish`)
  @HttpCode(200)
  @RequireEdgePermissions(can('publish'))
  async publish(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('kind') kind: string,
    @Param('key') key: string,
    @Body() body: { revision?: unknown; effectiveFrom?: string | null },
  ) {
    const actor = this.actor(id, can('publish'));
    const input = {
      revision: revisionOf(body?.revision),
      effectiveFrom: body.effectiveFrom,
    };
    await this.workspaces.publish(id, this.kind(kind), key, input, actor);
    return this.overview(id);
  }

  @Post(`${DOCUMENT}/withdraw`)
  @HttpCode(200)
  @RequireEdgePermissions(can('publish'))
  async withdraw(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('kind') kind: string,
    @Param('key') key: string,
    @Body() body: { scheduledOnly?: boolean },
  ) {
    const actor = this.actor(id, can('publish'));
    await this.workspaces.withdraw(
      id,
      this.kind(kind),
      key,
      body?.scheduledOnly === true,
      actor,
    );
    return this.overview(id);
  }

  @Get(`${DOCUMENT}/versions`)
  @RequireEdgePermissions(READ)
  async versions(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('kind') kind: string,
    @Param('key') key: string,
  ) {
    return {
      data: await this.workspaces.versions(
        id,
        this.kind(kind),
        key,
        this.actor(id, READ),
      ),
    };
  }

  @Post(`${DOCUMENT}/versions/:version/restore`)
  @HttpCode(200)
  @RequireEdgePermissions(can('publish'))
  async restore(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('kind') kind: string,
    @Param('key') key: string,
    @Param('version', ParseIntPipe) version: number,
  ) {
    const actor = this.actor(id, can('publish'));
    await this.workspaces.restore(id, this.kind(kind), key, version, actor);
    return this.overview(id);
  }

  @Post(':verticalId/media/upload')
  @RequireEdgePermissions(can('media'))
  async uploadMedia(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Body()
    body: {
      code: unknown;
      mimeType: unknown;
      base64: unknown;
      alt?: unknown;
      origin?: unknown;
    },
  ) {
    return {
      data: await this.workspaces.uploadMedia(
        id,
        body,
        this.actor(id, can('media')),
      ),
    };
  }

  @Post(':verticalId/media')
  @RequireEdgePermissions(can('media'))
  async registerMedia(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Body()
    body: {
      code: unknown;
      url: unknown;
      mimeType: unknown;
      alt?: unknown;
      origin?: unknown;
    },
  ) {
    return {
      data: await this.workspaces.registerMedia(
        id,
        body,
        this.actor(id, can('media')),
      ),
    };
  }

  @Patch(':verticalId/media/:mediaId')
  @RequireEdgePermissions(can('media'))
  async updateMedia(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
    @Body()
    body: {
      alt?: unknown;
      origin?: unknown;
      rights?: unknown;
      verified?: unknown;
    },
  ) {
    // Certifying the rights of a visual is a review act, not an editing one.
    const needed =
      body?.verified === undefined ? [can('media')] : [can('approve')];
    const actor = this.actor(id, ...needed);
    return {
      data: await this.workspaces.updateMedia(id, mediaId, body ?? {}, actor),
    };
  }

  @Delete(':verticalId/media/:mediaId')
  @RequireEdgePermissions(can('media'))
  async archiveMedia(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ) {
    await this.workspaces.archiveMedia(
      id,
      mediaId,
      this.actor(id, can('media')),
    );
    return { data: { archived: true } };
  }

  @Get(':verticalId/forms')
  @RequireEdgePermissions(READ)
  async listForms(@Param('verticalId', ParseUUIDPipe) id: string) {
    return { data: await this.forms.list(id, this.actor(id, READ)) };
  }

  @Post(':verticalId/forms')
  @RequireEdgePermissions(can('forms'))
  async createForm(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Body() body: { key?: unknown; name?: unknown },
  ) {
    return {
      data: await this.forms.create(
        id,
        body ?? {},
        this.actor(id, can('forms')),
      ),
    };
  }

  @Put(':verticalId/forms/:formId')
  @RequireEdgePermissions(can('forms'))
  async saveForm(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('formId', ParseUUIDPipe) formId: string,
    @Body() body: { versionNumber?: unknown; content?: unknown },
  ) {
    await this.forms.save(id, formId, body ?? {}, this.actor(id, can('forms')));
    return this.listForms(id);
  }

  @Post(':verticalId/forms/:formId/publish')
  @HttpCode(200)
  @RequireEdgePermissions(can('publish'))
  async publishForm(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('formId', ParseUUIDPipe) formId: string,
    @Body() body: { versionNumber?: unknown },
  ) {
    await this.forms.publish(
      id,
      formId,
      body?.versionNumber,
      this.actor(id, can('publish')),
    );
    return this.listForms(id);
  }

  @Post(':verticalId/forms/:formId/withdraw')
  @HttpCode(200)
  @RequireEdgePermissions(can('publish'))
  async withdrawForm(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('formId', ParseUUIDPipe) formId: string,
  ) {
    await this.forms.withdraw(id, formId, this.actor(id, can('publish')));
    return this.listForms(id);
  }

  @Get(':verticalId/requests')
  @RequireEdgePermissions(can('requests'))
  async listRequests(@Param('verticalId', ParseUUIDPipe) id: string) {
    this.actor(id, can('requests'));
    return { data: await this.requests.list(id) };
  }

  @Get(':verticalId/requests/:requestId')
  @RequireEdgePermissions(can('requests'))
  async requestDetail(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    this.actor(id, can('requests'));
    return { data: await this.requests.detail(id, requestId) };
  }

  @Post(':verticalId/requests/:requestId/decision')
  @HttpCode(200)
  @RequireEdgePermissions(DECIDE)
  async decideRequest(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('requestId', ParseUUIDPipe) requestId: string,
    @Body() body: { decision?: unknown; reason?: unknown },
  ) {
    return {
      data: await this.requests.decide(
        id,
        requestId,
        body ?? {},
        this.actor(id, DECIDE),
      ),
    };
  }

  @Post(':verticalId/requests/:requestId/link')
  @RequireEdgePermissions(can('requests'))
  async renewLink(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    return {
      data: await this.requests.renewLink(
        id,
        requestId,
        this.actor(id, can('requests')),
      ),
    };
  }

  @Post(':verticalId/previews')
  @RequireEdgePermissions(READ)
  async preview(
    @Param('verticalId', ParseUUIDPipe) id: string,
    @Body() body: { hours?: number },
  ) {
    const actor = this.actor(id, READ);
    return {
      data: await this.workspaces.createPreview(id, Number(body?.hours), actor),
    };
  }

  private kind(value: string): DocumentKind {
    const kind = value.toUpperCase();
    if (kind in EDIT) return kind as DocumentKind;
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Unknown document kind');
  }

  /** Any of the permissions, held globally or in the workspace of this very vertical. */
  private actor(verticalId: string, ...permissions: string[]): string {
    const ctx = this.context.getOrThrow();
    const held =
      ctx.verticalId === verticalId
        ? ctx.permissions
        : (ctx.globalPermissions ?? ctx.permissions);
    // Without an active workspace every permission of the context is a global one.
    if (!permissions.some((p) => held.includes(p))) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'Vous n’avez pas ce droit sur cette verticale',
      );
    }
    return ctx.administratorId!;
  }
}

/** Published versions only, for the public site. */
@Public()
@Throttle({ default: { limit: 240, ttl: 60_000 } })
@Controller('edge/site/public/vertical-experiences')
export class EdgeVerticalWorkspacePublicController {
  constructor(
    private readonly workspaces: VerticalWorkspaceService,
    private readonly requests: CustomerRequestService,
  ) {}

  @SharedRead()
  @Get()
  async list() {
    return { data: await this.workspaces.publicVerticals() };
  }

  /** The token travels in the body: it stays out of access logs. */
  @Post('preview')
  @HttpCode(200)
  async preview(@Body() body: { token?: unknown }) {
    const token =
      typeof body?.token === 'string' ? body.token.slice(0, 100) : '';
    return { data: await this.workspaces.previewBundle(token) };
  }

  @Post('requests/track')
  @HttpCode(200)
  async track(@Body() body: { token?: unknown }) {
    return { data: await this.requests.track(this.token(body)) };
  }

  @Post('requests/complete')
  @HttpCode(200)
  async complete(@Body() body: { token?: unknown; answers?: unknown }) {
    const token = this.token(body);
    await this.requests.complete(token, body.answers);
    return { data: await this.requests.track(token) };
  }

  @Get(':slug/form')
  async form(@Param('slug') slug: string) {
    return { data: await this.requests.form(slug.slice(0, 80)) };
  }

  @Post(':slug/estimate')
  @HttpCode(200)
  async estimate(
    @Param('slug') slug: string,
    @Body() body: PublicRequestInput,
  ) {
    return {
      data: await this.requests.estimate(slug.slice(0, 80), body ?? {}),
    };
  }

  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Post(':slug/requests')
  async request(@Param('slug') slug: string, @Body() body: PublicRequestInput) {
    return { data: await this.requests.create(slug.slice(0, 80), body ?? {}) };
  }

  private token(body: { token?: unknown } | undefined) {
    return typeof body?.token === 'string' ? body.token.slice(0, 100) : '';
  }

  @SharedRead()
  @Get(':slug')
  async get(@Param('slug') slug: string) {
    return { data: await this.workspaces.publicVertical(slug.slice(0, 80)) };
  }
}
