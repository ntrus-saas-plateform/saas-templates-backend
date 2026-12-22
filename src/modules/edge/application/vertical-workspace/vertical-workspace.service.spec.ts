import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type DocumentVersion,
  emptyPage,
  type Json,
  type PageContent,
  PLATFORM_IDENTITY,
  PLATFORM_SETTINGS,
  type VerticalWorkspace,
  type VerticalWorkspaceRepositoryPort,
  type WorkspaceDocument,
  type WorkspaceMedia,
} from '../../domain/vertical-workspace/vertical-workspace.js';
import { VerticalWorkspaceService } from './vertical-workspace.service.js';

const VERTICAL = '54144cbf-dc08-48a2-b1fb-2a8ffe8437f3';
const MEDIA = 'aaaaaaaa-0000-4000-8000-000000000001';
const t = (fr: string) => ({ fr, en: fr, sw: fr });

/** Same rules as the SQL: one live version per document, revisions checked on every write. */
class FakeRepo implements VerticalWorkspaceRepositoryPort {
  workspace: VerticalWorkspace = {
    id: 'ws',
    verticalId: VERTICAL,
    verticalCode: 'PHARMACY',
    verticalName: 'Pharmacy',
    publicSlug: 'pharmacy',
    status: 'ACTIVE',
  };
  docs: WorkspaceDocument[] = [];
  history = new Map<string, DocumentVersion[]>();
  mediaItems: WorkspaceMedia[] = [
    {
      id: MEDIA,
      code: 'pharmacy-hero',
      url: '/media/x.jpg',
      mimeType: 'image/jpeg',
      alt: t('Comptoir'),
      origin: 'PHOTO',
      verified: true,
      rights: 'Okapi',
      updatedAt: new Date(),
    },
  ];
  catalog = {
    verticals: [],
    applications: [],
    plans: [],
    addons: [],
    forms: [],
  } as Awaited<ReturnType<VerticalWorkspaceRepositoryPort['facts']>>;
  previews = new Map<string, Date>();

