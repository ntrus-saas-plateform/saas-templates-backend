import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

/**
 * Kinds of establishment of a business profile (a pharmacy: community, hospital, wholesaler…).
 * Written in the console under `metadata.establishmentTypes`, asked by the public forms.
 */
export interface EstablishmentType {
  readonly code: string;
  readonly labels: { readonly fr: string; readonly en: string; readonly sw: string };
}

const MAX_TYPES = 40;
const MAX_LABEL = 80;

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const codeFrom = (label: string): string =>
  label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);

const rows = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.filter((row): row is Record<string, unknown> => !!row && typeof row === 'object')
    : [];

/** What is saved: French is required, a code once given never changes, no duplicates. */
export function normalizeEstablishmentTypes(value: unknown): EstablishmentType[] {
  const refuse = (message: string) => new DomainError(ErrorCode.VALIDATION_ERROR, message);
  if (!Array.isArray(value)) throw refuse('establishmentTypes must be a list');
  if (value.length > MAX_TYPES) throw refuse(`At most ${MAX_TYPES} establishment types`);
  const seen = new Set<string>();
  return value.map((row) => {
    const item = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
    const given = (item.labels && typeof item.labels === 'object' ? item.labels : {}) as Record<
      string,
      unknown
    >;
    const labels = { fr: text(given.fr), en: text(given.en), sw: text(given.sw) };
    if (!labels.fr) throw refuse('Every establishment type needs a French label');
    if (Object.values(labels).some((label) => label.length > MAX_LABEL)) {
      throw refuse(`An establishment type label has at most ${MAX_LABEL} characters`);
    }
    const code = codeFrom(text(item.code) || labels.fr);
    if (!code || seen.has(code)) throw refuse(`Duplicate establishment type: ${labels.fr}`);
    seen.add(code);
    return { code, labels };
  });
}

/** What the public reads, in one language; a missing translation falls back to French. */
export function publicEstablishmentTypes(
  metadata: Record<string, unknown> | undefined,
  locale: string,
): { code: string; label: string }[] {
  const key = locale.trim().toLowerCase().slice(0, 2);
  return rows(metadata?.establishmentTypes).flatMap((row) => {
    const labels = (row.labels ?? {}) as Record<string, unknown>;
    const label = text(labels[key]) || text(labels.fr) || text(labels.en);
    return text(row.code) && label ? [{ code: text(row.code), label }] : [];
  });
}
