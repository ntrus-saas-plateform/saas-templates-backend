import { describe, expect, it } from 'vitest';
import { DomainError } from '../../../../core/domain/errors/domain-error.js';
import {
  assertCatalogLifecycleTransition,
  canTransitionCatalogLifecycle,
  CatalogLifecycleStatus,
} from './vertical-catalog.entity.js';
import {
  assertPublishedImmutable,
  assertVerticalVersionTransition,
  VerticalVersionStatus,
} from './vertical-version.entity.js';

describe('Vertical lifecycle', () => {
  it('allows DRAFT → CONFIGURING → TECHNICAL_VALIDATION → READY_FOR_PUBLICATION → PUBLISHED', () => {
    expect(
      canTransitionCatalogLifecycle(
        CatalogLifecycleStatus.DRAFT,
        CatalogLifecycleStatus.CONFIGURING,
      ),
    ).toBe(true);
    expect(
      canTransitionCatalogLifecycle(
        CatalogLifecycleStatus.CONFIGURING,
        CatalogLifecycleStatus.TECHNICAL_VALIDATION,
      ),
    ).toBe(true);
    expect(
      canTransitionCatalogLifecycle(
        CatalogLifecycleStatus.TECHNICAL_VALIDATION,
        CatalogLifecycleStatus.READY_FOR_PUBLICATION,
      ),
    ).toBe(true);
    expect(
      canTransitionCatalogLifecycle(
        CatalogLifecycleStatus.READY_FOR_PUBLICATION,
        CatalogLifecycleStatus.PUBLISHED,
      ),
    ).toBe(true);
  });

  it('rejects PUBLISHED → DRAFT', () => {
    expect(() =>
      assertCatalogLifecycleTransition(
        CatalogLifecycleStatus.PUBLISHED,
        CatalogLifecycleStatus.DRAFT,
      ),
    ).toThrow(DomainError);
  });
});

describe('Published version immutability', () => {
  it('blocks edits after PUBLISHED', () => {
    expect(() => assertPublishedImmutable(VerticalVersionStatus.PUBLISHED)).toThrow(DomainError);
    expect(() => assertPublishedImmutable(VerticalVersionStatus.DEPRECATED)).toThrow(DomainError);
  });

  it('allows draft updates', () => {
    expect(() => assertPublishedImmutable(VerticalVersionStatus.DRAFT)).not.toThrow();
  });

  it('allows VALIDATED → PUBLISHED', () => {
    expect(() =>
      assertVerticalVersionTransition(
        VerticalVersionStatus.VALIDATED,
        VerticalVersionStatus.PUBLISHED,
      ),
    ).not.toThrow();
  });
});