  constructor() {
    this.add('IDENTITY', 'identity', {
      displayName: 'Okapi Pharmacy',
      tagline: t('Signature'),
      summary: t('Résumé'),
      ...PLATFORM_IDENTITY,
    });
    this.add('SETTINGS', 'settings', {
      ...PLATFORM_SETTINGS,
      salesModes: ['QUOTE'],
    });
    this.add('PAGE', 'home', page());
  }
  add(kind: WorkspaceDocument['kind'], key: string, content: Json) {
    const id = `${kind}-${key}`;
    this.docs.push({
      id,
      workspaceId: 'ws',
      kind,
      key,
      content,
      revision: 1,
      status: 'DRAFT',
      submittedBy: null,
      approvedBy: null,
      reviewNote: null,
      updatedBy: 'x',
      updatedAt: new Date(),
      live: null,
      scheduled: null,
    });
    return id;
  }
  private versionsOf(id: string) {
    return (this.history.get(id) ?? []).filter((v) => !v.withdrawnAt);
  }
  async ensure(id: string) {
    return id === VERTICAL ? this.workspace : null;
  }
  async list() {
    return [];
  }
  async updateWorkspace(_: string, patch: Partial<VerticalWorkspace>) {
    Object.assign(this.workspace, patch);
    return true;
  }
  async documents() {
    return this.docs.map((d) => {
      const all = this.versionsOf(d.id);
      const past = all.filter((v) => v.effectiveFrom <= new Date());
      return {
        ...d,
        live: past.at(-1) ?? null,
        scheduled: all.find((v) => v.effectiveFrom > new Date()) ?? null,
      };
    });
  }
  async createPage(_: string, key: string, content: PageContent) {
    return this.docs.some((d) => d.key === key)
      ? null
      : this.add('PAGE', key, content);
  }
  async saveDraft(id: string, revision: number, content: Json) {
    const d = this.docs.find((x) => x.id === id && x.revision === revision);
    if (!d) return false;
    Object.assign(d, {
      content,
      revision: revision + 1,
      status: 'DRAFT',
      approvedBy: null,
    });
    return true;
  }
  async transition(
    id: string,
    i: Parameters<VerticalWorkspaceRepositoryPort['transition']>[1],
  ) {
    const d = this.docs.find(
      (x) => x.id === id && x.revision === i.revision && x.status === i.from,
    );
    if (!d) return false;
    d.status = i.to;
    if (i.to === 'IN_REVIEW') d.submittedBy = i.actorId;
    if (i.to === 'APPROVED') d.approvedBy = i.actorId;
    return true;
  }
  async archivePage(id: string) {
    this.docs = this.docs.filter((d) => d.id !== id);
  }
  async publish(
    id: string,
    i: Parameters<VerticalWorkspaceRepositoryPort['publish']>[1],
  ) {
    const all = this.history.get(id) ?? [];
    for (const v of all)
      if (v.effectiveFrom > new Date()) v.withdrawnAt = new Date();
    const v: DocumentVersion = {
      id: `${id}-${all.length + 1}`,
      versionNumber: all.length + 1,
      sourceRevision: i.sourceRevision,
      content: structuredClone(i.content),
      effectiveFrom: i.effectiveFrom ?? new Date(),
      publishedBy: i.actorId,
      approvedBy: i.approvedBy,
      restoredFrom: i.restoredFrom,
      withdrawnAt: null,
      createdAt: new Date(),
    };
    this.history.set(id, [...all, v]);
    return v;
  }
  async withdraw(id: string, _: string, scheduledOnly: boolean) {
    const out = this.versionsOf(id).filter(
      (v) => !scheduledOnly || v.effectiveFrom > new Date(),
    );
    for (const v of out) v.withdrawnAt = new Date();
    return out.length;
  }
  async versions(id: string) {
    return this.history.get(id) ?? [];
  }
  async media() {
    return this.mediaItems;
  }
  async addMedia(
    _: string,
    m: Parameters<VerticalWorkspaceRepositoryPort['addMedia']>[1],
  ) {
    return {
      ...m,
      id: 'new',
      verified: false,
      updatedAt: new Date(),
    } as WorkspaceMedia;
  }
  async updateMedia(
    _: string,
    id: string,
    p: Parameters<VerticalWorkspaceRepositoryPort['updateMedia']>[2],
  ) {
    const m = this.mediaItems.find((x) => x.id === id);
    if (!m) return null;
    return Object.assign(
      m,
      Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)),
    );
  }
  async archiveMedia(_: string, id: string) {
    this.mediaItems = this.mediaItems.filter((m) => m.id !== id);
    return true;
  }
  async facts() {
    return this.catalog;
  }
  async createPreview(_: string, hash: string, expiresAt: Date) {
    this.previews.set(hash, expiresAt);
  }
  async previewWorkspace(hash: string) {
    return this.previews.has(hash) ? this.workspace : null;
  }
  async live(slug?: string) {
    if (
      this.workspace.status !== 'ACTIVE' ||
      (slug && slug !== this.workspace.publicSlug)
    )
      return [];
    const documents = (await this.documents()).flatMap((d) => {
      const v = this.versionsOf(d.id)
        .filter((x) => x.effectiveFrom <= new Date())
        .at(-1);
      return v
        ? [
            {
              kind: d.kind,
              key: d.key,
              content: v.content,
              versionNumber: v.versionNumber,
              publishedAt: v.effectiveFrom,
            },
          ]
        : [];
    });
    return [{ workspace: this.workspace, documents }];
  }
}

function page(): PageContent {
  return {
    ...emptyPage(),
    title: t('Accueil'),
    seo: {
      title: t('T'),
      description: t('D'),
      noindex: false,
      imageMediaId: null,
    },
    sections: [
      {
        id: 'hero',
        type: 'SPLIT_HERO',
        layout: 'MEDIA_RIGHT',
        tone: 'CANVAS',
        spacing: 'NORMAL',
        hidden: false,
        fields: {
          eyebrow: {},
          title: t('Promesse'),
          lead: {},
          media: MEDIA,
          primaryLink: null,
          secondaryLink: null,
        },
      },
    ],
  };
}

