import { describe, expect, it } from 'vitest';
import {
  type CatalogFacts,
  diffContent,
  emptyPage,
  normalizeIdentity,
  normalizePage,
  normalizeSettings,
  type PageContent,
  PLATFORM_IDENTITY,
  PLATFORM_SETTINGS,
} from './vertical-workspace.js';
import {
  contrast,
  identityIssues,
  pageIssues,
  salesPosture,
} from './publication-rules.js';
import { SECTION_TYPES } from './section-catalog.js';

const section = (type: string, fields: object = {}, id = 's1') => ({
  id,
  type,
  fields,
});
const pageWith = (...sections: object[]) =>
  normalizePage({ ...emptyPage(), sections });
const ctx = {
  media: new Map(),
  settings: PLATFORM_SETTINGS,
  pages: new Set(['home']),
};
const errors = (p: PageContent) =>
  pageIssues(p, ctx)
    .filter((i) => i.level === 'ERROR')
    .map((i) => `${i.path} : ${i.message}`);

describe('page structure', () => {
  it('accepts an empty draft of every type of the library', () => {
    for (const t of SECTION_TYPES)
      expect(() => pageWith(section(t.type))).not.toThrow();
  });
  it.each([
    ['unknown type', section('RAW_HTML')],
    ['unknown field', section('FAQ', { css: 'x' })],
    ['markup', section('FAQ', { title: { fr: '<script>alert(1)</script>' } })],
    ['unknown locale', section('FAQ', { title: { de: 'x' } })],
    ['a price typed by hand', section('PRICING_TABLE', { price: '10' })],
    [
      'script link',
      section('FINAL_CTA', {
        primaryLink: { label: {}, target: 'javascript:x' },
      }),
    ],
    [
      'protocol-relative link',
      section('FINAL_CTA', { primaryLink: { label: {}, target: '//x.y' } }),
    ],
    [
      'plain http link',
      section('FINAL_CTA', {
        primaryLink: { label: {}, target: 'http://x.y' },
      }),
    ],
  ])('refuses %s', (_, s) => {
    expect(() => pageWith(s)).toThrow();
  });
  it('refuses two sections with the same id', () => {
    expect(() => pageWith(section('FAQ'), section('FAQ'))).toThrow('double');
  });
});

describe('publication rules', () => {
  it('explains what blocks a page', () => {
    const out = errors(
      pageWith(
        section('FAQ', {}, 'faq'),
        section('SPLIT_HERO', { title: { en: 'Only English' } }, 'hero'),
        section(
          'FINAL_CTA',
          { primaryLink: { label: { fr: 'Voir' }, target: 'page:absente' } },
          'cta',
        ),
      ),
    ).join('\n');
    expect(out).toContain('Questions : 1 élément(s) au minimum');
    expect(out).toContain('Une ouverture se place en première position');
    expect(out).toContain('Texte manquant en français');
    expect(out).toContain('Visuel manquant');
    expect(out).toContain('La page « absente » n’existe pas');
  });
  it('requires evidence for a testimonial', () => {
    const quote = { quote: { fr: 'Q' }, author: 'A', role: { fr: 'R' } };
    expect(errors(pageWith(section('TESTIMONIAL', quote))).join()).toContain(
      'preuve',
    );
  });
  it('blocks an unreadable palette', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
    const identity = normalizeIdentity({
      displayName: 'X',
      palette: { ...PLATFORM_IDENTITY.palette, ink: '#cccccc' },
    });
    const blocked = identityIssues(identity, ctx).filter((i) =>
      i.path.startsWith('Palette'),
    );
    expect(blocked.length).toBeGreaterThan(0);
  });
  it('keeps the platform palette valid', () => {
    const issues = identityIssues(normalizeIdentity({ displayName: 'X' }), ctx);
    expect(issues.filter((i) => i.path.startsWith('Palette'))).toEqual([]);
  });
});

describe('sales posture', () => {
  const full: CatalogFacts = {
    verticals: [
      {
        code: 'P',
        name: 'P',
        lifecycle: 'PUBLISHED',
        availability: 'AVAILABLE',
      },
    ],
    applications: [],
    plans: [
      {
        code: 'A',
        name: 'A',
        summary: null,
        tier: null,
        priceMode: 'AUTHORITATIVE',
        features: [],
        prices: [{ currency: 'USD', amount: '1', billingFrequency: 'MONTHLY' }],
      },
    ],
    addons: [],
    forms: [{ slug: 'f', name: 'F' }],
  };
  const modes = (...salesModes: string[]) => normalizeSettings({ salesModes });

  it('offers a subscription only when the whole official chain exists', () => {
    expect(salesPosture(modes('DIRECT'), full).mode).toBe('SUBSCRIBE');
    for (const missing of [
      { verticals: [] },
      { plans: [] },
      { forms: [] },
      { plans: [{ ...full.plans[0]!, prices: [] }] },
    ]) {
      const p = salesPosture(modes('DIRECT'), { ...full, ...missing });
      expect(p.subscribable).toBe(false);
      expect(p.reasons.length).toBeGreaterThan(0);
    }
  });
  it('falls back to application, quote, then contact', () => {
    expect(salesPosture(modes('VALIDATION'), full).mode).toBe('APPLY');
    expect(salesPosture(modes('QUOTE'), full).mode).toBe('QUOTE');
    expect(
      salesPosture(modes('DIRECT', 'QUOTE'), { ...full, verticals: [] }).mode,
    ).toBe('CONTACT');
  });
});

it('lists the changed paths between two versions', () => {
  expect(
    diffContent({ a: 1, b: { c: [1, 2] } }, { a: 1, b: { c: [1, 3] } }),
  ).toEqual([{ path: 'b.c.1', before: 2, after: 3 }]);
});
