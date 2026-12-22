import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type {
  CompatibilityStatus,
  CompatibilityTargetType,
  VerticalCompatibility,
} from '../../domain/vertical/vertical-compatibility.entity.js';
import type { CompatibilityRepositoryPort } from '../../domain/ports/compatibility-repository.port.js';
import type { VerticalCatalogRepositoryPort } from '../../domain/ports/vertical-catalog-repository.port.js';

export class UpsertCompatibilityUseCase {
  constructor(
    private readonly verticals: VerticalCatalogRepositoryPort,
    private readonly compatibilities: CompatibilityRepositoryPort,
  ) {}

  async execute(input: {
    verticalId: string;
    verticalVersionId?: string | null;
    targetType: CompatibilityTargetType;
    targetId: string;
    status: CompatibilityStatus;
    justification?: string | null;
    restrictions?: Record<string, unknown>;
    evidence?: Record<string, unknown>;
    validatedBy?: string | null;
  }): Promise<VerticalCompatibility> {
    if (!(await this.verticals.findById(input.verticalId))) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Vertical not found');
    }
    return this.compatibilities.upsert({
      ...input,
      validatedAt: input.validatedBy ? new Date() : null,
    });
  }
}

export class ListCompatibilitiesByVerticalUseCase {
  constructor(private readonly compatibilities: CompatibilityRepositoryPort) {}

  async execute(verticalId: string) {
    return this.compatibilities.listByVertical(verticalId);
  }
}
