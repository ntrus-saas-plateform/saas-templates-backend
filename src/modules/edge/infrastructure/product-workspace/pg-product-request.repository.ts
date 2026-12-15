import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import type { RequestFacts } from '../../domain/product-workspace/customer-request.js';
import type { Json } from '../../domain/product-workspace/product-workspace.js';

export type ProductFormRow = {
  id: string;
  code: string;
  name: string;
  productCode: string;
  versionId: string;
  versionNumber: number;
  versionStatus: string;
  content: Json;
  updatedAt: Date;
  publication: {
    id: string;
    publicSlug: string;
    status: string;
    versionNumber: number;
    publishedAt: Date;
  } | null;
};
export type RequestRow = {
  id: string;
  reference: string;
  status: string;
  companyName: string | null;
  contactName: string | null;
  email: string;
  planName: string | null;
  submittedAt: Date | null;
  updatedAt: Date;
};
export type TrackedRequest = RequestFacts & {
  applicationId: string;
  reference: string;
  formVersionId: string;
  locale: string;
  productSlug: string;
  planName: string | null;
};

const date = (v: unknown) => (v ? new Date(v as string) : null);

/** Reads across P10 (requests), P5 (subscriptions) and P7 (provisioning); writes only its own links. */
export class PgProductRequestRepository {
  constructor(private readonly pool: () => Pool) {}

  async products(verticalId: string): Promise<{ id: string; code: string }[]> {
    const r = await this.pool().query(
      `SELECT id, code FROM edge_products WHERE vertical_id = $1
        ORDER BY (lifecycle_status = 'PUBLISHED' AND commercial_availability = 'AVAILABLE') DESC, created_at`,
      [verticalId],
    );
    return r.rows;
  }

  async planId(verticalId: string, code: string): Promise<string | null> {
    const r = await this.pool().query(
      `SELECT p.id FROM edge_commercial_plans p LEFT JOIN edge_products q ON q.id = p.product_id
        WHERE p.code = $2 AND p.status = 'PUBLISHED' AND (p.vertical_id = $1 OR q.vertical_id = $1)`,
      [verticalId, code],
    );
    return r.rows[0]?.id ?? null;
  }

  /** Latest version of each form of the product, with what is online. */
  async forms(verticalId: string, formId?: string): Promise<ProductFormRow[]> {
    const r = await this.pool().query(
      `SELECT s.id, s.code, s.name, p.code AS product_code, v.id AS version_id, v.version_number,
              v.status AS version_status, v.schema_definition, v.created_at, pub.publication
         FROM edge_p10_form_schemas s
         JOIN edge_products p ON p.id = s.product_id AND p.vertical_id = $1
         JOIN LATERAL (SELECT * FROM edge_p10_form_versions q WHERE q.form_schema_id = s.id
                        ORDER BY q.version_number DESC LIMIT 1) v ON TRUE
         LEFT JOIN LATERAL (
           SELECT jsonb_build_object('id', f.id, 'publicSlug', f.public_slug, 'status', f.status,
                    'versionNumber', fv.version_number, 'publishedAt', f.published_at) AS publication
             FROM edge_p10_form_publications f JOIN edge_p10_form_versions fv ON fv.id = f.form_version_id
            WHERE f.form_schema_id = s.id AND f.status <> 'RETIRED'
            ORDER BY f.published_at DESC LIMIT 1) pub ON TRUE
        WHERE s.status <> 'ARCHIVED' AND ($2::uuid IS NULL OR s.id = $2)
          AND s.metadata->>'editor' = 'product-space'
        ORDER BY s.created_at`,
      [verticalId, formId ?? null],
    );
    return r.rows.map((x) => ({
      id: x.id,
      code: x.code,
      name: x.name,
      productCode: x.product_code,
      versionId: x.version_id,
      versionNumber: Number(x.version_number),
      versionStatus: x.version_status,
      content: x.schema_definition,
      updatedAt: new Date(x.created_at),
      publication: x.publication && {
        ...x.publication,
        publishedAt: new Date(x.publication.publishedAt),
      },
    }));
  }

  async requests(verticalId: string): Promise<RequestRow[]> {
    const r = await this.pool().query(
      `SELECT a.id, a.application_number, a.status, a.submitted_at, a.updated_at,
              pr.email_normalized, pr.company_name, pr.display_name, pl.name AS plan_name
         FROM edge_p10_applications a
         JOIN edge_products p ON p.id = a.product_id AND p.vertical_id = $1
         JOIN edge_p10_prospects pr ON pr.id = a.prospect_id
         LEFT JOIN edge_commercial_plans pl ON pl.id = a.commercial_plan_id
        WHERE a.status <> 'DRAFT'
        ORDER BY a.submitted_at DESC NULLS LAST LIMIT 200`,
      [verticalId],
    );
    return r.rows.map((x) => ({
      id: x.id,
      reference: x.application_number,
      status: x.status,
      companyName: x.company_name,
      contactName: x.display_name,
      email: x.email_normalized,
      planName: x.plan_name,
      submittedAt: date(x.submitted_at),
      updatedAt: new Date(x.updated_at),
    }));
  }

