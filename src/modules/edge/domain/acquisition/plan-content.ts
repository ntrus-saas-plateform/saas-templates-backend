import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

/** A text shown to visitors, in the languages of the site. */
export type PlanText = { fr: string; en: string; sw: string };

/** What a visitor reads about a plan: who it is for and what it adds to the level before it. */
export type PlanContent = {
  segment: PlanText;
  summary: PlanText;
  capabilities: PlanText[];
};

const MAX_CAPABILITIES = 40;
const MAX_TEXT = 300;

const reject = (message: string): never => {
  throw new DomainError(ErrorCode.VALIDATION_ERROR, message);
};

/** Null when empty. A missing translation falls back to French, the reference language. */
function text(value: unknown, field: string): PlanText | null {
  const raw = (value ?? {}) as Record<string, unknown>;
  const read = (locale: string) =>
    typeof raw[locale] === 'string' ? (raw[locale] as string).trim().replace(/\s+/g, ' ') : '';
  const [fr, en, sw] = [read('fr'), read('en'), read('sw')];
  if (!fr && !en && !sw) return null;
  if (!fr) return reject(`${field}: the French text is required`);
  if ([fr, en, sw].some((t) => t.length > MAX_TEXT)) {
    return reject(`${field}: ${MAX_TEXT} characters at most`);
  }
  return { fr, en: en || fr, sw: sw || fr };
}

export function parsePlanContent(input: {
  segment?: unknown;
  summary?: unknown;
  capabilities?: unknown;
}): PlanContent {
  const segment = text(input.segment, 'segment') ?? reject('segment is required');
  const rows = Array.isArray(input.capabilities) ? input.capabilities : [];
  if (rows.length > MAX_CAPABILITIES) reject(`${MAX_CAPABILITIES} capabilities at most`);
  const capabilities = rows.flatMap((row) => text(row, 'capability') ?? []);
  if (!capabilities.length) reject('At least one capability is required');
  const names = capabilities.map((c) => c.fr.toLowerCase());
  const double = capabilities.find((c, i) => names.indexOf(c.fr.toLowerCase()) !== i);
  if (double) reject(`Capability listed twice: ${double.fr}`);
  return {
    segment,
    summary: text(input.summary, 'summary') ?? { fr: '', en: '', sw: '' },
    capabilities,
  };
}

/** Content read back from storage; null when the plan has none or it is unusable. */
export function readPlanContent(value: unknown): PlanContent | null {
  if (!value || typeof value !== 'object') return null;
  try {
    return parsePlanContent(value as Record<string, unknown>);
  } catch {
    return null;
  }
}
