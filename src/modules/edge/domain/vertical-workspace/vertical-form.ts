import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type {
  FormFieldDefinition,
  FormSchemaDefinition,
  FormSchemaRequiredConsent,
} from '../acquisition/acquisition.types.js';
import {
  type ConditionNode,
  parseCondition,
} from '../acquisition/form-condition.js';
import { isFieldVisible } from '../acquisition/form-validation.js';
import {
  type Json,
  localized,
  type Localized,
  oneOf,
} from './vertical-workspace.js';

/** What a form of the vertical space may ask. Files are excluded until they can be scanned. */
export const FORM_FIELD_TYPES = [
  'short_text',
  'long_text',
  'email',
  'phone',
  'country',
  'integer',
  'boolean',
  'select',
  'multiselect',
  'date',
] as const;
/** Answers the platform needs to open a request; the builder cannot remove them. */
export const IDENTITY_FIELDS = ['email', 'contactName', 'companyName'] as const;
const CHOICE_TYPES = new Set<string>(['select', 'multiselect']);
const FIELD_KEY = /^[a-z][a-zA-Z0-9]{1,39}$/;
/** Never ask here for what must not transit through a web form. */
const FORBIDDEN =
  /(password|motdepasse|cvv|cvc|cardnumber|numero(de)?(la)?carte|iban|pincode|secret)/i;
const letters = (v: string) =>
  v
    .normalize('NFD')
    .replace(/[^a-z]/gi, '')
    .toLowerCase();

export type VerticalFormOption = {
  value: string;
  label: string;
  labels: Localized;
};
export type VerticalFormField = Omit<
  FormFieldDefinition,
  'options' | 'condition'
> & {
  type: (typeof FORM_FIELD_TYPES)[number];
  label: string;
  labels: Localized;
  help: Localized;
  required: boolean;
  step: string;
  maxLength?: number;
  options?: VerticalFormOption[];
  condition?: ConditionNode;
};
export type VerticalFormStep = { key: string; labels: Localized };
export type VerticalFormContent = {
  requiredConsents: FormSchemaRequiredConsent[];
  fields: VerticalFormField[];
  steps: VerticalFormStep[];
  intro: Localized;
  consent: Localized;
};

const fail = (message: string): never => {
  throw new DomainError(ErrorCode.VALIDATION_ERROR, message);
};
const isObject = (v: unknown): v is Json =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const list = (v: unknown, what: string, max: number): unknown[] => {
  if (!Array.isArray(v)) return fail(`${what} : liste attendue`);
  if (v.length > max) fail(`${what} : ${max} au maximum`);
  return v;
};
const first = (l: Localized) => l.fr || Object.values(l).find(Boolean) || '';
const bound = (v: unknown, what: string, min: number, max: number) => {
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) {
    return fail(`${what} : nombre entier entre ${min} et ${max}`);
  }
  return v;
};

function condition(
  raw: unknown,
  before: Map<string, VerticalFormField>,
  what: string,
) {
  if (raw === undefined || raw === null) return undefined;
  const node = parseCondition(raw);
  if (!node) return fail(`${what} : condition invalide`);
  const check = (n: ConditionNode, depth: number): void => {
    if (n.op === 'AND' || n.op === 'OR') {
      if (depth > 2 || !n.args.length || n.args.length > 6)
        fail(`${what} : condition trop complexe`);
      n.args.forEach((a) => check(a, depth + 1));
      return;
    }
    const source = before.get(n.field);
    if (!source)
      return fail(
        `${what} : la condition doit porter sur une question précédente`,
      );
    const values =
      n.op === 'IN' ? n.values : n.op === 'EXISTS' ? [] : [n.value];
    for (const v of values) {
      const known =
        source.type === 'boolean'
          ? typeof v === 'boolean'
          : source.options
            ? source.options.some((o) => o.value === v)
            : typeof v === 'string' || typeof v === 'number';
      if (!known)
        fail(`${what} : « ${String(v)} » n’est pas une réponse possible`);
    }
    if (source.type === 'multiselect' && n.op !== 'EXISTS') {
      fail(
        `${what} : un choix multiple ne peut être testé que sur sa présence`,
      );
    }
  };
  check(node, 0);
  return node;
}