  async belongsTo(verticalId: string, applicationId: string): Promise<boolean> {
    const r = await this.pool().query(
      `SELECT 1 FROM edge_p10_applications a JOIN edge_products p ON p.id = a.product_id
        WHERE a.id = $2 AND p.vertical_id = $1`,
      [verticalId, applicationId],
    );
    return r.rowCount === 1;
  }

  /** A new link replaces the previous ones of the same request. */
  async createLink(input: {
    applicationId: string;
    workspaceId: string;
    tokenHash: string;
    locale: string;
    expiresAt: Date;
    actorId: string;
  }): Promise<void> {
    await this.pool().query(
      `WITH old AS (UPDATE edge_customer_request_links SET revoked_at = NOW()
                     WHERE application_id = $2 AND revoked_at IS NULL)
       INSERT INTO edge_customer_request_links
         (id, application_id, workspace_id, token_hash, locale, expires_at, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        randomUUID(),
        input.applicationId,
        input.workspaceId,
        input.tokenHash,
        input.locale,
        input.expiresAt,
        input.actorId,
      ],
    );
  }

  async tracked(tokenHash: string): Promise<TrackedRequest | null> {
    const r = await this.pool().query(
      `SELECT a.id, a.application_number, a.status, a.submitted_at, a.decided_at, a.decision_reason,
              a.form_version_id, l.locale, w.public_slug, pl.name AS plan_name,
              s.subscription_number, s.status AS subscription_status, s.start_at,
              run.status AS run_status, run.completed_at, run.stages,
              d.hostname,
              (SELECT coalesce(jsonb_agg(jsonb_build_object('name', e.name, 'kind', e.application_kind) ORDER BY e.name), '[]')
                 FROM edge_p7_experience_applications e
                WHERE e.product_id = run.product_id AND e.application_status = 'PUBLISHED') AS applications
         FROM edge_customer_request_links l
         JOIN edge_p10_applications a ON a.id = l.application_id
         JOIN edge_product_workspaces w ON w.id = l.workspace_id
         LEFT JOIN edge_commercial_plans pl ON pl.id = a.commercial_plan_id
         LEFT JOIN LATERAL (SELECT * FROM edge_p10_subscription_handoffs q
                WHERE q.application_id = a.id AND q.subscription_ref IS NOT NULL
                ORDER BY q.created_at DESC LIMIT 1) h ON TRUE
         LEFT JOIN edge_subscriptions s ON s.id::text = h.subscription_ref
         LEFT JOIN LATERAL (SELECT * FROM edge_p7_tenant_provisioning_runs q
                WHERE q.subscription_id = s.id ORDER BY q.created_at DESC LIMIT 1) run ON TRUE
         LEFT JOIN LATERAL (SELECT * FROM edge_p7_tenant_domains t
                WHERE t.product_tenant_id = run.product_tenant_id AND t.status = 'ACTIVE'
                ORDER BY t.is_primary DESC LIMIT 1) d ON TRUE
        WHERE l.token_hash = $1 AND l.revoked_at IS NULL AND l.expires_at > NOW()`,
      [tokenHash],
    );
    const x = r.rows[0];
    if (!x) return null;
    const stages = Object.values(
      (x.stages ?? {}) as Record<string, { status?: string }>,
    );
    return {
      applicationId: x.id,
      reference: x.application_number,
      applicationStatus: x.status,
      submittedAt: date(x.submitted_at),
      decidedAt: date(x.decided_at),
      decisionReason: x.decision_reason,
      formVersionId: x.form_version_id,
      locale: x.locale,
      productSlug: x.public_slug,
      planName: x.plan_name,
      subscription: x.subscription_number
        ? {
            number: x.subscription_number,
            status: x.subscription_status,
            startAt: date(x.start_at),
          }
        : null,
      provisioning: x.run_status
        ? {
            status: x.run_status,
            completedAt: date(x.completed_at),
            done: stages.filter((s) => s.status === 'DONE').length,
            total: stages.length,
          }
        : null,
      access: x.hostname
        ? { hostname: x.hostname, applications: x.applications }
        : null,
    };
  }
}