describe('VerticalWorkspaceService', () => {
  let repo: FakeRepo;
  let service: VerticalWorkspaceService;
  const audit = { create: vi.fn(), list: vi.fn() };
  const assets = {
    upload: vi.fn().mockResolvedValue({ storageKey: 'k', url: '/u' }),
    delete: vi.fn(),
    read: vi.fn(),
  };
  const doc = (key: string) => repo.docs.find((d) => d.key === key)!;
  const online = async (
    kind: 'IDENTITY' | 'SETTINGS' | 'PAGE',
    key: string,
    at?: string,
  ) => {
    const revision = doc(key).revision;
    await service.submit(VERTICAL, kind, key, revision, 'writer');
    await service.review(
      VERTICAL,
      kind,
      key,
      { revision, decision: 'APPROVE' },
      'reviewer',
    );
    return service.publish(
      VERTICAL,
      kind,
      key,
      { revision, effectiveFrom: at },
      'publisher',
    );
  };
  const launch = async () => {
    await online('IDENTITY', 'identity');
    await online('SETTINGS', 'settings');
    await online('PAGE', 'home');
  };
  const edit = async (fields: Json) => {
    const d = doc('home');
    const content = structuredClone(d.content) as PageContent;
    Object.assign(content.sections[0]!.fields, fields);
    await service.saveDraft(
      VERTICAL,
      'PAGE',
      'home',
      { revision: d.revision, content },
      'writer',
    );
  };
  const titleOnline = async () =>
    (await service.publicVertical('pharmacy')).pages.home!.sections[0]!.fields
      .title;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = new FakeRepo();
    service = new VerticalWorkspaceService(repo, audit as never, assets);
  });

  it('shows a vertical in public only once identity, settings and home are published', async () => {
    await expect(service.publicVertical('pharmacy')).rejects.toThrow(
      'non publié',
    );
    await online('IDENTITY', 'identity');
    await online('PAGE', 'home');
    await expect(service.publicVertical('pharmacy')).rejects.toThrow(
      'non publié',
    );
    expect(await service.publicVerticals()).toEqual([]);
    await online('SETTINGS', 'settings');
    expect((await service.publicVertical('pharmacy')).identity.displayName).toBe(
      'Okapi Pharmacy',
    );
    expect(await service.publicVerticals()).toHaveLength(1);
  });

  it('never leaks a draft: edits stay private until their own publication', async () => {
    await launch();
    await edit({ title: t('Brouillon') });
    expect(await titleOnline()).toEqual(t('Promesse'));
    await online('PAGE', 'home');
    expect(await titleOnline()).toEqual(t('Brouillon'));
  });

  it('requires an approval of the exact revision', async () => {
    await expect(
      service.publish(VERTICAL, 'PAGE', 'home', { revision: 1 }, 'p'),
    ).rejects.toThrow('approuvé');
    await service.submit(VERTICAL, 'PAGE', 'home', 1, 'w');
    await service.review(
      VERTICAL,
      'PAGE',
      'home',
      { revision: 1, decision: 'APPROVE' },
      'r',
    );
    await edit({ title: t('Après approbation') });
    await expect(
      service.publish(VERTICAL, 'PAGE', 'home', { revision: 1 }, 'p'),
    ).rejects.toThrow('changé');
    await expect(
      service.publish(VERTICAL, 'PAGE', 'home', { revision: 2 }, 'p'),
    ).rejects.toThrow('approuvé');
  });

  it('refuses two people overwriting each other', async () => {
    const content = doc('home').content;
    await edit({ title: t('Premier') });
    await expect(
      service.saveDraft(
        VERTICAL,
        'PAGE',
        'home',
        { revision: 1, content },
        'other',
      ),
    ).rejects.toThrow('changé');
  });

  it('schedules without changing what is online, and cancels', async () => {
    await launch();
    await edit({ title: t('Demain') });
    await online(
      'PAGE',
      'home',
      new Date(Date.now() + 86_400_000).toISOString(),
    );
    expect(await titleOnline()).toEqual(t('Promesse'));
    await service.withdraw(VERTICAL, 'PAGE', 'home', true, 'p');
    expect(await titleOnline()).toEqual(t('Promesse'));
  });

  it('restores a past version as a new one', async () => {
    await launch();
    await edit({ title: t('V2') });
    await online('PAGE', 'home');
    const r = await service.restore(VERTICAL, 'PAGE', 'home', 1, 'p');
    expect(r.versionNumber).toBe(3);
    expect(await titleOnline()).toEqual(t('Promesse'));
    expect(await repo.versions('PAGE-home')).toHaveLength(3);
  });

  it('removes a visual from the site as soon as its rights are withdrawn', async () => {
    await launch();
    expect(
      (await service.publicVertical('pharmacy')).media[MEDIA],
    ).toBeDefined();
    await service.updateMedia(
      VERTICAL,
      MEDIA,
      { rights: 'Autre accord' },
      'editor',
    );
    expect(repo.mediaItems[0]!.verified).toBe(false);
    expect((await service.publicVertical('pharmacy')).media).toEqual({});
  });

  it('does not expose the internal reasons, hidden sections or evidence references', async () => {
    const content = page();
    content.sections.push(
      {
        ...content.sections[0]!,
        id: 'quote',
        type: 'TESTIMONIAL',
        layout: 'DEFAULT',
        fields: {
          quote: t('Q'),
          author: 'A',
          role: t('R'),
          evidenceRef: 'SECRET-REF',
        },
      },
      { ...content.sections[0]!, id: 'later', hidden: true },
    );
    doc('home').content = content;
    await launch();
    const json = JSON.stringify(await service.publicVertical('pharmacy'));
    expect(json).not.toContain('SECRET-REF');
    expect(json).not.toContain('"later"');
    expect(json).not.toContain('reasons');
  });

  it('keeps the public address once the vertical is online', async () => {
    await service.updateWorkspace(
      VERTICAL,
      { publicSlug: 'okapi-pharmacy' },
      'a',
    );
    await online('IDENTITY', 'identity');
    await expect(
      service.updateWorkspace(VERTICAL, { publicSlug: 'autre' }, 'a'),
    ).rejects.toThrow('ne change plus');
  });

  it('hides a suspended vertical without touching its versions', async () => {
    await launch();
    await service.updateWorkspace(VERTICAL, { status: 'SUSPENDED' }, 'a');
    await expect(service.publicVertical('pharmacy')).rejects.toThrow(
      'non publié',
    );
    await service.updateWorkspace(VERTICAL, { status: 'ACTIVE' }, 'a');
    await expect(service.publicVertical('pharmacy')).resolves.toBeDefined();
  });

  it('opens a preview of the working content to the holder of the token only', async () => {
    const { token } = await service.createPreview(VERTICAL, 24, 'a');
    expect([...repo.previews.keys()]).not.toContain(token);
    expect((await service.previewBundle(token))?.preview).toBe(true);
    await expect(service.previewBundle(`${token}x`)).rejects.toThrow('expiré');
  });

  it('accepts only genuine raster images', async () => {
    const upload = (mimeType: string, body: Buffer) =>
      service.uploadMedia(
        VERTICAL,
        { code: 'logo', mimeType, base64: body.toString('base64') },
        'a',
      );
    await expect(
      upload('image/svg+xml', Buffer.from('<svg/>')),
    ).rejects.toThrow('Format');
    await expect(upload('image/png', Buffer.from('<script>'))).rejects.toThrow(
      'format annoncé',
    );
    const media = await upload(
      'image/png',
      Buffer.from('89504e470d0a1a0a', 'hex'),
    );
    expect(media.code).toBe('pharmacy-logo');
    expect(media.verified).toBe(false);
  });

  it('lets a page be submitted before the rights of its visuals are verified, not approved', async () => {
    repo.mediaItems[0]!.verified = false;
    await service.submit(VERTICAL, 'PAGE', 'home', 1, 'w');
    await expect(
      service.review(
        VERTICAL,
        'PAGE',
        'home',
        { revision: 1, decision: 'APPROVE' },
        'r',
      ),
    ).rejects.toThrow('droits');
  });

  it('marks a self-approval in the audit trail', async () => {
    await service.submit(VERTICAL, 'PAGE', 'home', 1, 'same');
    await service.review(
      VERTICAL,
      'PAGE',
      'home',
      { revision: 1, decision: 'APPROVE' },
      'same',
    );
    expect(audit.create).toHaveBeenLastCalledWith(
      expect.objectContaining({
        eventType: 'vertical_workspace.approved',
        verticalId: VERTICAL,
        details: expect.objectContaining({ selfApproved: true }),
      }),
    );
  });
});