/** Strict copy of what the builder sends: unknown keys are dropped, nothing executable remains. */
export function normalizeVerticalForm(input: unknown): VerticalFormContent {
  if (!isObject(input)) return fail('Formulaire invalide');
  const steps = list(input.steps, 'Étapes', 8).map(
    (raw, i): VerticalFormStep => {
      if (
        !isObject(raw) ||
        typeof raw.key !== 'string' ||
        !/^[a-z][a-z0-9-]{0,39}$/.test(raw.key)
      ) {
        return fail(`Étape ${i + 1} : identifiant invalide`);
      }
      return {
        key: raw.key,
        labels: localized(raw.labels, `Étape ${i + 1}`, 80),
      };
    },
  );
  if (!steps.length) fail('Le formulaire a besoin d’au moins une étape');
  if (new Set(steps.map((s) => s.key)).size !== steps.length)
    fail('Deux étapes ont le même nom');

  const seen = new Map<string, VerticalFormField>();
  for (const [i, raw] of list(input.fields, 'Questions', 60).entries()) {
    if (!isObject(raw)) return fail(`Question ${i + 1} invalide`);
    const key = typeof raw.key === 'string' ? raw.key : '';
    const labels = localized(raw.labels, `Question ${i + 1}`, 160);
    const what = `Question « ${first(labels) || key || i + 1} »`;
    if (!FIELD_KEY.test(key)) fail(`${what} : identifiant invalide`);
    if (seen.has(key)) fail(`${what} : identifiant déjà utilisé`);
    if (
      FORBIDDEN.test(letters(key)) ||
      FORBIDDEN.test(letters(first(labels)))
    ) {
      fail(
        `${what} : ne demandez ni mot de passe ni donnée bancaire dans un formulaire`,
      );
    }
    const type = oneOf(raw.type, FORM_FIELD_TYPES, `${what}, type`);
    const step = typeof raw.step === 'string' ? raw.step : '';
    if (!steps.some((s) => s.key === step)) fail(`${what} : étape inconnue`);
    const options = CHOICE_TYPES.has(type)
      ? list(raw.options, `${what}, réponses`, 60).map(
          (o, n): VerticalFormOption => {
            if (
              !isObject(o) ||
              typeof o.value !== 'string' ||
              !/^[\w-]{1,60}$/.test(o.value)
            ) {
              return fail(`${what} : réponse ${n + 1} invalide`);
            }
            const optionLabels = localized(
              o.labels,
              `${what}, réponse ${n + 1}`,
              120,
            );
            return {
              value: o.value,
              label: first(optionLabels) || o.value,
              labels: optionLabels,
            };
          },
        )
      : undefined;
    if (
      options &&
      new Set(options.map((o) => o.value)).size !== options.length
    ) {
      fail(`${what} : deux réponses identiques`);
    }
    const numeric = type === 'integer';
    const textual = type === 'short_text' || type === 'long_text';
    const min = numeric
      ? bound(raw.min, `${what}, minimum`, 0, 1_000_000_000)
      : undefined;
    const max = numeric
      ? bound(raw.max, `${what}, maximum`, 0, 1_000_000_000)
      : undefined;
    if (min !== undefined && max !== undefined && min > max)
      fail(`${what} : minimum supérieur au maximum`);
    const when = condition(raw.condition, seen, what);
    seen.set(key, {
      key,
      type,
      label: first(labels),
      labels,
      help: localized(raw.help, `${what}, aide`, 240),
      required: raw.required === true,
      step,
      ...(options ? { options } : {}),
      ...(min !== undefined ? { min } : {}),
      ...(max !== undefined ? { max } : {}),
      ...(textual
        ? {
            maxLength:
              bound(raw.maxLength, `${what}, longueur`, 1, 4000) ??
              (type === 'long_text' ? 2000 : 200),
          }
        : {}),
      ...(when ? { condition: when } : {}),
    });
  }
  return {
    fields: [...seen.values()],
    steps,
    intro: localized(input.intro, 'Introduction', 400),
    consent: localized(input.consent, 'Consentement', 600),
    requiredConsents: [
      {
        purpose: 'acquisition_processing',
        channel: 'WEB',
        textVersion: 'vertical-request.v1',
        mandatory: true,
      },
    ],
  };
}

