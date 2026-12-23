import { createHash, randomBytes } from 'node:crypto';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import {
  assertKey,
  assertPageKey,
  type CatalogFacts,
  diffContent,
  type DocumentKind,
  emptyPage,
  type IdentityContent,
  identityProvenance,
  type Json,
  type LiveDocument,
  localized,
  MEDIA_ORIGINS,
  mediaRefs,
  normalizeContent,
  normalizeIdentity,
  normalizePage,
  normalizeSeo,
  normalizeSettings,
  oneOf,
  type PageContent,
  PLATFORM_IDENTITY,
  PLATFORM_SETTINGS,
  type VerticalWorkspace,
  type VerticalWorkspaceRepositoryPort,
  publicPage,
  type WorkspaceDocument,
  type WorkspaceMedia,
} from '../../domain/vertical-workspace/vertical-workspace.js';
import {
  identityIssues,
  type Issue,
  type IssueContext,
  pageIssues,
  readiness,
  publicPosture,
  salesPosture,
  settingsIssues,
} from '../../domain/vertical-workspace/publication-rules.js';
import type { SiteAssetStoragePort } from '../../infrastructure/site/site-asset-storage.js';

const HOME = 'home';
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
/** Raster images only: an SVG can carry scripts. The signature is checked, not only the header. */
const IMAGE_SIGNATURES: Record<string, (b: Buffer) => boolean> = {
  'image/png': (b) => b.subarray(0, 4).toString('hex') === '89504e47',
  'image/jpeg': (b) => b.subarray(0, 3).toString('hex') === 'ffd8ff',
  'image/webp': (b) =>
    b.subarray(0, 4).toString('latin1') === 'RIFF' &&
    b.subarray(8, 12).toString('latin1') === 'WEBP',
};
const EXTERNAL_MEDIA = new Set([
  ...Object.keys(IMAGE_SIGNATURES),
  'video/mp4',
  'application/pdf',
]);

const invalid = (message: string) =>
  new DomainError(ErrorCode.VALIDATION_ERROR, message);
const conflict = (message: string) =>
  new DomainError(ErrorCode.CONFLICT, message);
const notFound = (message: string) =>
  new DomainError(ErrorCode.RESOURCE_NOT_FOUND, message);
const STALE =
  'Ce contenu a changé entre-temps : rechargez la page avant de continuer';
const hash = (token: string) =>
  createHash('sha256').update(token).digest('hex');

