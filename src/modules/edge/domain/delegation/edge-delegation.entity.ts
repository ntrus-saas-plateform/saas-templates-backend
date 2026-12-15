export interface EdgeDelegation {
  readonly id: string;
  readonly grantorId: string;
  readonly granteeId: string;
  readonly scope: Readonly<Record<string, unknown>>;
  readonly permittedOperations: readonly string[];
  readonly startsAt: Date;
  readonly expiresAt: Date;
  readonly revokedAt: Date | null;
  readonly justification: string | null;
  readonly createdAt: Date;
  /** ACTIVE until a second administrator approves it (APPROVED). Optional for rows written before IAM governance. */
  readonly status?: string;
  readonly approverId?: string | null;
  readonly approvedAt?: Date | null;
}

export function isDelegationActive(delegation: EdgeDelegation, now = new Date()): boolean {
  if (delegation.revokedAt) return false;
  if (delegation.startsAt > now) return false;
  return delegation.expiresAt > now;
}
