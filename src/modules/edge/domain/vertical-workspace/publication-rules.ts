import {
  type CatalogFacts,
  type IdentityContent,
  type Json,
  type Localized,
  normalizePage,
  normalizeSettings,
  type PageContent,
  PLATFORM_SETTINGS,
  type SettingsContent,
  type WorkspaceDocument,
  type WorkspaceLocale,
  type WorkspaceMedia,
} from './vertical-workspace.js';
import { SECTION_TYPE_BY_ID, type SectionField } from './section-catalog.js';

/** An ERROR blocks the review and the publication; a WARNING is only shown. */
export type Issue = {
  level: 'ERROR' | 'WARNING';
  path: string;
  message: string;
  /** Solved by the reviewer, not the writer: does not prevent asking for the review. */
  byReviewer?: true;
};
export type IssueContext = {
  media: ReadonlyMap<string, WorkspaceMedia>;
  settings: SettingsContent;
  /** Pages of the vertical a link may point to. */
  pages: ReadonlySet<string>;
};

const LOCALE_NAMES: Record<WorkspaceLocale, string> = {
  fr: 'français',
  en: 'anglais',
  sw: 'swahili',
};

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const channel = (i: number) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  };
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

class IssueCollector {
  readonly issues: Issue[] = [];
  constructor(private readonly ctx: IssueContext) {}

  error(path: string, message: string) {
    this.issues.push({ level: 'ERROR', path, message });
  }
  warn(path: string, message: string) {
    this.issues.push({ level: 'WARNING', path, message });
  }

  localized(v: Localized, required: boolean, path: string) {
    const { defaultLocale, locales } = this.ctx.settings;
    const filled = Object.keys(v).length > 0;
    if (!v[defaultLocale]) {
      if (required || filled)
        this.error(path, `Texte manquant en ${LOCALE_NAMES[defaultLocale]}`);
      return;
    }
    const missing = locales.filter((l) => !v[l]).map((l) => LOCALE_NAMES[l]);
    if (missing.length) this.warn(path, `Non traduit : ${missing.join(', ')}`);
  }

  media(id: string | null, required: boolean, path: string) {
    if (!id) {
      if (required) this.error(path, 'Visuel manquant');
      return;
    }
    const m = this.ctx.media.get(id);
    if (!m) {
      this.error(path, 'Ce média n’appartient pas à la collection de la verticale');
      return;
    }
    if (!m.verified || !m.rights) {
      const message = `« ${m.code} » : droits d’utilisation non vérifiés`;
      this.issues.push({ level: 'ERROR', path, message, byReviewer: true });
    }
    if (!m.origin)
      this.error(
        path,
        `« ${m.code} » : origine non déclarée (capture réelle, prototype…)`,
      );
    this.localized(m.alt, true, `${path} · description de « ${m.code} »`);
  }

  fields(defs: readonly SectionField[], values: Json, path: string) {
    for (const d of defs) {
      const at = `${path} · ${d.label}`;
      const v = values[d.key];
      if (d.type === 'text' || d.type === 'textarea') {
        this.localized((v as Localized) ?? {}, !!d.required, at);
      } else if (d.type === 'code') {
        if (d.required && !v) this.error(at, 'Champ obligatoire');
      } else if (d.type === 'media') {
        this.media((v as string) ?? null, !!d.required, at);
      } else if (d.type === 'link') {
        this.link(
          v as { label: Localized; target: string } | null,
          !!d.required,
          at,
        );
      } else {
        const items = (v as Json[]) ?? [];
        const min = d.minItems ?? 0;
        if (items.length < min) this.error(at, `${min} élément(s) au minimum`);
        items.forEach((item, i) =>
          this.fields(d.item ?? [], item, `${at} ${i + 1}`),
        );
      }
    }
  }

  private link(
    v: { label: Localized; target: string } | null,
    required: boolean,
    path: string,
  ) {
    if (!v) {
      if (required) this.error(path, 'Action obligatoire');
      return;
    }
    if (!v.target) this.error(path, 'Destination manquante');
    else if (
      v.target.startsWith('page:') &&
      !this.ctx.pages.has(v.target.slice(5))
    ) {
      this.error(
        path,
        `La page « ${v.target.slice(5)} » n’existe pas dans cette verticale`,
      );
    }
    this.localized(v.label, true, path);
  }
}

/** Everything that stands between a page and its publication. Hidden sections are not checked. */
export function pageIssues(page: PageContent, ctx: IssueContext): Issue[] {
  const c = new IssueCollector(ctx);
  c.localized(page.title, true, 'Titre de la page');
  c.localized(page.seo.title, !page.seo.noindex, 'SEO · titre');
  c.localized(page.seo.description, !page.seo.noindex, 'SEO · description');
  c.media(page.seo.imageMediaId, false, 'SEO · image de partage');
  const visible = page.sections.filter((s) => !s.hidden);
  if (!visible.length) c.error('Sections', 'Aucune section visible');
  for (const s of visible) {
    const def = SECTION_TYPE_BY_ID.get(s.type)!;
    const path = `${page.sections.indexOf(s) + 1}. ${def.label}`;
    if (def.group === 'Ouverture' && s !== visible[0]) {
      c.error(path, 'Une ouverture se place en première position');
    }
    c.fields(def.fields, s.fields, path);
  }
  return c.issues;
}

