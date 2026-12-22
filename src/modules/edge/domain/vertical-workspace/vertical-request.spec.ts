import { describe, expect, it } from 'vitest';
import { validateFormAnswers } from '../acquisition/form-validation.js';
import {
  estimate,
  type RequestFacts,
  requestView,
} from './customer-request.js';
import {
  normalizeVerticalForm,
  type VerticalFormContent,
  verticalFormIssues,
  starterForm,
  visibleAnswers,
} from './vertical-form.js';
import { type CatalogFacts, normalizeSettings } from './vertical-workspace.js';
import { marketPosture, publicPosture } from './publication-rules.js';

const t = (fr: string) => ({ fr });
const option = (value: string) => ({ value, labels: t(value) });
function form(...extra: Record<string, unknown>[]): VerticalFormContent {
  const base = starterForm();
  return normalizeVerticalForm({ ...base, fields: [...base.fields, ...extra] });
}
const kind = {
  key: 'structure',
  type: 'select',
  step: 'organisation',
  required: true,
  labels: t('Structure'),
  options: [option('officine'), option('grossiste')],
};
const sites = {
  key: 'sites',
  type: 'integer',
  step: 'organisation',
  required: true,
  min: 1,
  max: 500,
  labels: t('Nombre de dépôts'),
  condition: { op: 'EQ', field: 'structure', value: 'grossiste' },
};
const contact = {
  companyName: 'Demo',
  country: 'CD',
  contactName: 'A',
  email: 'a@example.com',
};

describe('vertical form', () => {
  it('starts with a form that can be published', () => {
    expect(verticalFormIssues(starterForm(), 'fr')).toEqual([]);
  });

  it('asks a conditional question only when it applies, and validates choices by value', () => {
    const f = form(kind, sites);
    const check = (answers: Record<string, unknown>) =>
      validateFormAnswers(
        f,
        visibleAnswers(f, { ...contact, ...answers }),
      ).issues.map((i) => `${i.code}:${i.fieldKey}`);
    expect(check({ structure: 'officine' })).toEqual([]);
    expect(check({ structure: 'grossiste' })).toEqual(['FIELD_REQUIRED:sites']);
    expect(check({ structure: 'grossiste', sites: 900 })).toEqual([
      'FIELD_MAX:sites',
    ]);
    expect(check({ structure: 'autre' })).toEqual(['FIELD_OPTION:structure']);
  });

  it('drops answers to hidden or unknown questions', () => {
    const f = form(kind, sites);
    const kept = visibleAnswers(f, {
      ...contact,
      structure: 'officine',
      sites: 4,
      role: 'admin',
    });
    expect(kept).toEqual({ ...contact, structure: 'officine' });
  });

  it.each([
    ['a condition on a later question', [sites, kind]],
    [
      'a condition on an unknown answer',
      [
        kind,
        { ...sites, condition: { op: 'EQ', field: 'structure', value: 'x' } },
      ],
    ],
    ['a question asked twice', [kind, kind]],
    ['an unknown type', [{ ...kind, type: 'html' }]],
    ['a file', [{ ...kind, type: 'file_upload' }]],
    ['a password', [{ ...kind, key: 'password', type: 'short_text' }]],
    [
      'a card number',
      [{ ...kind, labels: t('Numéro carte'), type: 'short_text' }],
    ],
    ['markup in a label', [{ ...kind, labels: t('<b>x</b>') }]],
  ])('refuses %s', (_, extra) => {
    expect(() => form(...extra)).toThrow();
  });

  it('says why a form cannot go online', () => {
    const base = starterForm();
    const broken = normalizeVerticalForm({
      ...base,
      consent: {},
      fields: base.fields.filter((f) => f.key !== 'email'),
    });
    const issues = verticalFormIssues(broken, 'fr').join(' ');
    expect(issues).toContain('email');
    expect(issues).toContain('consentement');
  });
});

const price = (
  amount: string,
  currency = 'USD',
  billingFrequency = 'MONTHLY',
) => ({
  amount,
  currency,
  billingFrequency,
});
const facts = (over: Partial<CatalogFacts> = {}): CatalogFacts => ({
  verticals: [],
  applications: [],
  forms: [],
  plans: [
    {
      code: 'PRO',
      name: 'Pro',
      summary: null,
      tier: null,
      priceMode: 'AUTHORITATIVE',
      features: [],
      prices: [price('10.10')],
    },
  ],
  addons: [
    {
      code: 'SITE',
      name: 'Site',
      description: null,
      plans: [{ code: 'PRO', compatibility: 'OPTIONAL' }],
      prices: [price('0.20')],
    },
    {
      code: 'OTHER',
      name: 'Other',
      description: null,
      plans: [],
      prices: [price('1')],
    },
  ],
  ...over,
});

