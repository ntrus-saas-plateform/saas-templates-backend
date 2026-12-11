import { describe, expect, it, vi } from 'vitest';
import { PgAuditEventRepository } from './pg-audit-event.repository.js';

describe('PgAuditEventRepository.list', () => {
  it('filters audit history by subject without interpolating the subject value', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ rows: [{ count: '1' }] })
      .mockResolvedValueOnce({ rows: [] });
    const repository = new PgAuditEventRepository({
      getPool: () => ({ query }),
    } as never);

    const subjectId = '00000000-0000-4000-8000-000000000001';
    await repository.list({ page: 1, limit: 50, subjectId });

    const [sql, values] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain('subject_id = $1');
    expect(values[0]).toBe(subjectId);
  });
});
