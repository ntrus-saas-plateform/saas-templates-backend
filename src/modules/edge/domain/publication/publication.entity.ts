import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { CatalogLifecycleStatus } from '../vertical/vertical-catalog.entity.js';
import { VerticalVersionStatus } from '../vertical/vertical-version.entity.js';
import { ReadinessResult } from '../readiness/readiness.entity.js';

export interface PublicationSnapshot {
  readonly id: string;
  readonly verticalId: string;
  readonly verticalVersionId: string;
  readonly snapshot: Record<string, unknown>;
  readonly publishedBy: string | null;
  readonly publishedAt: Date;
  readonly approvalRefs: readonly unknown[];
}

export function assertPublicationAllowed(input: {
  readinessResult: ReadinessResult;
  versionStatus: VerticalVersionStatus;
  verticalStatus: CatalogLifecycleStatus;
}): void {
  if (input.readinessResult !== ReadinessResult.READY) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Publication requires readiness result READY',
      [{ readinessResult: input.readinessResult }],
    );
  }
  if (
    input.versionStatus !== VerticalVersionStatus.VALIDATED &&
    input.versionStatus !== VerticalVersionStatus.PUBLISHED
  ) {
    throw new DomainError(
      ErrorCode.VALIDATION_ERROR,
      'Publication requires version status VALIDATED or PUBLISHED',
      [{ versionStatus: input.versionStatus }],
    );
  }
  if (
    input.verticalStatus === CatalogLifecycleStatus.RETIRED ||
    input.verticalStatus === CatalogLifecycleStatus.ARCHIVED
  ) {
    throw new DomainError(ErrorCode.CONFLICT, 'Cannot publish a retired or archived vertical', [
      { verticalStatus: input.verticalStatus },
    ]);
  }
}

export function buildPublicationSnapshotPayload(input: {
  vertical: Record<string, unknown>;
  version: Record<string, unknown>;
  capabilities?: readonly unknown[];
  bindings?: readonly unknown[];
  readiness?: Record<string, unknown>;
}): Record<string, unknown> {
  return {
    vertical: input.vertical,
    version: input.version,
    capabilities: input.capabilities ?? [],
    bindings: input.bindings ?? [],
    readiness: input.readiness ?? null,
    frozenAt: new Date().toISOString(),
  };
}
