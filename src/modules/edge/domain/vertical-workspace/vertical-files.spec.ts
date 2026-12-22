import { describe, expect, it } from 'vitest';
import {
  normalizeIdentity,
  normalizePage,
  normalizeSettings,
} from './vertical-workspace.js';
import { identityIssues, pageIssues } from './publication-rules.js';

type Content = {
  SLUG: string;
  MEDIA: string[][];
  identity: (ids: Record<string, string>) => unknown;
  settings: unknown;
  pages: (ids: Record<string, string>) => Record<string, unknown>;
};
const load = async (slug: string) =>
  (await import(
    `../../../../../scripts/vertical-workspaces/${slug}/content.mjs`
  )) as Content;

/** The vertical files written for the verticals stay publishable as the library evolves. */
describe.each(['okapi-pharmacy', 'okapi-restaurant'])(
  'vertical file %s',
  (slug) => {
    it('has complete pages that the console would accept', async () => {
      const content = await load(slug);
      const ids = Object.fromEntries(
        content.MEDIA.map(([code], i) => [
          code,
          `aaaaaaaa-0000-4000-8000-${String(i).padStart(12, '0')}`,
        ]),
      );
      const settings = normalizeSettings(content.settings);
      const pages = Object.entries(content.pages(ids)).map(
        ([key, page]) => [key, normalizePage(page)] as const,
      );
      const ctx = {
        settings,
        pages: new Set(pages.map(([key]) => key)),
        media: new Map(
          content.MEDIA.map(
            ([code, url, mimeType, origin, rights, fr, en, sw]) => [
              ids[code],
              {
                id: ids[code],
                code,
                url,
                mimeType,
                origin,
                rights,
                alt: { fr, en, sw },
                verified: true,
              },
            ],
          ),
        ),
      } as unknown as Parameters<typeof pageIssues>[1];

      const issues = [
        ...identityIssues(normalizeIdentity(content.identity(ids)), ctx),
        ...pages.flatMap(([, page]) => pageIssues(page, ctx)),
      ];
      // Only the logo, which is optional, is left to provide.
      expect(issues.map((i) => i.path)).toEqual(['Logo']);
      expect(content.SLUG).toBe(slug);

      const types = new Set(
        pages.flatMap(([, page]) => page.sections.map((s) => s.type)),
      );
      expect(types).toContain('DETAIL_LISTS');
      expect(types).toContain('REFERENCE_TABLE');
      // Prices only ever come from the official catalogue.
      expect(JSON.stringify(pages)).not.toMatch(/\d\s?(€|\$|USD|EUR|CDF)/);
    });
  },
);
