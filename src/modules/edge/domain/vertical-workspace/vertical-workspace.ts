import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import {
  SECTION_SPACINGS,
  SECTION_TONES,
  SECTION_TYPE_BY_ID,
  type SectionField,
} from './section-catalog.js';

export const WORKSPACE_LOCALES = ['fr', 'en', 'sw'] as const;
export type WorkspaceLocale = (typeof WORKSPACE_LOCALES)[number];
export type Localized = Partial<Record<WorkspaceLocale, string>>;
export type Json = Record<string, unknown>;

export type DocumentKind = 'IDENTITY' | 'SETTINGS' | 'PAGE';
export type DocumentStatus = 'DRAFT' | 'IN_REVIEW' | 'APPROVED';
export const SALES_MODES = [
  'DIRECT',
  'VALIDATION',
  'QUOTE',
  'ENTERPRISE',
  'SERVICE',
] as const;
export const TYPOGRAPHIES = ['MODERN', 'EDITORIAL', 'TECHNICAL'] as const;
export const CORNERS = ['SHARP', 'SOFT', 'ROUND'] as const;
export const PATTERNS = ['NONE', 'GRID', 'DOTS', 'WAVES', 'DIAGONAL'] as const;
export const MEDIA_ORIGINS = [
  'REAL_CAPTURE',
  'PROTOTYPE',
  'PHOTO',
  'ILLUSTRATION',
  'BRAND',
] as const;
export const PALETTE_KEYS = [
  'canvas',
  'surface',
  'ink',
  'primary',
  'onPrimary',
  'accent',
] as const;
export type Palette = Record<(typeof PALETTE_KEYS)[number], string>;

export type IdentityContent = {
  displayName: string;
  tagline: Localized;
  summary: Localized;
  palette: Palette;
  typography: (typeof TYPOGRAPHIES)[number];
  corners: (typeof CORNERS)[number];
  pattern: (typeof PATTERNS)[number];
  logoMediaId: string | null;
  coverMediaId: string | null;
};
export type SettingsContent = {
  defaultLocale: WorkspaceLocale;
  locales: WorkspaceLocale[];
  markets: string[];
  salesModes: (typeof SALES_MODES)[number][];
  /** Countries sold differently; the others inherit the sales modes of the vertical. */
  marketSales: Record<string, (typeof SALES_MODES)[number][]>;
};
export type PageSection = {
  id: string;
  type: string;
  layout: string;
  tone: (typeof SECTION_TONES)[number];
  spacing: (typeof SECTION_SPACINGS)[number];
  hidden: boolean;
  fields: Json;
};
export type PageSeo = {
  title: Localized;
  description: Localized;
  noindex: boolean;
  imageMediaId: string | null;
};
export type PageContent = {
  title: Localized;
  showInNav: boolean;
  navOrder: number;
  seo: PageSeo;
  sections: PageSection[];
};

export type VerticalWorkspace = {
  id: string;
  verticalId: string;
  verticalCode: string;
  verticalName: string;
  publicSlug: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
};
export type LiveVersion = {
  versionNumber: number;
  effectiveFrom: Date;
  sourceRevision: number;
};
export type WorkspaceDocument = {
  id: string;
  workspaceId: string;
  kind: DocumentKind;
  key: string;
  content: Json;
  revision: number;
  status: DocumentStatus;
  submittedBy: string | null;
  approvedBy: string | null;
  reviewNote: string | null;
  updatedBy: string;
  updatedAt: Date;
  live: LiveVersion | null;
  scheduled: LiveVersion | null;
};
export type DocumentVersion = {
  id: string;
  versionNumber: number;
  sourceRevision: number;
  content: Json;
  effectiveFrom: Date;
  publishedBy: string;
  approvedBy: string | null;
  restoredFrom: number | null;
  withdrawnAt: Date | null;
  createdAt: Date;
};
export type WorkspaceMedia = {
  id: string;
  code: string;
  url: string;
  mimeType: string | null;
  alt: Localized;
  origin: (typeof MEDIA_ORIGINS)[number] | null;
  verified: boolean;
  rights: string | null;
  updatedAt: Date;
};
export type CatalogFacts = {
  verticals: {
    code: string;
    name: string;
    lifecycle: string;
    availability: string;
  }[];
  applications: {
    code: string;
    name: string;
    kind: string;
    description: string | null;
  }[];
  plans: {
    code: string;
    name: string;
    summary: string | null;
    tier: string | null;
    priceMode: string;
    features: string[];
    prices: {
      currency: string;
      amount: string;
      billingFrequency: string | null;
    }[];
  }[];
  addons: {
    code: string;
    name: string;
    description: string | null;
    plans: { code: string; compatibility: string }[];
    prices: {
      currency: string;
      amount: string;
      billingFrequency: string | null;
    }[];
  }[];
  forms: { slug: string; name: string }[];
};

