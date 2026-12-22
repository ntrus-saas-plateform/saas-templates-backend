import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

/**
 * Vertical isolation for vertical governance.
 *
 * - Global context (`scopeVerticalId === null`): access any vertical's verticals
 *   (caller must already hold global vertical permissions via EdgeAuthGuard).
 * - Workspace context (`scopeVerticalId` set): may only access verticals whose
 *   `verticalId` matches the active workspace vertical.
 */
export function assertVerticalAccess(input: {
  scopeVerticalId: string | null | undefined;
  verticalId: string;
  action?: string;
}): void {
  const scope = input.scopeVerticalId?.trim() || null;
  if (!scope) return;
  if (scope !== input.verticalId) {
    throw new DomainError(
      ErrorCode.FORBIDDEN,
      `Cross-vertical vertical access denied${input.action ? ` for ${input.action}` : ''}`,
      [{ scopeVerticalId: scope, verticalId: input.verticalId }],
    );
  }
}

/** When listing in a workspace, force the vertical filter to the session vertical. */
export function resolveVerticalListVerticalFilter(input: {
  scopeVerticalId: string | null | undefined;
  requestedVerticalId?: string | null;
}): string | undefined {
  const scope = input.scopeVerticalId?.trim() || null;
  if (scope) {
    if (
      input.requestedVerticalId &&
      input.requestedVerticalId.trim() &&
      input.requestedVerticalId !== scope
    ) {
      throw new DomainError(
        ErrorCode.FORBIDDEN,
        'Cannot list verticals for another vertical from this workspace',
        [{ scopeVerticalId: scope, requestedVerticalId: input.requestedVerticalId }],
      );
    }
    return scope;
  }
  return input.requestedVerticalId?.trim() || undefined;
}
