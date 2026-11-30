# Edge Site CMS seed

1. From adge-site: `npm run export:site-cms-seed` → `tmp/site-cms-seed.json`
2. Apply migration `154_edge_site_cms_foundation.sql`
3. POST seed JSON to `POST /api/v1/edge/site/seed` (permission platform:site:manage)
   or paste in Edge Console → Site → Overview → Seed

Public reads: `GET /api/v1/edge/site/public/bundle`

Get-started catalog (profiles / packages / forms / apps) is separate from Site CMS — see `docs/edge/GET_STARTED_CONSOLE_OPS.md`.