/** Reasons why the form cannot go online yet. A draft may be incomplete. */
export function verticalFormIssues(
  form: VerticalFormContent,
  defaultLocale: string,
): string[] {
  const issues: string[] = [];
  const text = (l: Localized) =>
    (l as Record<string, string | undefined>)[defaultLocale]?.trim();
  for (const key of IDENTITY_FIELDS) {
    const field = form.fields.find((f) => f.key === key);
    if (!field)
      issues.push(
        `La question « ${key} » est nécessaire pour ouvrir une demande`,
      );
    else if (!field.required || field.condition)
      issues.push(`« ${field.label || key} » doit rester obligatoire`);
    else if (key === 'email' && field.type !== 'email')
      issues.push('La question « email » doit être de type e-mail');
  }
  for (const f of form.fields) {
    if (!text(f.labels))
      issues.push(
        `Question « ${f.key} » : libellé manquant dans la langue de référence`,
      );
    if (f.options && f.options.length < 2)
      issues.push(`« ${f.label || f.key} » : au moins deux réponses`);
    if (f.options?.some((o) => !text(o.labels)))
      issues.push(`« ${f.label || f.key} » : réponse sans libellé`);
  }
  for (const s of form.steps) {
    if (!text(s.labels)) issues.push(`Étape « ${s.key} » : titre manquant`);
    if (!form.fields.some((f) => f.step === s.key))
      issues.push(`Étape « ${first(s.labels) || s.key} » : aucune question`);
  }
  if (!text(form.consent)) issues.push('Le texte de consentement est manquant');
  return issues;
}

/** Keeps only the answers to the questions the customer really saw. */
export function visibleAnswers(
  form: FormSchemaDefinition,
  raw: unknown,
): Record<string, unknown> {
  const given = isObject(raw) ? raw : {};
  const kept: Record<string, unknown> = {};
  for (const field of form.fields ?? []) {
    const value = given[field.key];
    if (value === undefined || value === null || value === '') continue;
    // Conditions only look backwards: the answers kept so far are enough.
    if (isFieldVisible(field, kept)) kept[field.key] = value;
  }
  return kept;
}

/** Starting point of a new form: the minimum a request needs. */
export const starterForm = (): VerticalFormContent =>
  normalizeVerticalForm({
    steps: [
      {
        key: 'organisation',
        labels: {
          fr: 'Votre organisation',
          en: 'Your organisation',
          sw: 'Shirika lako',
        },
      },
      {
        key: 'contact',
        labels: {
          fr: 'Vos coordonnées',
          en: 'Your details',
          sw: 'Mawasiliano yako',
        },
      },
    ],
    fields: [
      {
        key: 'companyName',
        type: 'short_text',
        step: 'organisation',
        required: true,
        labels: {
          fr: 'Nom de l’organisation',
          en: 'Organisation name',
          sw: 'Jina la shirika',
        },
      },
      {
        key: 'country',
        type: 'country',
        step: 'organisation',
        required: true,
        labels: { fr: 'Pays', en: 'Country', sw: 'Nchi' },
      },
      {
        key: 'contactName',
        type: 'short_text',
        step: 'contact',
        required: true,
        labels: {
          fr: 'Nom du contact',
          en: 'Contact name',
          sw: 'Jina la mwasiliani',
        },
      },
      {
        key: 'email',
        type: 'email',
        step: 'contact',
        required: true,
        labels: {
          fr: 'E-mail professionnel',
          en: 'Work email',
          sw: 'Barua pepe ya kazi',
        },
      },
      {
        key: 'phone',
        type: 'phone',
        step: 'contact',
        required: false,
        labels: { fr: 'Téléphone', en: 'Phone', sw: 'Simu' },
      },
    ],
    intro: {},
    consent: {
      fr: 'J’accepte que ces informations soient utilisées pour traiter ma demande.',
      en: 'I agree that this information is used to process my request.',
      sw: 'Ninakubali taarifa hizi zitumike kushughulikia ombi langu.',
    },
  });
