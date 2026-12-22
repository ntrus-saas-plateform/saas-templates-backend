import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';

export enum SitePublicationStatus {
  DRAFT = 'draft',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

const SITE_STATUS_TRANSITIONS: Record<SitePublicationStatus, readonly SitePublicationStatus[]> = {
  [SitePublicationStatus.DRAFT]: [
    SitePublicationStatus.IN_REVIEW,
    SitePublicationStatus.ARCHIVED,
  ],
  [SitePublicationStatus.IN_REVIEW]: [
    SitePublicationStatus.APPROVED,
    SitePublicationStatus.DRAFT,
    SitePublicationStatus.ARCHIVED,
  ],
  [SitePublicationStatus.APPROVED]: [
    SitePublicationStatus.PUBLISHED,
    SitePublicationStatus.DRAFT,
    SitePublicationStatus.ARCHIVED,
  ],
  [SitePublicationStatus.PUBLISHED]: [
    SitePublicationStatus.ARCHIVED,
    SitePublicationStatus.IN_REVIEW,
  ],
  [SitePublicationStatus.ARCHIVED]: [SitePublicationStatus.DRAFT],
};

export function assertSiteStatusTransition(
  from: SitePublicationStatus | string,
  to: SitePublicationStatus | string,
): void {
  const current = from as SitePublicationStatus;
  const next = to as SitePublicationStatus;
  const allowed = SITE_STATUS_TRANSITIONS[current] ?? [];
  if (!allowed.includes(next)) {
    throw new DomainError(
      ErrorCode.CONFLICT,
      `Illegal site publication status transition ${from} → ${to}`,
      [{ from, to, allowed }],
    );
  }
}

export type SiteEntityType =
  | 'settings'
  | 'nav'
  | 'page'
  | 'vertical'
  | 'industry'
  | 'segment'
  | 'solution'
  | 'capability'
  | 'resource_category'
  | 'resource'
  | 'plan_presentation'
  | 'pricing_copy'
  | 'media';
