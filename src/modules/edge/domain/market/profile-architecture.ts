/**
 * Business profile architecture assessment (PreferApi / corporate site).
 * Target architecture to validate — never invent commercial claims.
 */

import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export const PROFILE_ORIENTATIONS = [
  'pos_first',
  'operations_first',
  'hybrid',
  'business_suite',
  'specialized_workflow',
] as const;
export type ProfileOrientation = (typeof PROFILE_ORIENTATIONS)[number];

export const ARCHITECTURE_STATUSES = [
  'target_to_validate',
  'partially_validated',
  'validated',
] as const;
export type ArchitectureStatus = (typeof ARCHITECTURE_STATUSES)[number];

export const APPLICATION_FITMENTS = [
  'required',
  'recommended',
  'optional',
  'not_required',
  'deferred',
] as const;
export type ApplicationFitment = (typeof APPLICATION_FITMENTS)[number];

export const APPLICATION_FAMILIES = [
  'pos',
  'operations',
  'specialized',
  'shared',
] as const;
export type ApplicationFamily = (typeof APPLICATION_FAMILIES)[number];

export const COVERAGE_ASSESSMENTS = [
  'fully_covered',
  'covered_with_configuration',
  'covered_with_specialized_workflows',
  'partially_covered',
  'requires_specialized_application',
  'not_applicable',
  'not_assessed',
] as const;
export type CoverageAssessment = (typeof COVERAGE_ASSESSMENTS)[number];

export const MOBILE_PLATFORMS = [
  'android',
  'ios',
  'pwa',
  'web',
  'desktop',
  'kiosk',
] as const;
export type MobilePlatform = (typeof MOBILE_PLATFORMS)[number];

export type MobileApplicationAssessment =
  | ApplicationFitment
  | 'not_assessed';

export type LocalizedStringList = {
  en: string[];
  fr?: string[];
  sw?: string[];
};

export type LocalizedString = {
  en: string;
  fr?: string;
  sw?: string;
};

export type ProfileApplicationTarget = {
  applicationSlug: string;
  family?: ApplicationFamily;
  fitment: ApplicationFitment;
  coverage?: CoverageAssessment;
  mobileSupport?: {
    assessment: MobileApplicationAssessment;
    platforms: MobilePlatform[];
    capabilities: string[];
  };
  note?: LocalizedString;
};

export type ArchitectureProvenance = {
  evidence: string;
  source?: string;
  note?: string;
};

export type ProfileArchitecture = {
  orientation: ProfileOrientation;
  status: ArchitectureStatus;
  essentialDomains: LocalizedStringList;
  applications: ProfileApplicationTarget[];
  boundaryNotes?: LocalizedString;
  provenance?: ArchitectureProvenance;
};