export class VerticalWorkspaceService {
  constructor(
    private readonly repo: VerticalWorkspaceRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly assets: SiteAssetStoragePort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  list() {
    return this.repo.list();
  }

  /** Everything the console shows for one vertical; nothing here is sent to the public site. */
  async overview(verticalId: string, actorId: string) {
    const { workspace, documents, media } = await this.load(
      verticalId,
      actorId,
    );
    const facts = await this.repo.facts(verticalId);
    const ctx = this.issueContext(documents, media);
    const withIssues = documents.map((d) => ({
      ...d,
      issues: this.issuesOf(d, ctx),
    }));
    const errorsOf = (d: WorkspaceDocument) =>
      this.issuesOf(d, ctx).filter((i) => i.level === 'ERROR').length;
    const identity = documents.find((d) => d.kind === 'IDENTITY')!;
    return {
      workspace,
      documents: withIssues,
      media,
      catalog: facts,
      sales: salesPosture(ctx.settings, facts),
      salesByMarket: publicPosture(ctx.settings, facts).byMarket,
      platformIdentity: PLATFORM_IDENTITY,
      identityProvenance: identityProvenance(
        normalizeIdentity(identity.content),
      ),
      readiness: readiness({ documents, media, facts, errorsOf }),
    };
  }

  async updateWorkspace(
    verticalId: string,
    input: { publicSlug?: unknown; status?: unknown },
    actorId: string,
  ) {
    const { workspace, documents } = await this.load(verticalId, actorId);
    const patch: { publicSlug?: string; status?: VerticalWorkspace['status'] } =
      {};
    if (input.publicSlug !== undefined) {
      patch.publicSlug = assertKey(input.publicSlug, 'Adresse publique');
      // The address is a public promise: search engines and links depend on it.
      if (
        patch.publicSlug !== workspace.publicSlug &&
        documents.some((d) => d.live)
      ) {
        throw conflict(
          'L’adresse publique ne change plus une fois la verticale publiée',
        );
      }
    }
    if (input.status !== undefined) {
      patch.status = oneOf(
        input.status,
        ['ACTIVE', 'SUSPENDED', 'ARCHIVED'] as const,
        'Statut',
      );
    }
    if (!(await this.repo.updateWorkspace(workspace.id, patch, actorId))) {
      throw conflict(
        'Cette adresse publique est déjà utilisée par une autre verticale',
      );
    }
    await this.record('workspace_updated', workspace, workspace.id, actorId, {
      before: { publicSlug: workspace.publicSlug, status: workspace.status },
      after: patch,
    });
  }

  async createPage(
    verticalId: string,
    input: { key?: unknown; title?: unknown; copyFrom?: unknown },
    actorId: string,
  ) {
    const { workspace, documents } = await this.load(verticalId, actorId);
    const key = assertPageKey(input.key);
    const source =
      input.copyFrom === undefined
        ? null
        : this.find(
            documents,
            'PAGE',
            assertKey(input.copyFrom, 'Page à dupliquer'),
          );
    const content: PageContent = {
      ...(source ? normalizePage(source.content) : emptyPage()),
      title: localized(input.title, 'Titre de la page', 120),
      navOrder: documents.filter((d) => d.kind === 'PAGE').length * 10,
    };
    const id = await this.repo.createPage(workspace.id, key, content, actorId);
    if (!id) throw conflict(`La page « ${key} » existe déjà`);
    await this.record('page_created', workspace, id, actorId, {
      key,
      copyFrom: source?.key,
    });
    return { id, key };
  }

  async archivePage(verticalId: string, key: string, actorId: string) {
    const { workspace, document } = await this.document(
      verticalId,
      'PAGE',
      key,
      actorId,
    );
    if (key === HOME)
      throw conflict('La page d’accueil de la verticale ne peut pas être archivée');
    if (document.live || document.scheduled) {
      throw conflict('Retirez d’abord cette page du site');
    }
    await this.repo.archivePage(document.id, actorId);
    await this.record('page_archived', workspace, document.id, actorId, {
      key,
    });
  }

  async saveDraft(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    input: { revision: number; content: unknown },
    actorId: string,
  ) {
    const { workspace, document } = await this.document(
      verticalId,
      kind,
      key,
      actorId,
    );
    await this.store(
      workspace,
      document,
      input.revision,
      normalizeContent(kind, input.content),
      actorId,
    );
  }

  /** SEO alone, for people who may not touch the sections. */
  async saveSeo(
    verticalId: string,
    key: string,
    input: { revision: number; seo: unknown },
    actorId: string,
  ) {
    const { workspace, document } = await this.document(
      verticalId,
      'PAGE',
      key,
      actorId,
    );
    const content = {
      ...normalizePage(document.content),
      seo: normalizeSeo(input.seo),
    };
    await this.store(workspace, document, input.revision, content, actorId);
  }

  async submit(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    revision: number,
    actorId: string,
  ) {
    const found = await this.document(verticalId, kind, key, actorId);
    this.assertPublishable(found.document, found.ctx, true);
    await this.move(found, revision, 'DRAFT', 'IN_REVIEW', null, actorId);
  }

  async review(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    input: { revision: number; decision: unknown; note?: unknown },
    actorId: string,
  ) {
    const decision = oneOf(input.decision, ['APPROVE', 'RETURN'], 'Décision');
    const note =
      typeof input.note === 'string' ? input.note.trim().slice(0, 1000) : '';
    if (decision === 'RETURN' && note.length < 3)
      throw invalid('Indiquez ce qui doit être corrigé');
    const found = await this.document(verticalId, kind, key, actorId);
    if (decision === 'APPROVE')
      this.assertPublishable(found.document, found.ctx);
    await this.move(
      found,
      input.revision,
      'IN_REVIEW',
      decision === 'APPROVE' ? 'APPROVED' : 'DRAFT',
      note || null,
      actorId,
    );
  }

  async publish(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    input: { revision: number; effectiveFrom?: string | null },
    actorId: string,
  ) {
    const { workspace, document, ctx } = await this.document(
      verticalId,
      kind,
      key,
      actorId,
    );
    if (document.revision !== input.revision) throw conflict(STALE);
    if (document.status !== 'APPROVED')
      throw conflict('Ce contenu doit d’abord être approuvé');
    if (document.live?.sourceRevision === document.revision) {
      throw conflict('Cette version est déjà en ligne');
    }
    this.assertPublishable(document, ctx);
    const effectiveFrom = this.effectiveDate(input.effectiveFrom);
    const version = await this.repo.publish(document.id, {
      content: normalizeContent(kind, document.content),
      sourceRevision: document.revision,
      effectiveFrom,
      approvedBy: document.approvedBy,
      restoredFrom: null,
      actorId,
    });
    if (!version) throw conflict(STALE);
    await this.record('published', workspace, document.id, actorId, {
      kind,
      key,
      version: version.versionNumber,
      effectiveFrom: version.effectiveFrom,
      approvedBy: document.approvedBy,
    });
    return {
      versionNumber: version.versionNumber,
      effectiveFrom: version.effectiveFrom,
    };
  }

  /** A past version goes back online as a new version: history is never rewritten. */
  async restore(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    versionNumber: number,
    actorId: string,
  ) {
    const { workspace, document, ctx } = await this.document(
      verticalId,
      kind,
      key,
      actorId,
    );
    const past = (await this.repo.versions(document.id)).find(
      (v) => v.versionNumber === versionNumber,
    );
    if (!past) throw notFound('Version introuvable');
    if (document.live?.versionNumber === versionNumber)
      throw conflict('Cette version est déjà en ligne');
    const content = normalizeContent(kind, past.content);
    this.assertPublishable({ ...document, content }, ctx);
    const version = await this.repo.publish(document.id, {
      content,
      sourceRevision: past.sourceRevision,
      effectiveFrom: null,
      approvedBy: past.approvedBy,
      restoredFrom: versionNumber,
      actorId,
    });
    await this.record('restored', workspace, document.id, actorId, {
      kind,
      key,
      from: versionNumber,
      version: version?.versionNumber,
    });
    return { versionNumber: version?.versionNumber };
  }

  async withdraw(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    scheduledOnly: boolean,
    actorId: string,
  ) {
    const { workspace, document } = await this.document(
      verticalId,
      kind,
      key,
      actorId,
    );
    const count = await this.repo.withdraw(document.id, actorId, scheduledOnly);
    if (!count) throw conflict('Rien à retirer du site');
    await this.record(
      scheduledOnly ? 'schedule_cancelled' : 'withdrawn',
      workspace,
      document.id,
      actorId,
      {
        kind,
        key,
      },
    );
  }

  async versions(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    actorId: string,
  ) {
    const { document } = await this.document(verticalId, kind, key, actorId);
    const versions = await this.repo.versions(document.id);
    return versions.map(({ content, ...v }) => ({
      ...v,
      // What publishing the current draft would change compared with this version.
      changesToDraft: diffContent(
        content,
        normalizeContent(kind, document.content),
      ).slice(0, 200),
    }));
  }

  async activity(verticalId: string) {
    const { items } = await this.audit.list({
      page: 1,
      limit: 100,
      verticalId,
    });
    return items.filter((e) => e.eventType.startsWith('vertical_workspace.'));
  }

  // ── Media ────────────────────────────────────────────────────────────────

  async uploadMedia(
    verticalId: string,
    input: {
      code: unknown;
      mimeType: unknown;
      base64: unknown;
      alt?: unknown;
      origin?: unknown;
    },
    actorId: string,
  ) {
    const { workspace } = await this.load(verticalId, actorId);
    const mimeType = oneOf(
      input.mimeType,
      Object.keys(IMAGE_SIGNATURES),
      'Format',
    );
    const body = Buffer.from(
      typeof input.base64 === 'string' ? input.base64 : '',
      'base64',
    );
    if (!body.length || body.length > MAX_UPLOAD_BYTES)
      throw invalid('Image vide ou supérieure à 8 Mo');
    if (!IMAGE_SIGNATURES[mimeType]!(body))
      throw invalid('Le fichier n’est pas une image du format annoncé');
    const meta = this.mediaInput(workspace, input);
    const stored = await this.assets.upload(body, {
      filename: `${meta.code}.${mimeType.split('/')[1]}`,
      mimeType,
      folder: `verticals/${workspace.verticalCode.toLowerCase()}`,
    });
    const media = await this.repo.addMedia(
      verticalId,
      { ...meta, ...stored, mimeType },
      actorId,
    );
    if (!media) {
      await this.assets.delete(stored.storageKey);
      throw conflict('Un média porte déjà ce code');
    }
    await this.record('media_added', workspace, media.id, actorId, {
      code: media.code,
    });
    return media;
  }

  /** A file already served by the site or by a CDN. */
  async registerMedia(
    verticalId: string,
    input: {
      code: unknown;
      url: unknown;
      mimeType: unknown;
      alt?: unknown;
      origin?: unknown;
    },
    actorId: string,
  ) {
    const { workspace } = await this.load(verticalId, actorId);
    const url = typeof input.url === 'string' ? input.url.trim() : '';
    if (
      url.length > 600 ||
      !/^(\/media\/[\w\-./]+|https:\/\/[^\s"'<>]+)$/.test(url) ||
      url.includes('..')
    ) {
      throw invalid('Adresse du média : /media/… (site) ou https://…');
    }
    const media = await this.repo.addMedia(
      verticalId,
      {
        ...this.mediaInput(workspace, input),
        url,
        storageKey: null,
        mimeType: oneOf(input.mimeType, [...EXTERNAL_MEDIA], 'Format'),
      },
      actorId,
    );
    if (!media) throw conflict('Un média porte déjà ce code');
    await this.record('media_added', workspace, media.id, actorId, {
      code: media.code,
      url,
    });
    return media;
  }

  async updateMedia(
    verticalId: string,
    id: string,
    input: {
      alt?: unknown;
      origin?: unknown;
      rights?: unknown;
      verified?: unknown;
    },
    actorId: string,
  ) {
    const { workspace } = await this.load(verticalId, actorId);
    const media = await this.repo.updateMedia(
      verticalId,
      id,
      {
        alt:
          input.alt === undefined
            ? undefined
            : localized(input.alt, 'Description', 200),
        origin:
          input.origin === undefined
            ? undefined
            : oneOf(input.origin, MEDIA_ORIGINS, 'Origine'),
        rights:
          typeof input.rights === 'string'
            ? input.rights.trim().slice(0, 300) || null
            : undefined,
        // A new origin or a new statement of rights has to be verified again.
        verified:
          typeof input.verified === 'boolean'
            ? input.verified
            : input.rights !== undefined || input.origin !== undefined
              ? false
              : undefined,
      },
      actorId,
    );
    if (!media)
      throw notFound('Média introuvable dans la collection de la verticale');
    await this.record('media_updated', workspace, id, actorId, {
      code: media.code,
      origin: media.origin,
      rights: media.rights,
      verified: media.verified,
    });
    return media;
  }

  async archiveMedia(verticalId: string, id: string, actorId: string) {
    const { workspace, documents, media } = await this.load(
      verticalId,
      actorId,
    );
    const target = media.find((m) => m.id === id);
    if (!target)
      throw notFound('Média introuvable dans la collection de la verticale');
    const onSite = documents.filter((d) => d.live || d.scheduled);
    const versions = await Promise.all(
      onSite.map((d) => this.repo.versions(d.id)),
    );
    const used = mediaRefs([
      documents.map((d) => d.content),
      // Online or scheduled: the working copy may already have moved on.
      versions.flat().flatMap((v) => (v.withdrawnAt ? [] : [v.content])),
    ]);
    if (used.includes(id)) {
      throw conflict(
        'Ce visuel est encore utilisé par une page : remplacez-le d’abord',
      );
    }
    await this.repo.archiveMedia(verticalId, id, actorId);
    await this.record('media_archived', workspace, id, actorId, {
      code: target.code,
    });
  }

  // ── Preview and public site ──────────────────────────────────────────────

  async createPreview(verticalId: string, hours: number, actorId: string) {
    const { workspace } = await this.load(verticalId, actorId);
    const token = randomBytes(32).toString('base64url');
    const ttl = Math.min(Math.max(Math.trunc(hours) || 24, 1), 72);
    const expiresAt = new Date(this.now().getTime() + ttl * 60 * 60 * 1000);
    await this.repo.createPreview(
      workspace.id,
      hash(token),
      expiresAt,
      actorId,
    );
    await this.record('preview_created', workspace, workspace.id, actorId, {
      expiresAt,
    });
    return { token, expiresAt };
  }

  /** Working content, for the holder of a valid preview link only. */
  async previewBundle(token: string) {
    const workspace = await this.repo.previewWorkspace(hash(token));
    if (!workspace) throw notFound('Aperçu expiré ou inconnu');
    const documents = (await this.repo.documents(workspace.id)).map((d) => ({
      kind: d.kind,
      key: d.key,
      content: d.content,
      versionNumber: 0,
      publishedAt: d.updatedAt,
    }));
    return this.bundle(workspace, documents, true);
  }

  async publicVertical(slug: string) {
    const [found] = await this.repo.live(slug);
    const bundle =
      found && (await this.bundle(found.workspace, found.documents, false));
    if (!bundle) throw notFound('Verticale non publiée');
    return bundle;
  }

  async publicVerticals() {
    const all = await this.repo.live();
    const bundles = await Promise.all(
      all.map((p) => this.bundle(p.workspace, p.documents, false)),
    );
    return bundles
      .filter((b) => b !== null)
      .map(({ pages, applications, plans, addons: _addons, media, ...b }) => ({
        ...b,
        pageKeys: Object.keys(pages),
        applicationCount: applications.length,
        planCount: plans.length,
        media: Object.fromEntries(
          Object.entries(media).filter(([id]) =>
            [b.identity.logoMediaId, b.identity.coverMediaId].includes(id),
          ),
        ),
      }));
  }

  private async bundle(
    workspace: VerticalWorkspace,
    documents: LiveDocument[],
    preview: boolean,
  ) {
    const get = (kind: DocumentKind, key?: string) =>
      documents.find((d) => d.kind === kind && (!key || d.key === key));
    const identityDoc = get('IDENTITY');
    const settingsDoc = get('SETTINGS');
    // A vertical exists in public once its identity, settings and home page are all published.
    if (!identityDoc || !settingsDoc || !get('PAGE', HOME)) return null;
    const identity = normalizeIdentity(identityDoc.content);
    const settings = normalizeSettings(settingsDoc.content);
    const pages = Object.fromEntries(
      documents
        .filter((d) => d.kind === 'PAGE')
        .map((d) => [
          d.key,
          {
            ...publicPage(normalizePage(d.content)),
            version: d.versionNumber,
            publishedAt: d.publishedAt,
          },
        ]),
    );
    const [facts, media] = await Promise.all([
      this.repo.facts(workspace.verticalId),
      this.repo.media(workspace.verticalId),
    ]);
    const used = new Set(mediaRefs([identity, pages]));
    const { posture: sales, byMarket } = publicPosture(settings, facts);
    return {
      slug: workspace.publicSlug,
      verticalSlug: workspace.verticalCode.toLowerCase().replace(/_/g, '-'),
      preview,
      identity,
      settings,
      // The reasons stay in the console: the site only needs what it may offer.
      sales: {
        subscribable: sales.subscribable,
        mode: sales.mode,
        formSlug: sales.formSlug,
        byMarket: Object.fromEntries(
          Object.entries(byMarket).map(([m, p]) => [m, p.mode]),
        ),
      },
      applications: facts.applications,
      plans: this.publicPlans(facts),
      addons: facts.addons,
      navigation: Object.entries(pages)
        .filter(([key, p]) => key !== HOME && p.showInNav)
        .sort(([, a], [, b]) => a.navOrder - b.navOrder)
        .map(([key, p]) => ({ key, title: p.title })),
      pages,
      // Rights are checked again here: withdrawing them removes the visual from the site.
      media: Object.fromEntries(
        media
          .filter(
            (m) => used.has(m.id) && (preview || (m.verified && m.rights)),
          )
          .map((m) => [
            m.id,
            { url: m.url, mimeType: m.mimeType, alt: m.alt, origin: m.origin },
          ]),
      ),
    };
  }

  private publicPlans(facts: CatalogFacts) {
    return facts.plans.map((p) => ({
      ...p,
      prices: ['AUTHORITATIVE', 'INDICATIVE'].includes(p.priceMode)
        ? p.prices
        : [],
    }));
  }

  // ── Internals ────────────────────────────────────────────────────────────

  private async load(verticalId: string, actorId: string) {
    const workspace = await this.repo.ensure(verticalId, actorId);
    if (!workspace) throw notFound('Verticale introuvable');
    const [documents, media] = await Promise.all([
      this.repo.documents(workspace.id),
      this.repo.media(verticalId),
    ]);
    return { workspace, documents, media };
  }

  private async document(
    verticalId: string,
    kind: DocumentKind,
    key: string,
    actorId: string,
  ) {
    const { workspace, documents, media } = await this.load(
      verticalId,
      actorId,
    );
    return {
      workspace,
      document: this.find(documents, kind, key),
      ctx: this.issueContext(documents, media),
    };
  }

  private find(
    documents: WorkspaceDocument[],
    kind: DocumentKind,
    key: string,
  ) {
    const found = documents.find((d) => d.kind === kind && d.key === key);
    if (!found)
      throw notFound(
        kind === 'PAGE' ? `Page « ${key} » introuvable` : 'Contenu introuvable',
      );
    return found;
  }

  private issueContext(
    documents: WorkspaceDocument[],
    media: WorkspaceMedia[],
  ): IssueContext {
    const settings = documents.find((d) => d.kind === 'SETTINGS');
    return {
      media: new Map(media.map((m) => [m.id, m])),
      settings: settings
        ? normalizeSettings(settings.content)
        : PLATFORM_SETTINGS,
      pages: new Set(
        documents.filter((d) => d.kind === 'PAGE').map((d) => d.key),
      ),
    };
  }

  private issuesOf(
    d: Pick<WorkspaceDocument, 'kind' | 'content'>,
    ctx: IssueContext,
  ): Issue[] {
    if (d.kind === 'PAGE') return pageIssues(normalizePage(d.content), ctx);
    if (d.kind === 'SETTINGS')
      return settingsIssues(normalizeSettings(d.content));
    return identityIssues(normalizeIdentity(d.content) as IdentityContent, ctx);
  }

  private assertPublishable(
    d: WorkspaceDocument,
    ctx: IssueContext,
    forReview = false,
  ) {
    const errors = this.issuesOf(d, ctx).filter(
      (i) => i.level === 'ERROR' && !(forReview && i.byReviewer),
    );
    if (!errors.length) return;
    const first = errors
      .slice(0, 3)
      .map((e) => `${e.path} : ${e.message}`)
      .join(' ; ');
    throw conflict(
      `${errors.length} point(s) à corriger avant publication. ${first}`,
    );
  }

  private async store(
    workspace: VerticalWorkspace,
    document: WorkspaceDocument,
    revision: number,
    content: Json,
    actorId: string,
  ) {
    const changes = diffContent(document.content, content).map((c) => c.path);
    if (!changes.length && document.revision === revision) return;
    if (!(await this.repo.saveDraft(document.id, revision, content, actorId)))
      throw conflict(STALE);
    await this.record('draft_saved', workspace, document.id, actorId, {
      kind: document.kind,
      key: document.key,
      revision: revision + 1,
      changes: changes.slice(0, 50),
    });
  }

  private async move(
    found: { workspace: VerticalWorkspace; document: WorkspaceDocument },
    revision: number,
    from: 'DRAFT' | 'IN_REVIEW',
    to: 'DRAFT' | 'IN_REVIEW' | 'APPROVED',
    note: string | null,
    actorId: string,
  ) {
    const { workspace, document } = found;
    const done = await this.repo.transition(document.id, {
      revision,
      from,
      to,
      note,
      actorId,
    });
    if (!done) throw conflict(STALE);
    const event =
      to === 'IN_REVIEW'
        ? 'submitted'
        : to === 'APPROVED'
          ? 'approved'
          : 'returned';
    await this.record(event, workspace, document.id, actorId, {
      kind: document.kind,
      key: document.key,
      revision,
      note,
      // Allowed for small teams, but always visible in the audit trail.
      ...(to === 'APPROVED'
        ? { selfApproved: document.submittedBy === actorId }
        : {}),
    });
  }

  private effectiveDate(value: string | null | undefined): Date | null {
    if (!value) return null;
    const now = this.now();
    const at = new Date(value);
    if (Number.isNaN(at.getTime()))
      throw invalid('Date de publication invalide');
    if (at.getTime() > now.getTime() + 365 * DAY_MS)
      throw invalid('Programmation limitée à un an');
    return at > now ? at : null;
  }

  private mediaInput(
    workspace: VerticalWorkspace,
    input: { code: unknown; alt?: unknown; origin?: unknown },
  ) {
    const code = assertKey(input.code, 'Code du média');
    const prefix = `${workspace.verticalCode.toLowerCase().replace(/_/g, '-')}-`;
    return {
      // Codes are unique on the whole site: the vertical is part of them.
      code: code.startsWith(prefix) ? code : `${prefix}${code}`,
      alt: localized(input.alt, 'Description', 200),
      origin: input.origin
        ? oneOf(input.origin, MEDIA_ORIGINS, 'Origine')
        : null,
      rights: null,
    };
  }

  private async record(
    event: string,
    workspace: VerticalWorkspace,
    subjectId: string,
    actorId: string,
    details: Record<string, unknown>,
  ) {
    await this.audit.create({
      eventType: `vertical_workspace.${event}`,
      actorId,
      subjectType: 'VERTICAL_WORKSPACE',
      subjectId,
      verticalId: workspace.verticalId,
      details: { vertical: workspace.publicSlug, ...details },
    });
  }
}
