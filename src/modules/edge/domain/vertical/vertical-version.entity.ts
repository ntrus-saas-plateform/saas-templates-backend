import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export enum VerticalVersionStatus {
  DRAFT = 'DRAFT',
  CONFIGURING = 'CONFIGURING',
  VALIDATION = 'VALIDATION',
  VALIDATED = 'VALIDATED',
  PUBLISHED = 'PUBLISHED',
  DEPRECATED = 'DEPRECATED',
  RETIRED = 'RETIRED',
  ARCHIVED = 'ARCHIVED',
}

export enum VerticalReleaseType {
  MAJOR = 'MAJOR',
  MINOR = 'MINOR',
  PATCH = 'PATCH',
  HOTFIX = 'HOTFIX',
  SECURITY = 'SECURITY',
  LTS = 'LTS',
}

export interface EdgeVerticalVersion {
  readonly id: string;
  readonly verticalId: string;
  readonly version: string;
  readonly releaseName: string | null;
  readonly description: string | null;
  readonly status: VerticalVersionStatus;
  readonly releaseType: VerticalReleaseType;
  readonly apiCompatibility: string | null;
  readonly eventCompatibility: string | null;
  readonly minimumBackendVersion: string | null;
  readonly releaseDate: Date | null;
  readonly effectiveFrom: Date | null;
  readonly deprecatedAt: Date | null;
  readonly retiredAt: Date | null;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly createdBy: string | null;
}

const ALLOWED_TRANSITIONS: Readonly<
  Record<VerticalVersionStatus, readonly VerticalVersionStatus[]>
> = {
  [VerticalVersionStatus.DRAFT]: [
    VerticalVersionStatus.CONFIGURING,
    VerticalVersionStatus.ARCHIVED,
  ],
  [VerticalVersionStatus.CONFIGURING]: [
    VerticalVersionStatus.DRAFT,
    VerticalVersionStatus.VALIDATION,
    VerticalVersionStatus.ARCHIVED,
  ],
  [VerticalVersionStatus.VALIDATION]: [
    VerticalVersionStatus.CONFIGURING,
    VerticalVersionStatus.VALIDATED,
    VerticalVersionStatus.ARCHIVED,
  ],
  [VerticalVersionStatus.VALIDATED]: [
    VerticalVersionStatus.VALIDATION,
    VerticalVersionStatus.PUBLISHED,
    VerticalVersionStatus.ARCHIVED,
  ],
  [VerticalVersionStatus.PUBLISHED]: [
    VerticalVersionStatus.DEPRECATED,
    VerticalVersionStatus.RETIRED,
  ],
  [VerticalVersionStatus.DEPRECATED]: [
    VerticalVersionStatus.RETIRED,
    VerticalVersionStatus.ARCHIVED,
  ],
  [VerticalVersionStatus.RETIRED]: [VerticalVersionStatus.ARCHIVED],
  [VerticalVersionStatus.ARCHIVED]: [],
};

export function canTransitionVerticalVersionStatus(
  from: VerticalVersionStatus,
  to: VerticalVersionStatus,
): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertVerticalVersionTransition(
  from: VerticalVersionStatus,
  to: VerticalVersionStatus,
): void {
  if (!canTransitionVerticalVersionStatus(from, to)) {
    throw new DomainError(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Illegal vertical version status transition: ${from} → ${to}`,
      [{ from, to }],
    );
  }
}

/** Published (and later) versions are immutable — no field edits allowed. */
export function assertPublishedImmutable(status: VerticalVersionStatus): void {
  if (
    status === VerticalVersionStatus.PUBLISHED ||
    status === VerticalVersionStatus.DEPRECATED ||
    status === VerticalVersionStatus.RETIRED ||
    status === VerticalVersionStatus.ARCHIVED
  ) {
    throw new DomainError(
      ErrorCode.CONFLICT,
      `Vertical version with status ${status} is immutable`,
      [{ status }],
    );
  }
}

export function isVersionPublishable(status: VerticalVersionStatus): boolean {
  return status === VerticalVersionStatus.VALIDATED || status === VerticalVersionStatus.PUBLISHED;
}
