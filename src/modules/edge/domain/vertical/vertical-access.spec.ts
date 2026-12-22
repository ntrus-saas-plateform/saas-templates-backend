import { describe, expect, it } from 'vitest';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  assertVerticalAccess,
  resolveVerticalListVerticalFilter,
} from './vertical-access.js';

describe('assertVerticalAccess', () => {
  it('allows global scope to any vertical vertical', () => {
    expect(() =>
      assertVerticalAccess({
        scopeVerticalId: null,
        verticalId: 'pharmacy',
      }),
    ).not.toThrow();
  });

  it('allows workspace scope when vertical belongs to same vertical', () => {
    expect(() =>
      assertVerticalAccess({
        scopeVerticalId: 'pharmacy',
        verticalId: 'pharmacy',
        action: 'update',
      }),
    ).not.toThrow();
  });

  it('rejects restaurant admin mutating pharmacy vertical', () => {
    expect(() =>
      assertVerticalAccess({
        scopeVerticalId: 'restaurant',
        verticalId: 'pharmacy',
        action: 'update',
      }),
    ).toThrow(DomainError);

    try {
      assertVerticalAccess({
        scopeVerticalId: 'restaurant',
        verticalId: 'pharmacy',
        action: 'update',
      });
    } catch (err) {
      expect((err as DomainError).code).toBe(ErrorCode.FORBIDDEN);
    }
  });
});

describe('resolveVerticalListVerticalFilter', () => {
  it('forces workspace vertical and ignores broader requests', () => {
    expect(
      resolveVerticalListVerticalFilter({
        scopeVerticalId: 'pharmacy',
        requestedVerticalId: undefined,
      }),
    ).toBe('pharmacy');
  });

  it('rejects listing another vertical from workspace', () => {
    expect(() =>
      resolveVerticalListVerticalFilter({
        scopeVerticalId: 'pharmacy',
        requestedVerticalId: 'restaurant',
      }),
    ).toThrow(DomainError);
  });

  it('passes through requested vertical in global scope', () => {
    expect(
      resolveVerticalListVerticalFilter({
        scopeVerticalId: null,
        requestedVerticalId: 'retail',
      }),
    ).toBe('retail');
  });
});