const fail = (message: string): never => {
  throw new DomainError(ErrorCode.VALIDATION_ERROR, message);
};
const isObject = (v: unknown): v is Json =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEX = /^#[0-9a-f]{6}$/i;
/** Page of the vertical, commercial action, page of the site or https address; nothing else. */
const LINK_TARGET =
  /^(page:[a-z0-9]+(-[a-z0-9]+)*|action:(start|demo|contact|pricing)|\/(?![/\\])[\w\-./?=&#%]*|https:\/\/[^\s"'<>]+)$/;
/** Segments the site already owns below /verticals/<slug>/. */
const RESERVED_PAGE_KEYS = new Set(['capabilities', 'start']);

export function assertKey(value: unknown, what: string): string {
  const v = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (v.length < 2 || v.length > 80 || !KEY.test(v)) {
    fail(
      `${what} : 2 à 80 caractères, lettres sans accent, chiffres et tirets`,
    );
  }
  return v;
}
export function assertPageKey(value: unknown): string {
  const v = assertKey(value, 'Adresse de la page');
  if (RESERVED_PAGE_KEYS.has(v))
    fail(`L’adresse « ${v} » est réservée par le site`);
  return v;
}

function text(v: unknown, path: string, max: number): string {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') return fail(`${path} : texte attendu`);
  // Plain text only: markup is refused rather than silently cleaned.
  if (/<\/?[a-z!][^>]*>/i.test(v))
    fail(`${path} : le balisage HTML n’est pas accepté`);
  if (v.trim().length > max) fail(`${path} : ${max} caractères au maximum`);
  return v.trim();
}
export function localized(v: unknown, path: string, max: number): Localized {
  if (v === undefined || v === null) return {};
  if (!isObject(v)) return fail(`${path} : un texte par langue est attendu`);
  const out: Localized = {};
  for (const [k, value] of Object.entries(v)) {
    const locale = oneOf(k, WORKSPACE_LOCALES, path);
    const t = text(value, `${path} (${k})`, max);
    if (t) out[locale] = t;
  }
  return out;
}
export function oneOf<T extends string>(
  v: unknown,
  allowed: readonly T[],
  path: string,
): T {
  return allowed.includes(v as T)
    ? (v as T)
    : fail(`${path} : valeur attendue ${allowed.join(', ')}`);
}
function mediaId(v: unknown, path: string): string | null {
  if (v === undefined || v === null || v === '') return null;
  return typeof v === 'string' && UUID.test(v)
    ? v
    : fail(`${path} : média inconnu`);
}
function keysOnly(o: Json, allowed: readonly string[], path: string) {
  const extra = Object.keys(o).filter((k) => !allowed.includes(k));
  if (extra.length) fail(`${path} : champ non prévu (${extra.join(', ')})`);
}
function array(v: unknown, path: string): unknown[] {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v : fail(`${path} : liste attendue`);
}

function fieldValue(f: SectionField, v: unknown, path: string): unknown {
  switch (f.type) {
    case 'text':
    case 'textarea':
      return localized(v, path, f.max ?? 200);
    case 'code':
      return text(v, path, f.max ?? 200);
    case 'media':
      return mediaId(v, path);
    case 'link': {
      if (v === undefined || v === null) return null;
      if (!isObject(v)) return fail(`${path} : lien invalide`);
      keysOnly(v, ['label', 'target'], path);
      const label = localized(v.label, path, 60);
      const target = text(v.target, path, 300);
      if (!target && !Object.keys(label).length) return null;
      if (target && !LINK_TARGET.test(target)) {
        fail(
          `${path} : destination refusée (page de la verticale, page du site ou adresse https)`,
        );
      }
      return { label, target };
    }
    case 'list': {
      const items = array(v, path);
      if (items.length > (f.maxItems ?? 20))
        fail(`${path} : ${f.maxItems} éléments au maximum`);
      return items.map((item, i) =>
        fieldValues(f.item ?? [], item, `${path} ${i + 1}`),
      );
    }
  }
}
function fieldValues(
  defs: readonly SectionField[],
  value: unknown,
  path: string,
): Json {
  const v = value ?? {};
  if (!isObject(v)) return fail(`${path} : contenu invalide`);
  keysOnly(
    v,
    defs.map((d) => d.key),
    path,
  );
  return Object.fromEntries(
    defs.map((d) => [d.key, fieldValue(d, v[d.key], `${path} · ${d.label}`)]),
  );
}

/** Structure check on every save: an incomplete draft is fine, an unknown shape is not. */
export function normalizePage(input: unknown): PageContent {
  if (!isObject(input)) return fail('Page invalide');
  keysOnly(
    input,
    ['title', 'showInNav', 'navOrder', 'seo', 'sections'],
    'Page',
  );
  const sections = array(input.sections, 'Sections');
  if (sections.length > 30) fail('Une page compte 30 sections au maximum');
  const ids = new Set<string>();
  return {
    title: localized(input.title, 'Titre de la page', 120),
    showInNav: input.showInNav !== false,
    navOrder: Math.min(
      Math.max(Math.trunc(Number(input.navOrder) || 0), 0),
      999,
    ),
    seo: normalizeSeo(input.seo),
    sections: sections.map((s, i): PageSection => {
      const path = `Section ${i + 1}`;
      if (!isObject(s)) return fail(`${path} : contenu invalide`);
      keysOnly(
        s,
        ['id', 'type', 'layout', 'tone', 'spacing', 'hidden', 'fields'],
        path,
      );
      const def = SECTION_TYPE_BY_ID.get(String(s.type));
      if (!def)
        return fail(
          `${path} : type « ${String(s.type)} » hors de la bibliothèque`,
        );
      const id = assertKey(s.id, `${path}, identifiant`);
      if (ids.has(id)) fail(`${path} : identifiant en double`);
      ids.add(id);
      return {
        id,
        type: def.type,
        layout: oneOf(
          s.layout ?? def.layouts[0]!.id,
          def.layouts.map((l) => l.id),
          `${path}, disposition`,
        ),
        tone: oneOf(s.tone ?? 'CANVAS', SECTION_TONES, `${path}, ton`),
        spacing: oneOf(
          s.spacing ?? 'NORMAL',
          SECTION_SPACINGS,
          `${path}, espacement`,
        ),
        hidden: s.hidden === true,
        fields: fieldValues(def.fields, s.fields, `${i + 1}. ${def.label}`),
      };
    }),
  };
}
export function normalizeSeo(input: unknown): PageSeo {
  const seo = input ?? {};
  if (!isObject(seo)) return fail('SEO invalide');
  keysOnly(seo, ['title', 'description', 'noindex', 'imageMediaId'], 'SEO');
  return {
    title: localized(seo.title, 'SEO · titre', 70),
    description: localized(seo.description, 'SEO · description', 170),
    noindex: seo.noindex === true,
    imageMediaId: mediaId(seo.imageMediaId, 'SEO · image'),
  };
}
export function normalizeIdentity(input: unknown): IdentityContent {
  if (!isObject(input)) return fail('Identité invalide');
  keysOnly(
    input,
    ['displayName', 'tagline', 'summary', ...Object.keys(PLATFORM_IDENTITY)],
    'Identité',
  );
  const p = input.palette ?? {};
  if (!isObject(p)) return fail('Palette invalide');
  keysOnly(p, PALETTE_KEYS, 'Palette');
  const base = PLATFORM_IDENTITY;
  return {
    displayName: text(input.displayName, 'Nom public', 80),
    tagline: localized(input.tagline, 'Signature', 120),
    summary: localized(input.summary, 'Résumé', 320),
    palette: Object.fromEntries(
      PALETTE_KEYS.map((k) => {
        const v = p[k] ?? base.palette[k];
        return [
          k,
          typeof v === 'string' && HEX.test(v)
            ? v.toLowerCase()
            : fail(`Palette · ${k} : couleur #rrggbb attendue`),
        ];
      }),
    ) as Palette,
    typography: oneOf(
      input.typography ?? base.typography,
      TYPOGRAPHIES,
      'Typographie',
    ),
    corners: oneOf(input.corners ?? base.corners, CORNERS, 'Angles'),
    pattern: oneOf(input.pattern ?? base.pattern, PATTERNS, 'Motif'),
    logoMediaId: mediaId(input.logoMediaId, 'Logo'),
    coverMediaId: mediaId(input.coverMediaId, 'Couverture'),
  };
}
const salesModes = (v: unknown) => [
  ...new Set(
    array(v, 'Modes de vente').map((m) =>
      oneOf(m, SALES_MODES, 'Modes de vente'),
    ),
  ),
];

export function normalizeSettings(input: unknown): SettingsContent {
  if (!isObject(input)) return fail('Réglages invalides');
  keysOnly(input, Object.keys(PLATFORM_SETTINGS), 'Réglages');
  const unique = <T>(v: T[]) => [...new Set(v)];
  const defaultLocale = oneOf(
    input.defaultLocale ?? 'fr',
    WORKSPACE_LOCALES,
    'Langue par défaut',
  );
  const markets = unique(
    array(input.markets, 'Marchés').map((m) =>
      typeof m === 'string' && /^[A-Z]{2}$/.test(m)
        ? m
        : fail('Marchés : code pays à deux lettres attendu'),
    ),
  );
  const marketSales = isObject(input.marketSales) ? input.marketSales : {};
  return {
    defaultLocale,
    locales: unique([
      defaultLocale,
      ...array(input.locales, 'Langues').map((l) =>
        oneOf(l, WORKSPACE_LOCALES, 'Langues'),
      ),
    ]),
    markets,
    salesModes: salesModes(input.salesModes),
    // A rule disappears with its country.
    marketSales: Object.fromEntries(
      markets
        .filter((m) => Array.isArray(marketSales[m]))
        .map((m) => [m, salesModes(marketSales[m])]),
    ),
  };
}
export function normalizeContent(kind: DocumentKind, input: unknown): Json {
  if (kind === 'PAGE') return normalizePage(input);
  return kind === 'IDENTITY'
    ? normalizeIdentity(input)
    : normalizeSettings(input);
}

/** Platform level of the inheritance: what a vertical gets until it sets its own value. */
export const PLATFORM_IDENTITY: Omit<
  IdentityContent,
  'displayName' | 'tagline' | 'summary'
> = {
  palette: {
    canvas: '#ffffff',
    surface: '#f4f4f6',
    ink: '#101014',
    primary: '#5b2fd6',
    onPrimary: '#ffffff',
    accent: '#8052ff',
  },
  typography: 'MODERN',
  corners: 'SOFT',
  pattern: 'NONE',
  logoMediaId: null,
  coverMediaId: null,
};
export const PLATFORM_SETTINGS: SettingsContent = {
  defaultLocale: 'fr',
  locales: ['fr', 'en', 'sw'],
  markets: [],
  salesModes: [],
  marketSales: {},
};
export const emptyPage = (): PageContent => ({
  title: {},
  showInNav: true,
  navOrder: 0,
  seo: { title: {}, description: {}, noindex: false, imageMediaId: null },
  sections: [],
});

/** Where each effective value of the identity comes from. */
export function identityProvenance(
  identity: IdentityContent,
): Record<string, string> {
  const same = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);
  return Object.fromEntries(
    Object.entries(PLATFORM_IDENTITY).map(([k, v]) => [
      k,
      same((identity as Json)[k], v) ? 'PLATFORM' : 'VERTICAL',
    ]),
  );
}

/** Paths whose value differs between two contents. */
export function diffContent(
  before: unknown,
  after: unknown,
  path = '',
): { path: string; before: unknown; after: unknown }[] {
  if (JSON.stringify(before) === JSON.stringify(after)) return [];
  const bothLists = Array.isArray(before) && Array.isArray(after);
  if (bothLists || (isObject(before) && isObject(after))) {
    const a = before as Json;
    const b = after as Json;
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) =>
      diffContent(a[k], b[k], path ? `${path}.${k}` : k),
    );
  }
  return [{ path, before: before ?? null, after: after ?? null }];
}

