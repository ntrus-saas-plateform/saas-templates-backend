import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { BusinessProfileTemplate } from '../../domain/market/business-profile.entity.js';
import {
  assertValidArchitecture,
  deepMergeArchitecture,
  extractArchitecture,
  type ProfileArchitecture,
} from '../../domain/market/profile-architecture.js';
import type { ProfileRepositoryPort } from '../../domain/ports/profile-repository.port.js';

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/** PATCH metadata.architecture with validation + deep merge. */
export class UpdateProfileArchitectureUseCase {
  constructor(private readonly profiles: ProfileRepositoryPort) {}

  async execute(input: {
    id: string;
    architecture: unknown;
    expectedVersion?: number;
  }): Promise<BusinessProfileTemplate> {
    const current = await this.profiles.findById(input.id);
    if (!current) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Business profile not found');
    }
    const existing = extractArchitecture(current.metadata);
    const merged = deepMergeArchitecture(existing, input.architecture);
    return this.profiles.update(input.id, {
      metadata: { architecture: merged },
      expectedVersion: input.expectedVersion,
    });
  }
}

/** Seed / upsert architecture by profile code (merge into metadata.architecture). */
export class UpsertProfileArchitectureByCodeUseCase {
  constructor(private readonly profiles: ProfileRepositoryPort) {}

  async execute(input: {
    code: string;
    architecture: unknown;
    /** When true, replace architecture entirely after validation (no merge). */
    replace?: boolean;
  }): Promise<BusinessProfileTemplate> {
    const current = await this.profiles.findByCode(input.code);
    if (!current) {
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Business profile not found for code ${input.code}`,
      );
    }
    const architecture = input.replace
      ? assertValidArchitecture(input.architecture)
      : deepMergeArchitecture(extractArchitecture(current.metadata), input.architecture);
    return this.profiles.update(current.id, {
      metadata: { architecture },
    });
  }
}

export class ListProfilesWithArchitectureUseCase {
  constructor(private readonly profiles: ProfileRepositoryPort) {}

  async execute(input?: {
    verticalId?: string;
    orientation?: string;
    onlyWithArchitecture?: boolean;
  }): Promise<
    Array<{
      profile: BusinessProfileTemplate;
      architecture: ProfileArchitecture | null;
    }>
  > {
    const rows = await this.profiles.list(
      input?.verticalId ? { verticalId: input.verticalId } : undefined,
    );
    const mapped = rows.map((profile) => ({
      profile,
      architecture: extractArchitecture(profile.metadata),
    }));
    return mapped.filter((row) => {
      if (input?.onlyWithArchitecture && !row.architecture) return false;
      if (input?.orientation) {
        return row.architecture?.orientation === input.orientation;
      }
      return true;
    });
  }
}

/** Validate metadata.architecture when present on create/update payloads. */
export function validateArchitectureInMetadata(
  metadata: Record<string, unknown> | undefined,
): void {
  if (!metadata || metadata.architecture === undefined) return;
  assertValidArchitecture(metadata.architecture);
}

export function mergeArchitectureIntoMetadata(
  currentMetadata: Record<string, unknown>,
  metadataPatch: Record<string, unknown>,
): Record<string, unknown> {
  if (metadataPatch.architecture === undefined) {
    return { ...currentMetadata, ...metadataPatch };
  }
  const mergedArchitecture = deepMergeArchitecture(
    extractArchitecture(currentMetadata),
    metadataPatch.architecture,
  );
  const { architecture: _ignored, ...rest } = metadataPatch;
  return {
    ...currentMetadata,
    ...rest,
    architecture: mergedArchitecture,
  };
}

export function ensureSlugInMetadata(
  metadata: Record<string, unknown>,
  code: string,
): Record<string, unknown> {
  const meta = asRecord(metadata);
  if (typeof meta.slug === 'string' && meta.slug.trim()) return meta;
  return {
    ...meta,
    slug: code
      .trim()
      .toLowerCase()
      .replace(/_/g, '-')
      .replace(/\s+/g, '-'),
  };
}
