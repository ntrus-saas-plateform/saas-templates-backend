# Get-started catalog — console operator guide

The marketing site (`adge-site`) PreferApi layer reads public acquisition endpoints. Operators manage the same data from Edge Console via authenticated APIs **and UI**.

## Console UI (saas-template-frontend)

| Screen | Path | What to edit |
|--------|------|----------------|
| Markets → Profiles | `/edge/markets?tab=profiles` | **Edit get-started** — `slug`, `labels`, `getStartedActivity` |
| Catalog → Product | `/edge/catalog/[productId]` | **Marketing slug** — `metadata.marketingSlug` |
| Commercial → Packages / Add-ons | `/edge/commercial` | **Get-started meta** — `profileSlugs`, marketing codes |
| Acquisition → Forms | `/edge/acquisition` (Forms) | **Public form publications** — activate / suspend slugs |
| Experience → Applications | `/edge/provisioning/experience` | **Get-started meta** — `slug`, `family` |

## Seeds

| Migration | What it seeds |
|-----------|----------------|
| `156_edge_get_started_catalog_seed.sql` | Profile/product marketing metadata, package `profileSlugs` |
| `157_edge_p10_get_started_form_publications.sql` | Public form schemas + ACTIVE publications (slugs) |
| `158_edge_get_started_experience_apps_seed.sql` | PUBLISHED P7 experience applications |

```bash
pnpm migrate:control-plane   # applies 156–158 when pending
pnpm seed:get-started        # smoke verify / re-apply idempotent SQL
```

## Public reads (site)

- `GET /api/v1/edge/acquisition/public/get-started-catalog`
- `GET /api/v1/edge/acquisition/public/ecosystem`
- `GET /api/v1/edge/acquisition/public/forms/:slug` (publication `publicSlug`)

## Console write surface

### Business profiles (activity chips)

- Permission: `platform:profiles:manage`
- `PATCH /api/v1/edge/business-profiles/:id`
- Metadata keys used by PreferApi: `slug`, `labels`, `headline`, `getStartedActivity`, `commercialAvailability`

### Commercial packages & addons

- Permission: `platform:commercial:packages:manage` / `platform:commercial:addons:manage`
- `PATCH /api/v1/edge/commercial/packages/:id` — merge `metadata.profileSlugs`, `slug`, `recommendedPlanTier`, `suggestedAddOnCodes`
- `PATCH /api/v1/edge/commercial/addons/:id` — merge marketing metadata (`marketingCode`, `pricingMethod`, …)
- Publish separately: `POST …/packages/:id/publish`, `POST …/addons/:id/publish`

### Form publications (get-started forms)

- Read: `GET /api/v1/edge/acquisition/form-publications?status=ACTIVE`
- Update: `PATCH /api/v1/edge/acquisition/form-publications/:id`
  - `publicSlug`, `status` (`ACTIVE` \| `SUSPENDED` \| `RETIRED`), `expiresAt`, `metadata`
- Create path (new form): create schema → version → `POST …/forms/versions/:versionId/publish` with `channel` + `publicSlug`

Expected get-started slugs: `pharmacy-retail`, `restaurant-hospitality`, `retail-commerce`, `enterprise-deployment`, `get-started-business`.

### Experience applications (apps under an activity)

- Permission: `platform:experience:manage`
- `PATCH /api/v1/edge/experience/applications/:id` — `name`, `description`, `productId`, `metadata.slug` / `metadata.family`
- Must be `PUBLISHED` to appear on the public catalog (`POST …/applications/:id/publish`)

## Operator checklist

1. Profile has marketing `slug` + labels → appears as get-started activity.
2. Product linked via compatibility + `metadata.marketingSlug` when needed.
3. Package `metadata.profileSlugs` includes the activity slug → PreferApi packages filter.
4. Form publication ACTIVE with stable `publicSlug` → site form PreferApi.
5. Experience apps PUBLISHED on the product → listed under that activity’s apps.

## Site PreferApi (adge-site)

When `EDGE_ACQUISITION_API_URL` (or `EDGE_SITE_API_URL`) is set:

| Provider | Endpoint | Fallback |
|----------|----------|----------|
| Get-started activities | `GET …/get-started-catalog` | static `buildGetStartedActivityCatalog` |
| Ecosystem / profiles | `GET …/ecosystem` (+ profiles API) | static registries |
| Applications | `GET …/ecosystem` → `applications` | static mock applications |
| Packages / addons | `GET …/catalog` | static commercial packages |
| Forms / leads | `GET/POST …/forms/:slug`, challenge, applications | local lead provider |

## Related

- Site CMS content (pages/nav): `docs/edge/SITE_CMS.md` — separate from P10 acquisition catalog.
- Auth smoke: `src/modules/edge/presentation/controllers/get-started-console.auth.spec.ts`
