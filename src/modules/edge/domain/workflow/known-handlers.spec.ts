import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KNOWN_HANDLER_KEYS } from './workflow.types.js';

describe('known workflow handlers', () => {
  it('cover every handler used by a built-in workflow definition', () => {
    const known = new Set<string>(KNOWN_HANDLER_KEYS);
    const used = new Set<string>();
    for (const file of globSync('src/modules/edge/application/**/*.ts')) {
      if (file.endsWith('.spec.ts')) continue;
      for (const m of readFileSync(file, 'utf8').matchAll(/\b(?:h|compensationH)andlerKey: '([^']+)'/g)) used.add(m[1]!);
    }
    expect(used.size).toBeGreaterThan(50);
    expect([...used].filter((key) => !known.has(key))).toEqual([]);
  });
});