export function identityIssues(
  identity: IdentityContent,
  ctx: IssueContext,
): Issue[] {
  const c = new IssueCollector(ctx);
  if (!identity.displayName) c.error('Nom public', 'Champ obligatoire');
  c.localized(identity.tagline, true, 'Signature');
  c.localized(identity.summary, true, 'Résumé');
  const p = identity.palette;
  const pairs: [string, string, string, number][] = [
    ['Texte sur fond', p.ink, p.canvas, 4.5],
    ['Texte sur surface', p.ink, p.surface, 4.5],
    ['Texte sur couleur principale', p.onPrimary, p.primary, 4.5],
    // Links and eyebrows are drawn in the main colour on the canvas and the surface.
    ['Couleur principale sur fond', p.primary, p.canvas, 4.5],
    ['Couleur principale sur surface', p.primary, p.surface, 4.5],
  ];
  for (const [label, a, b, min] of pairs) {
    const ratio = contrast(a, b);
    if (ratio < min)
      c.error(
        `Palette · ${label}`,
        `Contraste ${ratio.toFixed(1)}:1, ${min}:1 requis`,
      );
  }
  if (!identity.logoMediaId)
    c.warn('Logo', 'Aucun logo : le nom public est affiché');
  c.media(identity.logoMediaId, false, 'Logo');
  c.media(identity.coverMediaId, false, 'Image de couverture');
  return c.issues;
}

export function settingsIssues(s: SettingsContent): Issue[] {
  const out: Issue[] = [];
  if (!s.salesModes.length) {
    out.push({
      level: 'ERROR',
      path: 'Modes de vente',
      message: 'Choisissez au moins un mode',
    });
  }
  if (!s.markets.length) {
    out.push({
      level: 'WARNING',
      path: 'Marchés',
      message: 'Aucun marché déclaré',
    });
  }
  return out;
}

export type SalesPosture = {
  /** True only when the official catalogue lets a customer subscribe alone. */
  subscribable: boolean;
  mode: 'SUBSCRIBE' | 'APPLY' | 'QUOTE' | 'CONTACT';
  formSlug: string | null;
  reasons: string[];
};

/** What the public site may offer, from the official catalogue only. */
export function salesPosture(
  settings: SettingsContent,
  facts: CatalogFacts,
): SalesPosture {
  const reasons: string[] = [];
  const available = facts.verticals.some(
    (p) => p.lifecycle === 'PUBLISHED' && p.availability === 'AVAILABLE',
  );
  if (!available)
    reasons.push('Verticale non publiée ou indisponible au catalogue');
  if (!facts.plans.length) reasons.push('Aucune formule publiée');
  else if (
    !facts.plans.some((p) => p.priceMode === 'AUTHORITATIVE' && p.prices.length)
  ) {
    reasons.push('Aucun prix officiel en vigueur');
  }
  const form = facts.forms[0]?.slug ?? null;
  if (!form) reasons.push('Aucun formulaire de souscription publié');
  const modes = new Set(settings.salesModes);
  if (!modes.has('DIRECT'))
    reasons.push('La souscription directe n’est pas activée');

  let mode: SalesPosture['mode'] = 'CONTACT';
  if (!reasons.length) mode = 'SUBSCRIBE';
  else if (available && form && modes.has('VALIDATION')) mode = 'APPLY';
  else if (available && (modes.has('QUOTE') || modes.has('ENTERPRISE')))
    mode = 'QUOTE';
  return {
    subscribable: mode === 'SUBSCRIBE',
    mode,
    formSlug: mode === 'SUBSCRIBE' || mode === 'APPLY' ? form : null,
    reasons,
  };
}

/** Posture of one country: its own modes, else those of the vertical. Not served means contact. */
export function marketPosture(
  settings: SettingsContent,
  facts: CatalogFacts,
  country: string | null,
): SalesPosture & { provenance: 'VERTICAL' | 'MARKET' } {
  const own = country ? settings.marketSales[country] : undefined;
  if (
    country &&
    settings.markets.length &&
    !settings.markets.includes(country)
  ) {
    return {
      subscribable: false,
      mode: 'CONTACT',
      formSlug: null,
      reasons: ['Pays non déclaré dans les marchés de la verticale'],
      provenance: 'VERTICAL',
    };
  }
  return {
    ...salesPosture(own ? { ...settings, salesModes: own } : settings, facts),
    provenance: own ? 'MARKET' : 'VERTICAL',
  };
}

const OPENNESS = ['CONTACT', 'QUOTE', 'APPLY', 'SUBSCRIBE'];
/** What the site announces before knowing the country: the most open of the served markets. */
export function publicPosture(settings: SettingsContent, facts: CatalogFacts) {
  const byMarket = Object.fromEntries(
    settings.markets.map((m) => [m, marketPosture(settings, facts, m)]),
  );
  const best = Object.values(byMarket).reduce<SalesPosture | null>(
    (a, b) =>
      !a || OPENNESS.indexOf(b.mode) > OPENNESS.indexOf(a.mode) ? b : a,
    null,
  );
  return { posture: best ?? salesPosture(settings, facts), byMarket };
}