const ORIENTATION_SET = new Set<string>(PROFILE_ORIENTATIONS);
const STATUS_SET = new Set<string>(ARCHITECTURE_STATUSES);
const FITMENT_SET = new Set<string>(APPLICATION_FITMENTS);
const FAMILY_SET = new Set<string>(APPLICATION_FAMILIES);
const COVERAGE_SET = new Set<string>(COVERAGE_ASSESSMENTS);
const PLATFORM_SET = new Set<string>(MOBILE_PLATFORMS);
const MOBILE_ASSESSMENT_SET = new Set<string>([
  ...APPLICATION_FITMENTS,
  'not_assessed',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function parseStringList(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string' || !item.trim()) return null;
    out.push(item.trim());
  }
  return out;
}

function parseLocalizedStringList(value: unknown): LocalizedStringList | null {
  if (!isRecord(value)) return null;
  const en = parseStringList(value.en);
  if (!en || en.length === 0) return null;
  const result: LocalizedStringList = { en };
  if (value.fr !== undefined) {
    const fr = parseStringList(value.fr);
    if (!fr) return null;
    result.fr = fr;
  }
  if (value.sw !== undefined) {
    const sw = parseStringList(value.sw);
    if (!sw) return null;
    result.sw = sw;
  }
  return result;
}

function parseLocalizedString(value: unknown): LocalizedString | null {
  if (!isRecord(value)) return null;
  const en = asNonEmptyString(value.en);
  if (!en) return null;
  const result: LocalizedString = { en };
  if (value.fr !== undefined) {
    const fr = asNonEmptyString(value.fr);
    if (!fr) return null;
    result.fr = fr;
  }
  if (value.sw !== undefined) {
    const sw = asNonEmptyString(value.sw);
    if (!sw) return null;
    result.sw = sw;
  }
  return result;
}

function parseApplication(value: unknown): ProfileApplicationTarget | null {
  if (!isRecord(value)) return null;
  const applicationSlug = asNonEmptyString(value.applicationSlug);
  const fitmentRaw = asNonEmptyString(value.fitment);
  if (!applicationSlug || !fitmentRaw || !FITMENT_SET.has(fitmentRaw)) return null;
  const target: ProfileApplicationTarget = {
    applicationSlug,
    fitment: fitmentRaw as ApplicationFitment,
  };
  if (value.family !== undefined) {
    const family = asNonEmptyString(value.family);
    if (!family || !FAMILY_SET.has(family)) return null;
    target.family = family as ApplicationFamily;
  }
  if (value.coverage !== undefined) {
    const coverage = asNonEmptyString(value.coverage);
    if (!coverage || !COVERAGE_SET.has(coverage)) return null;
    target.coverage = coverage as CoverageAssessment;
  }
  if (value.mobileSupport !== undefined) {
    if (!isRecord(value.mobileSupport)) return null;
    const assessment = asNonEmptyString(value.mobileSupport.assessment);
    const platforms = parseStringList(value.mobileSupport.platforms);
    const capabilities = parseStringList(value.mobileSupport.capabilities);
    if (
      !assessment ||
      !MOBILE_ASSESSMENT_SET.has(assessment) ||
      !platforms ||
      !platforms.every((platform) => PLATFORM_SET.has(platform)) ||
      new Set(platforms).size !== platforms.length ||
      !capabilities ||
      capabilities.some((capability) => !capability.trim())
    ) {
      return null;
    }
    target.mobileSupport = {
      assessment: assessment as MobileApplicationAssessment,
      platforms: platforms as MobilePlatform[],
      capabilities: capabilities.map((capability) => capability.trim()),
    };
  }
  if (value.note !== undefined) {
    const note = parseLocalizedString(value.note);
    if (!note) return null;
    target.note = note;
  }
  return target;
}

function parseProvenance(value: unknown): ArchitectureProvenance | null {
  if (!isRecord(value)) return null;
  const evidence = asNonEmptyString(value.evidence);
  if (!evidence) return null;
  const provenance: ArchitectureProvenance = { evidence };
  if (value.source !== undefined) {
    const source = asNonEmptyString(value.source);
    if (!source) return null;
    provenance.source = source;
  }
  if (value.note !== undefined) {
    if (typeof value.note !== 'string') return null;
    provenance.note = value.note;
  }
  return provenance;
}

/** Soft parse — returns null when payload is missing or invalid. */
export function parseProfileArchitecture(raw: unknown): ProfileArchitecture | null {
  if (!isRecord(raw)) return null;
  const orientation = asNonEmptyString(raw.orientation);
  const status = asNonEmptyString(raw.status);
  if (!orientation || !ORIENTATION_SET.has(orientation)) return null;
  if (!status || !STATUS_SET.has(status)) return null;
  const essentialDomains = parseLocalizedStringList(raw.essentialDomains);
  if (!essentialDomains) return null;
  if (!Array.isArray(raw.applications)) return null;
  const applications: ProfileApplicationTarget[] = [];
  for (const item of raw.applications) {
    const app = parseApplication(item);
    if (!app) return null;
    applications.push(app);
  }
  const result: ProfileArchitecture = {
    orientation: orientation as ProfileOrientation,
    status: status as ArchitectureStatus,
    essentialDomains,
    applications,
  };
  if (raw.boundaryNotes !== undefined) {
    const boundaryNotes = parseLocalizedString(raw.boundaryNotes);
    if (!boundaryNotes) return null;
    result.boundaryNotes = boundaryNotes;
  }
  if (raw.provenance !== undefined) {
    const provenance = parseProvenance(raw.provenance);
    if (!provenance) return null;
    result.provenance = provenance;
  }
  return result;
}

/** Strict validate — throws DomainError when invalid. */
export function assertValidArchitecture(raw: unknown): ProfileArchitecture {
  const parsed = parseProfileArchitecture(raw);
  if (!parsed) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Invalid profile architecture payload',
      [isRecord(raw) ? raw : { raw }],
    );
  }
  return parsed;
}

