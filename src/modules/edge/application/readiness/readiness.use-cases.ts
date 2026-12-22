import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  evaluateVerticalReadiness,
  type ReadinessEvaluation,
} from '../../domain/readiness/readiness.entity.js';
import { CapabilityMappingClassification } from '../../domain/capability/technical-capability.entity.js';
import { BackendBindingType } from '../../domain/backend/business-backend.entity.js';
import { assertVerticalAccess } from '../../domain/vertical/vertical-access.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';
import type { VerticalVersionRepositoryPort } from '../../domain/ports/vertical-version-repository.port.js';
import type { CapabilityRepositoryPort } from '../../domain/ports/capability-repository.port.js';
import type { BackendRepositoryPort } from '../../domain/ports/backend-repository.port.js';
import type { ReadinessRepositoryPort } from '../../domain/ports/readiness-repository.port.js';

export class EvaluateVerticalReadinessUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly versions: VerticalVersionRepositoryPort,
    private readonly capabilities: CapabilityRepositoryPort,
    private readonly backends: BackendRepositoryPort,
    private readonly readiness: ReadinessRepositoryPort,
  ) {}

  async execute(input: {
    verticalId: string;
    verticalVersionId: string;
    actorId: string;
    scopeVerticalId?: string | null;
    profileId?: string | null;
    profileCode?: string | null;
  }): Promise<ReadinessEvaluation> {
    const vertical = await this.verticals.findById(input.verticalId);
    if (!vertical) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    assertVerticalAccess({
      scopeVerticalId: input.scopeVerticalId,
      verticalId: vertical.verticalId,
      action: 'evaluate_readiness',
    });
    const version = await this.versions.findById(input.verticalVersionId);
    if (!version || version.verticalId !== input.verticalId) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical version not found');
    }

    let profile = input.profileId
      ? await this.readiness.findProfileById(input.profileId)
      : null;
    if (!profile && input.profileCode) {
      profile = await this.readiness.findProfileByCode(input.profileCode);
    }
    if (!profile) {
      profile = await this.readiness.findProfileByCode('DEFAULT_VERTICAL_PUBLICATION');
    }

    const rules = profile?.rules ?? {};
    const requirePrimaryBinding = Boolean(rules.requirePrimaryBackend);

    const mappings = await this.capabilities.listMappingsByVertical(vertical.id);
    const requiredCapabilityIds = mappings
      .filter((m) => m.classification === CapabilityMappingClassification.REQUIRED)
      .map((m) => m.capabilityId);
    const validatedCapabilityIds = mappings
      .filter(
        (m) =>
          m.classification === CapabilityMappingClassification.REQUIRED &&
          (m.technicalStatus === 'VALIDATED' || m.technicalStatus === 'READY'),
      )
      .map((m) => m.capabilityId);

    const bindings = await this.backends.listBindingsByVertical(vertical.id);
    const hasPrimaryBinding = bindings.some((b) => b.bindingType === BackendBindingType.PRIMARY);

    const evaluated = evaluateVerticalReadiness({
      verticalId: vertical.id,
      hasVersion: true,
      requiredCapabilityIds,
      validatedCapabilityIds,
      requirePrimaryBinding,
      hasPrimaryBinding,
      rules,
    });

    return this.readiness.createEvaluation({
      verticalId: vertical.id,
      verticalVersionId: version.id,
      profileId: profile?.id ?? null,
      result: evaluated.result,
      checks: evaluated.checks,
      blockers: evaluated.blockers,
      warnings: evaluated.warnings,
      triggeredBy: input.actorId,
    });
  }
}

export class ListReadinessEvaluationsUseCase {
  constructor(private readonly readiness: ReadinessRepositoryPort) {}

  async execute(input: { page: number; limit: number; verticalId?: string }) {
    return this.readiness.listEvaluations(input);
  }
}
