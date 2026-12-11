# Business Profile PreferApi (architecture)

Public corporate-site catalog for business profiles, including portfolio architecture assessment.

## Public routes (`/api/v1`)

| Method | Path | Auth |
|---|---|---|
| GET | `/business-profiles` | Public |
| GET | `/business-profiles/:slug` | Public |
| GET | `/business-profiles/:slug/related` | Public |
| GET | `/business-profile-categories` | Public |
| GET | `/industry-sectors` | Public |
| GET | `/industry-verticals` | Public |

### Business-profile list query

`locale`, `page`, `pageSize` (max 100), `publication` (`publishable` default \| `all`), `q`, `category`, `orientation`, `sectorId`, `profileId`

Each profile retains its existing editorial `category` and also includes a nullable `vertical` projection. The projection contains the vertical's stable identity, localized display name and description, icon/image references, theme colors, and confirmed active sector/profile assignments. Unreviewed assignments and inactive catalog entries are not returned.

`sectorId` and `profileId` filter the public profile list by confirmed vertical assignment. `/industry-sectors?locale=fr` returns active, localized sectors. Existing `/business-profile-categories` continues to provide the site's legacy editorial categories; these are intentionally distinct from managed industry sectors.

`/industry-verticals` accepts `locale`, `page`, and `pageSize` (maximum 100), and returns `{ items, page, pageSize, total, totalPages, hasMore }`. Each item includes active sector/profile assignments and reviewed application/mobile capability assignments. Inactive verticals and assignments marked for review are not exposed.

### Architecture fields on profile JSON

- `orientation`, `architectureStatus`
- `architecture` — full assessment object under the same shape as `metadata.architecture`
- `metadata.slug` required for PreferApi projection
- Application targets may include `family`, `coverage`, and `mobileSupport` (`assessment`, `platforms`, `capabilities`). These fields describe assessed target architecture, not proof of deployed applications.

Canonical enums:

- orientation: `pos_first` \| `operations_first` \| `hybrid` \| `business_suite` \| `specialized_workflow`
- status: `target_to_validate` \| `partially_validated` \| `validated`
- fitment: `required` \| `recommended` \| `optional` \| `not_required` \| `deferred`

## Console management

Authenticated Edge console:

- `PATCH /api/v1/edge/business-profiles/:id` — metadata merge; validates `metadata.architecture` when present
- `PATCH /api/v1/edge/business-profiles/:id/architecture` — partial architecture patch (deep merge)

## Site configuration

Set PreferApi base to the API global prefix (includes `/api`, excludes `/v1`):

```bash
BUSINESS_PROFILE_API_URL=https://<control-plane-host>/api
```

The site client calls `${BUSINESS_PROFILE_API_URL}/v1/business-profiles…`.

Local example:

```bash
BUSINESS_PROFILE_API_URL=http://localhost:3000/api
```

## Seed

1. Apply migration `159_edge_business_profile_architecture.sql`
2. Ensure profiles exist in `edge_business_profile_templates`
3. Run:

```bash
pnpm seed:profile-architecture
```

Data file: `scripts/data/profile-architecture-assessment.json` (47 codes from adge-site `PROFILE_ARCHITECTURE_SEEDS`).

## Global industry classification

The Edge console maintains global sectors and reusable business-profile entries separately from vertical-scoped technical profile templates. Existing template assignments imported into the global catalog remain `needsReview` until confirmed; sectors and mobile capabilities are never inferred from profile names.

Apply migrations `161_edge_industry_classification.sql` and `162_edge_classification_visuals.sql` after the existing Edge catalog migrations. These migrations are additive and must be applied through the normal control-plane migration process.

Authenticated routes use the `/api/v1/edge/industry-classification` prefix:

| Method | Path | Permission |
|---|---|---|
| GET | `/sectors` | `platform:taxonomy:read` |
| POST | `/sectors` | `platform:taxonomy:manage` |
| PATCH, DELETE | `/sectors/:id` | `platform:taxonomy:manage` |
| PATCH | `/sectors/:id/status` | `platform:taxonomy:manage` |
| GET | `/profiles` | `platform:profiles:manage` |
| POST | `/profiles` | `platform:profiles:manage` |
| PATCH, DELETE | `/profiles/:id` | `platform:profiles:manage` |
| PATCH | `/profiles/:id/status` | `platform:profiles:manage` |
| GET | `/verticals` | `platform:verticals:read` |
| GET | `/verticals/:verticalId` | `platform:verticals:read` |
| PUT | `/verticals/:verticalId` | `platform:verticals:update` |
| GET | `/groups?by=sector\|profile` | `platform:verticals:read` |
| GET | `/groups/:groupId/verticals` | `platform:verticals:read` |
| GET | `/sectors/:sectorId/verticals` | `platform:verticals:read` |
| GET | `/profiles/:profileId/verticals` | `platform:verticals:read` |

Sector and profile catalog entries support `iconRef`, `imageRef`, `translations` (`en`, `fr`, `sw`), `ACTIVE`/`INACTIVE`/`DRAFT`/`ARCHIVED` status, and optimistic `expectedVersion` checks on updates. Vertical records support `imageRef`, `themeColors` (`primary`, `secondary`, `accent`), and localized display names/descriptions.

Only active sectors and profiles can be newly assigned. Existing associations to entries later deactivated remain visible and can be preserved or explicitly removed; changing catalog metadata does not automatically confirm legacy review flags.

`GET /verticals` supports pagination and filters for `verticalId`, `sectorId`, `profileId`, grouping, lifecycle `status`, `search`, `applicationSlug`, `applicationFamily`, `applicationFitment`, `mobileAssessment`, `mobilePlatform`, `mobileCapability`, and business `orientation`. Application fitments and mobile assessments describe reviewed target architecture; they do not prove a running application is deployed. A matching vertical-scoped profile template is linked by profile code when a catalog profile is assigned, so its architecture is included in filter results.