export type ReadinessDimension = {
  id: string;
  label: string;
  status: 'READY' | 'PARTIAL' | 'MISSING';
  reasons: string[];
  /** Console screen where it is fixed. */
  href: string;
};

/** Independent dimensions, each with the reasons why it is not ready. */
export function readiness(input: {
  documents: readonly WorkspaceDocument[];
  media: readonly WorkspaceMedia[];
  facts: CatalogFacts;
  errorsOf: (d: WorkspaceDocument) => number;
}): ReadinessDimension[] {
  const { documents, media, facts, errorsOf } = input;
  const identity = documents.find((d) => d.kind === 'IDENTITY');
  const settings = documents.find((d) => d.kind === 'SETTINGS');
  const pages = documents.filter((d) => d.kind === 'PAGE');
  const home = pages.find((p) => p.key === 'home');
  const s = settings ? normalizeSettings(settings.content) : PLATFORM_SETTINGS;
  const sectionsOf = (d: WorkspaceDocument) =>
    normalizePage(d.content).sections.filter((x) => !x.hidden);
  const when = (condition: unknown, reason: string) =>
    condition ? [reason] : [];
  const toFix = (n: number, what: string) =>
    when(n > 0, `${what} : ${n} point(s) à corriger`);
  const count = (f: (m: WorkspaceMedia) => boolean) => media.filter(f).length;
  const unverified = count((m) => !m.verified || !m.rights || !m.origin);
  const prototypes = count((m) => m.origin === 'PROTOTYPE');

  const dim = (
    id: string,
    label: string,
    href: string,
    missing: string[],
    partial: string[] = [],
  ) =>
    ({
      id,
      label,
      href,
      status: missing.length ? 'MISSING' : partial.length ? 'PARTIAL' : 'READY',
      reasons: [...missing, ...partial],
    }) as ReadinessDimension;
  const studio = (section: string) =>
    `/edge/workspace/vertical?section=${section}`;

  return [
    dim(
      'IDENTITY',
      'Identité',
      studio('identity'),
      toFix(identity ? errorsOf(identity) : 1, 'Identité'),
    ),
    dim(
      'CONTENT',
      'Contenu',
      studio('pages'),
      when(
        !home || !sectionsOf(home).length,
        'La page d’accueil de la verticale est vide',
      ),
      pages.flatMap((p) => toFix(errorsOf(p), `Page « ${p.key} »`)),
    ),
    dim(
      'VISUAL',
      'Visuels',
      studio('media'),
      when(!media.length, 'Aucun média dans la collection de la verticale'),
      [
        ...when(
          unverified,
          `${unverified} média(s) sans droits ou origine vérifiés`,
        ),
        ...when(
          prototypes,
          `${prototypes} visuel(s) prototype, signalés comme tels au public`,
        ),
      ],
    ),
    dim(
      'APPLICATION',
      'Applications',
      '/edge/provisioning/experience',
      when(
        !facts.applications.length,
        'Aucune application publiée dans le registre',
      ),
    ),
    dim(
      'CAPABILITY',
      'Fiche catalogue',
      '/edge/catalog',
      when(
        !facts.verticals.some((p) => p.lifecycle === 'PUBLISHED'),
        'La verticale n’est pas publiée au catalogue',
      ),
    ),
    dim(
      'COMMERCIAL',
      'Offre commerciale',
      '/edge/commercial',
      [
        ...when(!facts.plans.length, 'Aucune formule publiée'),
        ...when(
          facts.plans.length && !facts.plans.some((p) => p.prices.length),
          'Aucun prix officiel en vigueur',
        ),
      ],
      when(!s.salesModes.length, 'Aucun mode de vente choisi'),
    ),
    dim(
      'FORM',
      'Formulaires',
      '/edge/acquisition?section=forms',
      when(!facts.forms.length, 'Aucun formulaire de souscription publié'),
    ),
    dim(
      'MARKET',
      'Marchés et langues',
      studio('settings'),
      when(!s.markets.length, 'Aucun marché déclaré'),
    ),
    dim(
      'LEGAL',
      'Mentions légales',
      studio('pages'),
      when(
        !pages.some((p) =>
          sectionsOf(p).some((x) => x.type === 'LEGAL_NOTICE'),
        ),
        'Aucune mention légale propre à la verticale',
      ),
    ),
    dim(
      'PUBLICATION',
      'Publication',
      studio('publishing'),
      [
        ...when(!identity?.live, 'Identité non publiée'),
        ...when(!settings?.live, 'Réglages non publiés'),
        ...when(!home?.live, 'Page d’accueil non publiée'),
      ],
      documents
        .filter((d) => d.live && d.live.sourceRevision !== d.revision)
        .map((d) => `« ${d.key} » : modifications non publiées`),
    ),
  ];
}
