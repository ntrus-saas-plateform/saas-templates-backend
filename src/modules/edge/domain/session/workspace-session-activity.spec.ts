import { describe, expect, it } from 'vitest';
import { isSessionActivityDue, type WorkspaceSession } from './workspace-session.entity.js';

const now = Date.parse('2026-01-01T12:00:00Z');
const minutesAgo = (n: number) => new Date(now - n * 60_000);
const session = (lastSeenAt: Date | null) =>
  ({ lastSeenAt, ipAddress: '10.0.0.1', userAgent: 'Firefox' }) as WorkspaceSession;
const same = { ipAddress: '10.0.0.1', userAgent: 'Firefox' };

describe('isSessionActivityDue', () => {
  it('skips the write while the same browser was seen less than five minutes ago', () => {
    expect(isSessionActivityDue(session(minutesAgo(4)), same, now)).toBe(false);
  });
  it('writes after five minutes, and the first time', () => {
    expect(isSessionActivityDue(session(minutesAgo(5)), same, now)).toBe(true);
    expect(isSessionActivityDue(session(null), same, now)).toBe(true);
  });
  it('writes at once when the address or the browser changes', () => {
    const recent = session(minutesAgo(1));
    expect(isSessionActivityDue(recent, { ...same, ipAddress: '10.0.0.2' }, now)).toBe(true);
    expect(isSessionActivityDue(recent, { ...same, userAgent: 'Chrome' }, now)).toBe(true);
  });
});
