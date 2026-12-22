import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export enum CatalogLifecycleStatus {
  DRAFT = 'DRAFT',
  CONFIGURING = 'CONFIGURING',
  TECHNICAL_VALIDATION = 'TECHNICAL_VALIDATION',
  READY_FOR_PUBLICATION = 'READY_FOR_PUBLICATION',
  PUBLISHED = 'PUBLISHED',
  DEPRECATED = 'DEPRECATED',
  RETIRED = 'RETIRED',
  ARCHIVED = 'ARCHIVED',
}

export enum CommercialAvailability {
  UNAVAILABLE = 'UNAVAILABLE',
  INTERNAL_ONLY = 'INTERNAL_ONLY',
  BETA = 'BETA',
  CONTROLLED_ROLLOUT = 'CONTROLLED_ROLLOUT',
  AVAILABLE = 'AVAILABLE',
  DEPRECATED = 'DEPRECATED',
}

export interface VerticalCatalog {
  readonly id: string;
  readonly code: string;
  readonly slug: string;
  readonly name: string;
  readonly shortDescription: string | null;
  readonly description: string | null;
  readonly verticalId: string;
  readonly verticalType: string | null;
  readonly lifecycleStatus: CatalogLifecycleStatus;
  readonly technicalStatus: string | null;
  readonly commercialAvailability: CommercialAvailability;
  readonly defaultVersionId: string | null;
  readonly iconRef: string | null;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly createdBy: string | null;
  readonly updatedBy: string | null;
  readonly rowVersion: number;
}

/**
 * A vertical is a distinct catalog entity assigned to exactly one vertical.
 * Vertical IDs and vertical IDs are separate identities.
 */
const ALLOWED_TRANSITIONS: Readonly<
  Record<CatalogLifecycleStatus, readonly CatalogLifecycleStatus[]>
> = {
  [CatalogLifecycleStatus.DRAFT]: [
    CatalogLifecycleStatus.CONFIGURING,
    CatalogLifecycleStatus.ARCHIVED,
  ],
  [CatalogLifecycleStatus.CONFIGURING]: [
    CatalogLifecycleStatus.DRAFT,
    CatalogLifecycleStatus.TECHNICAL_VALIDATION,
    CatalogLifecycleStatus.ARCHIVED,
  ],
  [CatalogLifecycleStatus.TECHNICAL_VALIDATION]: [
    CatalogLifecycleStatus.CONFIGURING,
    CatalogLifecycleStatus.READY_FOR_PUBLICATION,
    CatalogLifecycleStatus.ARCHIVED,
  ],
  [CatalogLifecycleStatus.READY_FOR_PUBLICATION]: [
    CatalogLifecycleStatus.TECHNICAL_VALIDATION,
    CatalogLifecycleStatus.PUBLISHED,
    CatalogLifecycleStatus.ARCHIVED,
  ],
  [CatalogLifecycleStatus.PUBLISHED]: [
    CatalogLifecycleStatus.DEPRECATED,
    CatalogLifecycleStatus.RETIRED,
  ],
  [CatalogLifecycleStatus.DEPRECATED]: [
    CatalogLifecycleStatus.RETIRED,
    CatalogLifecycleStatus.ARCHIVED,
  ],
  [CatalogLifecycleStatus.RETIRED]: [CatalogLifecycleStatus.ARCHIVED],
  [CatalogLifecycleStatus.ARCHIVED]: [],
};

export function canTransitionCatalogLifecycle(
  from: CatalogLifecycleStatus,
  to: CatalogLifecycleStatus,
): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertCatalogLifecycleTransition(
  from: CatalogLifecycleStatus,
  to: CatalogLifecycleStatus,
): void {
  if (!canTransitionCatalogLifecycle(from, to)) {
    throw new DomainError(
      ErrorCode.INVALID_STATE_TRANSITION,
      `Illegal vertical lifecycle transition: ${from} → ${to}`,
      [{ from, to }],
    );
  }
}

export function isCatalogMutable(status: CatalogLifecycleStatus): boolean {
  return (
    status !== CatalogLifecycleStatus.PUBLISHED &&
    status !== CatalogLifecycleStatus.RETIRED &&
    status !== CatalogLifecycleStatus.ARCHIVED
  );
}
