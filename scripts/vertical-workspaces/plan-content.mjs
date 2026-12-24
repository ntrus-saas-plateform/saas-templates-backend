/**
 * Writes what each plan contains (segment, summary, capabilities) through the console's service.
 * The verticals with a product file on the site reuse the text of their « offers » page; the others
 * come from ./plan-content/. A plan already described is left alone, so changes made in the
 * console are never overwritten (--force rewrites them; name the verticals to limit it).
 * Usage: node scripts/vertical-workspaces/plan-content.mjs [--apply] [--force] [slug…]
 */
import { readFileSync, readdirSync } from 'node:fs';
import { LAB_ACTOR, bootContext, cid } from '../p7-lab/context.mjs';
import { A } from './plan-content/content-a.mjs';
import { B } from './plan-content/content-b.mjs';

const apply = process.argv.includes('--apply');
const force = process.argv.includes('--force');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const TIERS = ['LITE', 'PROFESSIONAL', 'BUSINESS', 'ENTERPRISE'];
const LOCALES = ['fr', 'en', 'sw'];
const SITE = new URL('../../../adge-site/content/experiences/', import.meta.url);

const text = (row) => Object.fromEntries(row.split('|').map((v, i) => [LOCALES[i], v]));
const contents = new Map();
for (const [slug, levels] of Object.entries({ ...A, ...B })) {
  contents.set(slug, levels.map(([segment, ...items]) => ({ segment: text(segment), capabilities: items.map(text) })));
}
for (const file of readdirSync(SITE)) {
  const { pages } = JSON.parse(readFileSync(new URL(file, SITE), 'utf8'));
  const { groups } = pages.offers.sections.find((s) => s.type === 'DETAIL_LISTS').fields;
  contents.set(file.replace('.json', ''), groups.map((g) => {
    const lines = LOCALES.map((l) => g.lines[l].split('\n'));
    if (lines.some((l) => l.length !== lines[0].length)) throw new Error(`${file}: translations do not match`);
    return {
      segment: g.eyebrow, summary: g.text,
      capabilities: lines[0].map((_, i) => ({ fr: lines[0][i], en: lines[1][i], sw: lines[2][i] })),
    };
  }));
}

const app = await bootContext();
try {
  const load = (path) => import(`../../dist/modules/edge/${path}.js`);
  const { SavePlanContentUseCase, GetPlanContentUseCase } = await load('application/acquisition/plan-content.use-cases');
  const { VERTICAL_REPOSITORY_PORT } = await load('domain/ports/vertical-repository.port');
  const { COMMERCIAL_REPOSITORY_PORT } = await load('domain/ports/commercial-repository.port');
  const { parsePlanContent } = await load('domain/acquisition/plan-content');
  const listed = await app.get(VERTICAL_REPOSITORY_PORT).list({ page: 1, limit: 500 });
  const slugOf = new Map((listed.items ?? listed).map((v) => [v.id, v.slug]));
  const plans = (await app.get(COMMERCIAL_REPOSITORY_PORT).listPlans()).filter((p) => p.status === 'PUBLISHED')
    .filter((p) => !only.length || only.includes(slugOf.get(p.verticalId)));
  const [save, read] = [app.get(SavePlanContentUseCase), app.get(GetPlanContentUseCase)];
  const count = { written: 0, kept: 0, missing: 0 };
  const queue = [...plans];
  const work = async () => {
    for (let plan = queue.shift(); plan; plan = queue.shift()) {
      const content = contents.get(slugOf.get(plan.verticalId))?.[TIERS.indexOf(String(plan.planTier))];
      if (!content) { console.log(`no content: ${plan.code} (${slugOf.get(plan.verticalId)})`); count.missing++; continue; }
      parsePlanContent(content);
      if (!force && (await read.execute(plan.id))) { count.kept++; continue; }
      if (apply) await save.execute({ actorId: LAB_ACTOR, commercialPlanId: plan.id, correlationId: cid('plan-content'), ...content });
      count.written++;
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
  console.log(apply ? 'written' : 'to write', count, `of ${plans.length} plans`);
} finally {
  await app.close();
}
process.exit(0);