/** Media referenced by a content, whatever its kind. */
export function mediaRefs(value: unknown): string[] {
  if (typeof value === 'string') return UUID.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(mediaRefs);
  return isObject(value) ? Object.values(value).flatMap(mediaRefs) : [];
}

/** Removes hidden sections and console-only fields before anything leaves the platform. */
export function publicPage(page: PageContent): PageContent {
  return {
    ...page,
    sections: page.sections
      .filter((s) => !s.hidden && SECTION_TYPE_BY_ID.has(s.type))
      .map((s) => {
        const internal = SECTION_TYPE_BY_ID.get(s.type)!.fields.filter(
          (f) => f.internal,
        );
        const fields = Object.entries(s.fields).filter(
          ([k]) => !internal.some((f) => f.key === k),
        );
        return { ...s, fields: Object.fromEntries(fields) };
      }),
  };
}

export type NewVersion = {
  content: Json;
  sourceRevision: number;
  /** Null = now, on the clock of the database. */
  effectiveFrom: Date | null;
  approvedBy: string | null;
  restoredFrom: number | null;
  actorId: string;
};
export type NewMedia = {
  code: string;
  url: string;
  storageKey: string | null;
  mimeType: string;
  alt: Localized;
  origin: string | null;
  rights: string | null;
};
export type MediaPatch = {
  alt?: Localized;
  origin?: string;
  rights?: string | null;
  verified?: boolean;
};
export type LiveDocument = {
  kind: DocumentKind;
  key: string;
  content: Json;
  versionNumber: number;
  publishedAt: Date;
};

