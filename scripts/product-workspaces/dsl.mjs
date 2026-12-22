/** Compact trilingual notation: `français | English | Kiswahili`, list points separated by `;`. */
export function t(text) {
  const parts = text.split('|').map((x) => x.trim());
  if (parts.length !== 3 || parts.some((x) => !x)) throw new Error(`Three languages expected: ${text}`);
  const [fr, en, sw] = parts;
  return { fr, en, sw };
}
/** One point per line, the same number of points in every language. */
export function points(text) {
  const all = t(text);
  const split = Object.entries(all).map(([k, v]) => [k, v.split(';').map((x) => x.trim()).filter(Boolean)]);
  if (new Set(split.map(([, v]) => v.length)).size !== 1) {
    throw new Error(`Uneven points (${split.map(([k, v]) => `${k} ${v.length}`).join(', ')}): ${text.slice(0, 80)}`);
  }
  return Object.fromEntries(split.map(([k, v]) => [k, v.join('\n')]));
}
export const go = (target, label) => ({ target, label: t(label) });
export const DEMO = go('action:demo', 'Demander une démonstration | Request a demo | Omba onyesho');
export const CONTACT = go('action:contact', 'Parler à notre équipe | Talk to our team | Wasiliana nasi');
export const s = (id, type, fields, look = {}) => ({ id, type, fields, ...look });
export const it = (title, text, extra = {}) => ({ title: t(title), text: t(text), ...extra });
export const group = (title, lines, extra = {}) => ({ title: t(title), lines: points(lines), ...extra });
export const step = (title, text, actor) => ({ ...it(title, text), ...(actor ? { actor: t(actor) } : {}) });
export const row = (a, b, c) => ({ a: t(a), b: t(b), ...(c ? { c: t(c) } : {}) });
export const cta = (title, lead) =>
  s(
    'cta',
    'FINAL_CTA',
    { title: t(title), ...(lead ? { lead: t(lead) } : {}), primaryLink: DEMO, secondaryLink: CONTACT },
    { tone: 'BRAND', layout: 'CENTERED', spacing: 'SPACIOUS' },
  );
export const page = (title, navOrder, seoTitle, seoDescription, imageMediaId, sections) => ({
  title: t(title),
  showInNav: true,
  navOrder,
  seo: { title: t(seoTitle), description: t(seoDescription), noindex: false, imageMediaId },
  sections,
});
/**
 * Every page opens on a photograph. `openings`: page key → [media code, section type?]; a page
 * that already chose its own visual keeps it.
 */
export const withOpenings = (pages, m, openings) =>
  Object.fromEntries(
    Object.entries(pages).map(([key, p]) => {
      const [code, type = 'SPLIT_HERO'] = openings[key] ?? [];
      const [first, ...rest] = p.sections;
      if (!code || !first.type.endsWith('_HERO')) return [key, p];
      const look = { layout: type === 'SPLIT_HERO' ? 'MEDIA_RIGHT' : 'LEFT' };
      const opening = { ...first, type, ...look, fields: { ...first.fields, media: m[code] } };
      return [key, { ...p, sections: [opening, ...rest] }];
    }),
  );
