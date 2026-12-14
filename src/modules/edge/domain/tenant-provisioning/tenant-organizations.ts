import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { deriveOrgAlias } from '../keycloak-topology/keycloak-plan.js';

/** One establishment of a tenant = one Keycloak organization in the shared realm. */
export type TenantOrganizationSpec = {
  slug: string;
  name: string;
  /** Realm-wide unique: always prefixed by the tenant, so two tenants can use the same slug. */
  alias: string;
  isPrimary: boolean;
};

const MAX_SLUG = 40;

export function organizationSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_SLUG)
    .replace(/^-+|-+$/g, '');
}

function invalid(message: string, code: string, extra: Record<string, unknown> = {}): DomainError {
  return new DomainError(ErrorCode.VALIDATION_ERROR, message, [{ code, ...extra }]);
}

/**
 * Organizations a tenant gets at provisioning time. The plan (P5 projection) is the only
 * source of the ceiling: an absent quota is never read as "unlimited", and an excess is
 * refused rather than truncated.
 */
export function planTenantOrganizations(input: {
  tenantId: string;
  declared: unknown;
  defaultName: string;
  entitlements: Record<string, unknown> | null | undefined;
}): TenantOrganizationSpec[] {
  const rows = Array.isArray(input.declared) ? input.declared : [];
  const declared = (rows.length > 0 ? rows : [{ name: input.defaultName }]).map((row) => {
    const r = (row && typeof row === 'object' ? row : { name: row }) as Record<string, unknown>;
    const name = typeof r.name === 'string' ? r.name.trim() : '';
    const slug = organizationSlug(typeof r.slug === 'string' && r.slug.trim() ? r.slug : name);
    if (!name || !slug) throw invalid('Every declared organization needs a usable name', 'ORGANIZATION_NAME_INVALID');
    return { name, slug, isPrimary: r.isPrimary === true };
  });

  const quotas = (input.entitlements?.quotas ?? {}) as Record<string, unknown>;
  const max = Number(quotas.max_organizations);
  if (quotas.max_organizations == null || !Number.isInteger(max) || max < 1) {
    throw invalid('The plan does not grant a usable max_organizations quota (fail-closed)', 'ORGANIZATION_QUOTA_UNAVAILABLE');
  }
  if (declared.length > max) {
    throw invalid(`${declared.length} organizations declared, the plan allows ${max}`, 'ORGANIZATION_QUOTA_EXCEEDED', {
      declared: declared.length,
      maxOrganizations: max,
    });
  }
  if (new Set(declared.map((o) => o.slug)).size !== declared.length) {
    throw invalid('Two declared organizations share the same slug', 'ORGANIZATION_DUPLICATE');
  }
  const primaries = declared.filter((o) => o.isPrimary).length;
  if (primaries > 1) throw invalid('Only one organization can be primary', 'ORGANIZATION_PRIMARY_AMBIGUOUS');

  const base = deriveOrgAlias(input.tenantId);
  return declared.map((o, i) => {
    const isPrimary = primaries === 0 ? i === 0 : o.isPrimary;
    return { ...o, isPrimary, alias: isPrimary ? base : `${base}-${o.slug}` };
  });
}