export interface VerticalWorkspaceRepositoryPort {
  /** Creates the workspace of a vertical with its identity, settings and home documents if missing. */
  ensure(verticalId: string, actorId: string): Promise<VerticalWorkspace | null>;
  list(): Promise<
    (VerticalWorkspace & { livePages: number; pendingReview: number })[]
  >;
  /** False when the public address is already taken. */
  updateWorkspace(
    id: string,
    patch: { publicSlug?: string; status?: VerticalWorkspace['status'] },
    actorId: string,
  ): Promise<boolean>;
  documents(workspaceId: string): Promise<WorkspaceDocument[]>;
  /** Null when the address already exists. */
  createPage(
    workspaceId: string,
    key: string,
    content: PageContent,
    actorId: string,
  ): Promise<string | null>;
  /** False when the revision is no longer the current one. */
  saveDraft(
    id: string,
    revision: number,
    content: Json,
    actorId: string,
  ): Promise<boolean>;
  transition(
    id: string,
    input: {
      revision: number;
      from: DocumentStatus;
      to: DocumentStatus;
      note: string | null;
      actorId: string;
    },
  ): Promise<boolean>;
  archivePage(id: string, actorId: string): Promise<void>;
  /** Null when the approved revision changed meanwhile. */
  publish(id: string, input: NewVersion): Promise<DocumentVersion | null>;
  withdraw(
    id: string,
    actorId: string,
    scheduledOnly: boolean,
  ): Promise<number>;
  versions(id: string): Promise<DocumentVersion[]>;
  media(verticalId: string): Promise<WorkspaceMedia[]>;
  /** Null when the code already exists. */
  addMedia(
    verticalId: string,
    input: NewMedia,
    actorId: string,
  ): Promise<WorkspaceMedia | null>;
  updateMedia(
    verticalId: string,
    id: string,
    patch: MediaPatch,
    actorId: string,
  ): Promise<WorkspaceMedia | null>;
  /** The row stays: past versions still name it. False when it is not in the collection. */
  archiveMedia(
    verticalId: string,
    id: string,
    actorId: string,
  ): Promise<boolean>;
  facts(verticalId: string): Promise<CatalogFacts>;
  createPreview(
    workspaceId: string,
    tokenHash: string,
    expiresAt: Date,
    actorId: string,
  ): Promise<void>;
  previewWorkspace(tokenHash: string): Promise<VerticalWorkspace | null>;
  /** Contents in effect now, of ACTIVE workspaces only. */
  live(
    slug?: string,
  ): Promise<{ workspace: VerticalWorkspace; documents: LiveDocument[] }[]>;
}
export const VERTICAL_WORKSPACE_REPOSITORY_PORT = Symbol(
  'VERTICAL_WORKSPACE_REPOSITORY_PORT',
);