describe('estimate', () => {
  it('adds official prices exactly', () => {
    expect(
      estimate(facts(), { planCode: 'PRO', addonCodes: ['SITE', 'SITE'] }),
    ).toMatchObject({
      status: 'PRICED',
      currency: 'USD',
      total: '10.30',
    });
  });

  it('includes a mandatory option even when it was not asked for', () => {
    const f = facts();
    f.addons[0]!.plans[0]!.compatibility = 'REQUIRED';
    const r = estimate(f, { planCode: 'PRO', addonCodes: [] });
    expect(r.lines.map((l) => l.code)).toEqual(['PRO', 'SITE']);
  });

  it('answers with a quotation rather than a partial sum', () => {
    const f = facts();
    f.addons[0]!.prices = [price('1', 'EUR')];
    expect(
      estimate(f, { planCode: 'PRO', addonCodes: ['SITE'] }),
    ).not.toHaveProperty('total');
    const indicative = facts();
    indicative.plans[0]!.priceMode = 'INDICATIVE';
    expect(
      estimate(indicative, { planCode: 'PRO', addonCodes: [] }).status,
    ).toBe('QUOTE');
  });

  it('refuses an unknown plan and an incompatible option', () => {
    expect(() =>
      estimate(facts(), { planCode: 'X', addonCodes: [] }),
    ).toThrow();
    expect(() =>
      estimate(facts(), { planCode: 'PRO', addonCodes: ['OTHER'] }),
    ).toThrow();
  });
});

describe('customer view of a request', () => {
  const base: RequestFacts = {
    applicationStatus: 'SUBMITTED',
    submittedAt: new Date(),
    decidedAt: null,
    decisionReason: null,
    subscription: null,
    provisioning: null,
    access: null,
  };
  const run = (status: string) => ({
    status,
    completedAt: null,
    done: 2,
    total: 9,
  });
  const access = { hostname: 'a.example.com', applications: [] };
  const state = (over: Partial<RequestFacts>) =>
    requestView({ ...base, ...over }).state;

  it('follows the real facts', () => {
    expect(state({})).toBe('RECEIVED');
    expect(state({ applicationStatus: 'DOCUMENTS_PENDING' })).toBe(
      'INFORMATION',
    );
    expect(state({ applicationStatus: 'REJECTED' })).toBe('CLOSED');
    expect(state({ applicationStatus: 'APPROVED' })).toBe('ACCEPTED');
    expect(
      state({ applicationStatus: 'APPROVED', provisioning: run('RUNNING') }),
    ).toBe('PREPARING');
    expect(
      state({ applicationStatus: 'APPROVED', provisioning: run('FAILED') }),
    ).toBe('DELAYED');
  });

  it('never announces an access without an address that answers', () => {
    expect(state({ provisioning: run('SUCCEEDED') })).toBe('PREPARING');
    expect(state({ access })).not.toBe('READY');
    expect(state({ provisioning: run('SUCCEEDED'), access })).toBe('READY');
  });
});

describe('sales by market', () => {
  const facts = {
    verticals: [
      {
        code: 'P',
        name: 'P',
        lifecycle: 'PUBLISHED',
        availability: 'AVAILABLE',
      },
    ],
    plans: [],
    addons: [],
    applications: [],
    forms: [{ slug: 'demande', name: 'Demande' }],
  } as unknown as CatalogFacts;
  const settings = normalizeSettings({
    markets: ['CD', 'RW'],
    salesModes: ['QUOTE'],
    marketSales: { CD: ['VALIDATION'], FR: ['DIRECT'] },
  });

  it('inherits from the vertical unless the country has its own rule', () => {
    expect(marketPosture(settings, facts, 'CD')).toMatchObject({
      mode: 'APPLY',
      provenance: 'MARKET',
      formSlug: 'demande',
    });
    expect(marketPosture(settings, facts, 'RW')).toMatchObject({
      mode: 'QUOTE',
      provenance: 'VERTICAL',
    });
    expect(marketPosture(settings, facts, 'FR').mode).toBe('CONTACT');
  });

  it('drops the rule of an undeclared country and announces the most open market', () => {
    expect(Object.keys(settings.marketSales)).toEqual(['CD']);
    expect(publicPosture(settings, facts).posture.mode).toBe('APPLY');
  });

  it('reads settings saved before markets had rules', () => {
    expect(normalizeSettings({ salesModes: ['QUOTE'] }).marketSales).toEqual(
      {},
    );
  });
});
