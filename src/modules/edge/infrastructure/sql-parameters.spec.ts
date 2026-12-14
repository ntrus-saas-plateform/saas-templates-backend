import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * PostgreSQL rejects a statement that binds $n without referencing it
 * ("could not determine data type of parameter"): it compiles, then fails at runtime.
 */
describe('SQL statements', () => {
  it('reference every positional parameter they bind', () => {
    const offenders: string[] = [];
    for (const file of globSync('src/modules/edge/infrastructure/**/*.ts')) {
      if (file.endsWith('.spec.ts')) continue;
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/`([^`]*)`/g)) {
        const sql = match[1]!;
        // Complete static statements only; fragments are numbered by their caller.
        if (sql.includes('${') || !/^\s*(SELECT|INSERT|UPDATE|DELETE|WITH)\b/.test(sql)) continue;
        const used = new Set([...sql.matchAll(/\$(\d+)/g)].map((m) => Number(m[1])));
        const missing = Array.from({ length: Math.max(0, ...used) }, (_, i) => i + 1).filter((n) => !used.has(n));
        if (missing.length) {
          offenders.push(`${file}:${source.slice(0, match.index).split('\n').length} $${missing.join(',$')}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
