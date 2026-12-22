import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  assertPublicationAllowed,
  buildPublicationSnapshotPayload,
  type PublicationSnapshot,
} from '../../domain/publication/publication.entity.js';
import {
  assertCatalogLifecycleTransition,
  CatalogLifecycleStatus,
  type VerticalCatalog,
} from '../../domain/vertical/vertical-catalog.entity.js';
import {
  assertVerticalVersionTransition,
  VerticalVersionStatus,
} from '../../domain/vertical/vertical-version.entity.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import type { VerticalVersionRepositoryPort } from '../../domain/ports/vertical-version-repository.port.js';
import type { CapabilityRepositoryPort } from '../../domain/ports/capability-repository.port.js';
import type { BackendRepositoryPort } from '../../domain/ports/backend-repository.port.js';
import type { PublicationRepositoryPort } from '../../domain/ports/publication-repository.port.js';
import { assertVerticalAccess } from '../../domain/vertical/vertical-access.js';
import { EvaluateVerticalReadinessUseCase } from '../readiness/readiness.use-cases.js';

export class PublishVerticalUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
    private readonly backends: BackendRepositoryPort,
    private readonly publications: PublicationRepositoryPort,
    private readonly evaluateReadiness: EvaluateVerticalReadinessUseCase,
  ) {}

  async execute(input: {
    verticalId: string;
    verticalVersionId: string;
    actorId: string;
    scopeVerticalId?: string | null;
    approvalRefs?: readonly unknown[];
    profileId?: string | null;
  }): Promise<{ vertical: VerticalCatalog; snapshot: PublicationSnapshot }> {
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'publish',
    });
    const version = await this.versions.findById(input.verticalVersionId);
    if (!version || version.verticalId !== input.verticalId) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical version not found');
    }

    const evaluation = await this.evaluateReadiness.execute({
      verticalId: vertical.id,
      verticalVersionId: version.id,
      actorId: input.actorId,
      scopeVerticalId: input.scopeVerticalId,
      profileId: input.profileId,
    });

    assertPublicationAllowed({
      readinessResult: evaluation.result,
      versionStatus: version.status,
      verticalStatus: vertical.lifecycleStatus,
    });

    let publishedVersion = version;
    if (version.status === VerticalVersionStatus.VALIDATED) {
      assertVerticalVersionTransition(version.status, VerticalVersionStatus.PUBLISHED);
      publishedVersion = await this.versions.updateStatus(
        version.id,
        VerticalVersionStatus.PUBLISHED,
        { releaseDate: new Date(), effectiveFrom: new Date() },
      );
    }

    const mappings = await this.capabilities.listMappingsByVertical(vertical.id);
    const bindings = await this.backends.listBindingsByVertical(vertical.id);

    const snapshot = await this.publications.create({
      verticalId: vertical.id,
      verticalVersionId: publishedVersion.id,
      snapshot: buildPublicationSnapshotPayload({
        vertical: { ...vertical },
        version: { ...publishedVersion },
        capabilities: mappings,
        bindings,
        readiness: {
          result: evaluation.result,
          checks: evaluation.checks,
          blockers: evaluation.blockers,
          warnings: evaluation.warnings,
          evaluationId: evaluation.id,
        },
      }),
      publishedBy: input.actorId,
      approvalRefs: input.approvalRefs,
    });

    if (vertical.lifecycleStatus !== CatalogLifecycleStatus.PUBLISHED) {
      if (vertical.lifecycleStatus !== CatalogLifecycleStatus.READY_FOR_PUBLICATION) {
        throw new DomainError(
          ErrorCode.INVALID_STATE_TRANSITION,
          'Vertical must be READY_FOR_PUBLICATION before publish',
          [{ status: vertical.lifecycleStatus }],
        );
      }
      assertCatalogLifecycleTransition(
        vertical.lifecycleStatus,
        CatalogLifecycleStatus.PUBLISHED,
      );
    }

    const publishedVertical = await this.verticals.updateLifecycle(
      vertical.id,
      CatalogLifecycleStatus.PUBLISHED,
      {
        updatedBy: input.actorId,
        defaultVersionId: publishedVersion.id,
      },
    );

    return { vertical: publishedVertical, snapshot };
  }
}