function mergeLocalizedStringList(
  current: LocalizedStringList | undefined,
  patch: unknown,
): LocalizedStringList {
  if (!isRecord(patch)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'architecture.essentialDomains must be an object',
    );
  }
  const base: LocalizedStringList = current
    ? { ...current, en: [...current.en] }
    : { en: [] };
  if (patch.en !== undefined) {
    const en = parseStringList(patch.en);
    if (!en || en.length === 0) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'architecture.essentialDomains.en must be a non-empty string array',
      );
    }
    base.en = en;
  }
  if (patch.fr !== undefined) {
    if (patch.fr === null) {
      delete base.fr;
    } else {
      const fr = parseStringList(patch.fr);
      if (!fr) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'architecture.essentialDomains.fr must be a string array',
        );
      }
      base.fr = fr;
    }
  }
  if (patch.sw !== undefined) {
    if (patch.sw === null) {
      delete base.sw;
    } else {
      const sw = parseStringList(patch.sw);
      if (!sw) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'architecture.essentialDomains.sw must be a string array',
        );
      }
      base.sw = sw;
    }
  }
  if (base.en.length === 0) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'architecture.essentialDomains.en is required',
    );
  }
  return base;
}

function mergeLocalizedString(
  current: LocalizedString | undefined,
  patch: unknown,
): LocalizedString {
  if (!isRecord(patch)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'architecture localized string must be an object',
    );
  }
  const base: LocalizedString = current ? { ...current } : { en: '' };
  if (patch.en !== undefined) {
    const en = asNonEmptyString(patch.en);
    if (!en) {
      throw new DomainError(ErrorCode.VALIDATION_ERROR, 'localized.en must be a non-empty string');
    }
    base.en = en;
  }
  if (patch.fr !== undefined) {
    if (patch.fr === null) delete base.fr;
    else {
      const fr = asNonEmptyString(patch.fr);
      if (!fr) {
        throw new DomainError(ErrorCode.VALIDATION_ERROR, 'localized.fr must be a non-empty string');
      }
      base.fr = fr;
    }
  }
  if (patch.sw !== undefined) {
    if (patch.sw === null) delete base.sw;
    else {
      const sw = asNonEmptyString(patch.sw);
      if (!sw) {
        throw new DomainError(ErrorCode.VALIDATION_ERROR, 'localized.sw must be a non-empty string');
      }
      base.sw = sw;
    }
  }
  if (!base.en) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'localized.en is required');
  }
  return base;
}

function mergeApplications(patch: unknown): ProfileApplicationTarget[] {
  if (!Array.isArray(patch)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'architecture.applications must be an array',
    );
  }
  const applications: ProfileApplicationTarget[] = [];
  for (const item of patch) {
    const app = parseApplication(item);
    if (!app) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'architecture.applications contains an invalid entry',
        [isRecord(item) ? item : { item }],
      );
    }
    applications.push(app);
  }
  return applications;
}

