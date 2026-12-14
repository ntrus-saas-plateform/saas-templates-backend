/**
 * Writes whose result nobody reads (audit trail, outbox events) do not need their own network
 * round trip: they are sent at once and awaited with the COMMIT. Atomicity is unchanged — if one
 * fails, PostgreSQL rolls the transaction back and the transaction rejects with that error.
 */
const pendingWrites = new WeakMap<object, Promise<unknown>[]>();

export function trackWrites(client: object): Promise<unknown>[] {
  const writes: Promise<unknown>[] = [];
  pendingWrites.set(client, writes);
  return writes;
}

export function untrackWrites(client: object): void {
  pendingWrites.delete(client);
}

/** Returns false when the client is not in a managed transaction: the caller must await the write. */
export function deferWrite(client: unknown, write: Promise<unknown>): boolean {
  const writes = client && typeof client === 'object' ? pendingWrites.get(client) : undefined;
  if (!writes) return false;
  write.catch(() => undefined);
  writes.push(write);
  return true;
}