function mergeProvenance(
  current: ArchitectureProvenance | undefined,
  patch: unknown,
): ArchitectureProvenance {
  if (!isRecord(patch)) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'architecture.provenance must be an object');
  }
  const base: ArchitectureProvenance = current ? { ...current } : { evidence: 'PROPOSED' };
  if (patch.evidence !== undefined) {
    const evidence = asNonEmptyString(patch.evidence);
    if (!evidence) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'architecture.provenance.evidence is required',
      );
    }
    base.evidence = evidence;
  }
  if (patch.source !== undefined) {
    if (patch.source === null) delete base.source;
    else {
      const source = asNonEmptyString(patch.source);
      if (!source) {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'architecture.provenance.source must be a non-empty string',
        );
      }
      base.source = source;
    }
  }
  if (patch.note !== undefined) {
    if (patch.note === null) delete base.note;
    else {
      if (typeof patch.note !== 'string') {
        throw new DomainError(
          ErrorCode.VALIDATION_ERROR,
          'architecture.provenance.note must be a string',
        );
      }
      base.note = patch.note;
    }
  }
  return base;
}

/**
 * Deep-merge architecture patch into current assessment.
 * Partial patches are allowed; result is always assertValidArchitecture-valid.
 */
export function deepMergeArchitecture(
  current: ProfileArchitecture | null | undefined,
  patch: unknown,
): ProfileArchitecture {
  if (!isRecord(patch)) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'architecture patch must be an object');
  }

  const orientationRaw =
    patch.orientation !== undefined
      ? asNonEmptyString(patch.orientation)
      : (current?.orientation ?? null);
  if (!orientationRaw || !ORIENTATION_SET.has(orientationRaw)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `architecture.orientation must be one of: ${PROFILE_ORIENTATIONS.join(', ')}`,
    );
  }

  const statusRaw =
    patch.status !== undefined
      ? asNonEmptyString(patch.status)
      : (current?.status ?? null);
  if (!statusRaw || !STATUS_SET.has(statusRaw)) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      `architecture.status must be one of: ${ARCHITECTURE_STATUSES.join(', ')}`,
    );
  }

  const essentialDomains =
    patch.essentialDomains !== undefined
      ? mergeLocalizedStringList(current?.essentialDomains, patch.essentialDomains)
      : current?.essentialDomains;
  if (!essentialDomains) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'architecture.essentialDomains is required',
    );
  }

  const applications =
    patch.applications !== undefined
      ? mergeApplications(patch.applications)
      : current?.applications;
  if (!applications) {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, 'architecture.applications is required');
  }

  const merged: ProfileArchitecture = {
    orientation: orientationRaw as ProfileOrientation,
    status: statusRaw as ArchitectureStatus,
    essentialDomains,
    applications,
  };

  if (patch.boundaryNotes !== undefined) {
    if (patch.boundaryNotes !== null) {
      merged.boundaryNotes = mergeLocalizedString(current?.boundaryNotes, patch.boundaryNotes);
    }
  } else if (current?.boundaryNotes) {
    merged.boundaryNotes = current.boundaryNotes;
  }

  if (patch.provenance !== undefined) {
    if (patch.provenance !== null) {
      merged.provenance = mergeProvenance(current?.provenance, patch.provenance);
    }
  } else if (current?.provenance) {
    merged.provenance = current.provenance;
  }

  return assertValidArchitecture(merged);
}

/** Read orientation from profile metadata.architecture when present. */
export function extractOrientation(metadata: unknown): string | null {
  if (!isRecord(metadata)) return null;
  const architecture = parseProfileArchitecture(metadata.architecture);
  return architecture?.orientation ?? null;
}

export function extractArchitecture(metadata: unknown): ProfileArchitecture | null {
  if (!isRecord(metadata)) return null;
  return parseProfileArchitecture(metadata.architecture);
}
