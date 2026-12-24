import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import {
  type CatalogFacts,
  type DocumentVersion,
  emptyPage,
  type Json,
  type LiveDocument,
  type LiveVersion,
  type MediaPatch,
  type NewMedia,
  type NewVersion,
  type PageContent,
  PLATFORM_IDENTITY,
  PLATFORM_SETTINGS,
  type VerticalWorkspace,
  type VerticalWorkspaceRepositoryPort,
  type WorkspaceDocument,
  type WorkspaceMedia,
} from '../../domain/vertical-workspace/vertical-workspace.js';

type Row = Record<string, unknown>;
const date = (v: unknown) => (v ? new Date(v as string) : null);
const str = (v: unknown) => (v === null || v === undefined ? null : String(v));

/** Amounts in force in the published price books: the only prices the site may show. */
const officialPrices = (
  type: 'PLAN' | 'ADDON',
  id: string,
) => `(SELECT coalesce(jsonb_agg(jsonb_build_object('currency', e.currency,
                   'amount', e.amount::text, 'billingFrequency', e.billing_frequency) ORDER BY e.currency, e.amount), '[]')
                 FROM edge_price_book_entries e JOIN edge_price_books b ON b.id = e.price_book_id
                WHERE e.commercial_item_type = '${type}' AND e.commercial_item_id = ${id} AND b.status = 'PUBLISHED'
                  AND (e.effective_from IS NULL OR e.effective_from <= NOW())
                  AND (e.effective_until IS NULL OR e.effective_until > NOW())
                  AND (b.effective_from IS NULL OR b.effective_from <= NOW())
                  AND (b.effective_until IS NULL OR b.effective_until > NOW()))`;

const WORKSPACE = `w.id, w.vertical_id, v.code AS vertical_code, v.display_name, w.public_slug, w.status`;
const toWorkspace = (r: Row): VerticalWorkspace => ({
  id: String(r.id),
  verticalId: String(r.vertical_id),
  verticalCode: String(r.vertical_code),
  verticalName: String(r.display_name),
  publicSlug: String(r.public_slug),
  status: r.status as VerticalWorkspace['status'],
});
const toLive = (v: unknown): LiveVersion | null => {
  const r = v as Row | null;
  return r
    ? {
        versionNumber: Number(r.version_number),
        effectiveFrom: date(r.effective_from)!,
        sourceRevision: Number(r.source_revision),
      }
    : null;
};
const toDocument = (r: Row): WorkspaceDocument => ({
  id: String(r.id),
  workspaceId: String(r.workspace_id),
  kind: r.kind as WorkspaceDocument['kind'],
  key: String(r.doc_key),
  content: r.content as Json,
  revision: Number(r.revision),
  status: r.status as WorkspaceDocument['status'],
  submittedBy: str(r.submitted_by),
  approvedBy: str(r.approved_by),
  reviewNote: str(r.review_note),
  updatedBy: String(r.updated_by),
  updatedAt: date(r.updated_at)!,
  live: toLive(r.live),
  scheduled: toLive(r.scheduled),
});
const toVersion = (r: Row): DocumentVersion => ({
  id: String(r.id),
  versionNumber: Number(r.version_number),
  sourceRevision: Number(r.source_revision),
  content: r.content as Json,
  effectiveFrom: date(r.effective_from)!,
  publishedBy: String(r.published_by),
  approvedBy: str(r.approved_by),
  restoredFrom: r.restored_from === null ? null : Number(r.restored_from),
  withdrawnAt: date(r.withdrawn_at),
  createdAt: date(r.created_at)!,
});
const toMedia = (r: Row): WorkspaceMedia => ({
  id: String(r.id),
  code: String(r.code),
  url: String(r.url),
  mimeType: str(r.mime_type),
  alt: (r.alt as WorkspaceMedia['alt']) ?? {},
  origin: (r.origin as WorkspaceMedia['origin']) ?? null,
  verified: r.verified === true,
  rights: str((r.rights as Json | null)?.statement),
  updatedAt: date(r.updated_at)!,
});
const isUnique = (e: unknown) => (e as { code?: string })?.code === '23505';
const uuidOrNull = (v: string) => (/^[0-9a-f-]{36}$/i.test(v) ? v : null);

/** Version in effect now (`live`) or next to come (`scheduled`) of document `d`. */
const versionOf = (which: 'live' | 'scheduled') => `
  (SELECT to_jsonb(x) FROM (
     SELECT version_number, effective_from, source_revision FROM edge_vertical_workspace_versions
      WHERE document_id = d.id AND withdrawn_at IS NULL
        AND effective_from ${which === 'live' ? '<=' : '>'} NOW()
      ORDER BY version_number DESC LIMIT 1) x) AS ${which}`;

export class PgVerticalWorkspaceRepository implements VerticalWorkspaceRepositoryPort {
  constructor(private readonly pool: () => Pool) {}

  async ensure(verticalId: string, actorId: string) {
    const read = () =>
      this.pool().query(
        `SELECT ${WORKSPACE} FROM edge_vertical_workspaces w
           JOIN edge_verticals v ON v.id = w.vertical_id WHERE w.vertical_id = $1`,
        [verticalId],
      );
    const found = await read();
    if (found.rows[0]) return toWorkspace(found.rows[0]);
    const vertical = await this.pool().query(
      `SELECT display_name FROM edge_verticals WHERE id = $1`,
      [verticalId],
    );
    if (!vertical.rows[0]) return null;
    const identity = {
      displayName: String(vertical.rows[0].display_name),
      tagline: {},
      summary: {},
      ...PLATFORM_IDENTITY,
    };
    // One statement: the workspace never exists without its three base documents.
    await this.pool().query(
      `WITH w AS (
         INSERT INTO edge_vertical_workspaces (id, vertical_id, public_slug, created_by, updated_by)
         SELECT $1, v.id, trim(both '-' from regexp_replace(lower(v.slug), '[^a-z0-9]+', '-', 'g')), $3, $3
           FROM edge_verticals v WHERE v.id = $2
         ON CONFLICT (vertical_id) DO NOTHING RETURNING id
       )
       INSERT INTO edge_vertical_workspace_documents (id, workspace_id, kind, doc_key, content, created_by, updated_by)
       SELECT gen_random_uuid(), w.id, b.kind, b.doc_key, b.content::jsonb, $3, $3
         FROM w, (VALUES ('IDENTITY','identity',$4), ('SETTINGS','settings',$5), ('PAGE','home',$6))
           AS b(kind, doc_key, content)`,
      [
        randomUUID(),
        verticalId,
        actorId,
        JSON.stringify(identity),
        JSON.stringify(PLATFORM_SETTINGS),
        JSON.stringify(emptyPage()),
      ],
    );
    return toWorkspace((await read()).rows[0]);
  }

  async list() {
    // Verticals without a workspace yet are listed too: theirs is created on first opening.
    const r = await this.pool().query(
      `SELECT v.id AS vertical_id, v.code AS vertical_code, v.display_name,
              COALESCE(w.id::text, '') AS id, COALESCE(w.public_slug, v.slug) AS public_slug,
              COALESCE(w.status, 'ACTIVE') AS status,
              (SELECT count(*) FROM edge_vertical_workspace_documents d
                WHERE d.workspace_id = w.id AND d.kind = 'PAGE' AND EXISTS (
                  SELECT 1 FROM edge_vertical_workspace_versions x WHERE x.document_id = d.id
                     AND x.withdrawn_at IS NULL AND x.effective_from <= NOW())) AS live_pages,
              (SELECT count(*) FROM edge_vertical_workspace_documents d
                WHERE d.workspace_id = w.id AND d.status = 'IN_REVIEW' AND d.archived_at IS NULL) AS pending
         FROM edge_verticals v LEFT JOIN edge_vertical_workspaces w ON w.vertical_id = v.id
        ORDER BY v.display_name`,
    );
    return r.rows.map((x) => ({
      ...toWorkspace(x),
      livePages: Number(x.live_pages),
      pendingReview: Number(x.pending),
    }));
  }

  async updateWorkspace(
    id: string,
    patch: { publicSlug?: string; status?: string },
    actorId: string,
  ) {
    try {
      await this.pool().query(
        `UPDATE edge_vertical_workspaces SET public_slug = COALESCE($2, public_slug),
                status = COALESCE($3, status), updated_by = $4, updated_at = NOW() WHERE id = $1`,
        [id, patch.publicSlug ?? null, patch.status ?? null, actorId],
      );
      return true;
    } catch (e) {
      if (isUnique(e)) return false;
      throw e;
    }
  }

  async documents(workspaceId: string) {
    const r = await this.pool().query(
      `SELECT d.*, ${versionOf('live')}, ${versionOf('scheduled')}
         FROM edge_vertical_workspace_documents d
        WHERE d.workspace_id = $1 AND d.archived_at IS NULL
        ORDER BY d.kind, (d.doc_key <> 'home'), (d.content->>'navOrder')::int NULLS FIRST, d.doc_key`,
      [workspaceId],
    );
    return r.rows.map(toDocument);
  }

  async createPage(
    workspaceId: string,
    key: string,
    content: PageContent,
    actorId: string,
  ) {
    const r = await this.pool().query(
      `INSERT INTO edge_vertical_workspace_documents AS d
         (id, workspace_id, kind, doc_key, content, created_by, updated_by)
       VALUES ($1, $2, 'PAGE', $3, $4, $5, $5)
       ON CONFLICT (workspace_id, kind, doc_key) DO UPDATE
         SET content = EXCLUDED.content, revision = d.revision + 1, status = 'DRAFT', archived_at = NULL,
             updated_by = EXCLUDED.updated_by, updated_at = NOW()
         WHERE d.archived_at IS NOT NULL
       RETURNING id`,
      [randomUUID(), workspaceId, key, JSON.stringify(content), actorId],
    );
    return r.rows[0] ? String(r.rows[0].id) : null;
  }

  async saveDraft(
    id: string,
    revision: number,
    content: Json,
    actorId: string,
  ) {
    const r = await this.pool().query(
      `UPDATE edge_vertical_workspace_documents
          SET content = $3, revision = revision + 1, status = 'DRAFT', submitted_by = NULL,
              approved_by = NULL, updated_by = $4, updated_at = NOW()
        WHERE id = $1 AND revision = $2 AND archived_at IS NULL`,
      [id, revision, JSON.stringify(content), actorId],
    );
    return r.rowCount === 1;
  }

  async transition(
    id: string,
    input: {
      revision: number;
      from: string;
      to: string;
      note: string | null;
      actorId: string;
    },
  ) {
    const r = await this.pool().query(
      `UPDATE edge_vertical_workspace_documents
          SET status = $4::varchar, review_note = $5, updated_at = NOW(),
              submitted_by = CASE WHEN $4::varchar = 'IN_REVIEW' THEN $6 ELSE submitted_by END,
              approved_by = CASE WHEN $4::varchar = 'APPROVED' THEN $6 ELSE NULL END
        WHERE id = $1 AND revision = $2 AND status = $3 AND archived_at IS NULL`,
      [id, input.revision, input.from, input.to, input.note, input.actorId],
    );
    return r.rowCount === 1;
  }

  async archivePage(id: string, actorId: string) {
    await this.pool().query(
      `UPDATE edge_vertical_workspace_documents
          SET archived_at = NOW(), updated_by = $2, updated_at = NOW() WHERE id = $1`,
      [id, actorId],
    );
  }

  async publish(id: string, input: NewVersion) {
    const client = await this.pool().connect();
    try {
      await client.query('BEGIN');
      const doc = await client.query(
        `SELECT revision, status FROM edge_vertical_workspace_documents WHERE id = $1 FOR UPDATE`,
        [id],
      );
      const { revision, status } = doc.rows[0] ?? {};
      const current =
        Number(revision) === input.sourceRevision && status === 'APPROVED';
      if (input.restoredFrom === null && !current) {
        await client.query('ROLLBACK');
        return null;
      }
      // The new version also replaces anything that was planned for later.
      await client.query(
        `UPDATE edge_vertical_workspace_versions SET withdrawn_at = NOW(), withdrawn_by = $2
          WHERE document_id = $1 AND withdrawn_at IS NULL AND effective_from > NOW()`,
        [id, input.actorId],
      );
      const r = await client.query(
        `INSERT INTO edge_vertical_workspace_versions
           (id, document_id, version_number, source_revision, content, effective_from, published_by, approved_by, restored_from)
         SELECT $2, $1, COALESCE(max(version_number), 0) + 1, $3, $4, COALESCE($5::timestamptz, NOW()), $6, $7, $8
           FROM edge_vertical_workspace_versions WHERE document_id = $1 RETURNING *`,
        [
          id,
          randomUUID(),
          input.sourceRevision,
          JSON.stringify(input.content),
          input.effectiveFrom,
          input.actorId,
          input.approvedBy,
          input.restoredFrom,
        ],
      );
      await client.query('COMMIT');
      return toVersion(r.rows[0]);
    } catch (e) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw e;
    } finally {
      client.release();
    }
  }

  async withdraw(id: string, actorId: string, scheduledOnly: boolean) {
    const r = await this.pool().query(
      `UPDATE edge_vertical_workspace_versions SET withdrawn_at = NOW(), withdrawn_by = $2
        WHERE document_id = $1 AND withdrawn_at IS NULL AND (NOT $3 OR effective_from > NOW())`,
      [id, actorId, scheduledOnly],
    );
    return r.rowCount ?? 0;
  }

  async versions(id: string) {
    const r = await this.pool().query(
      `SELECT * FROM edge_vertical_workspace_versions WHERE document_id = $1
        ORDER BY version_number DESC LIMIT 50`,
      [id],
    );
    return r.rows.map(toVersion);
  }

  async media(verticalId: string) {
    const r = await this.pool().query(
      `SELECT * FROM edge_site_media WHERE vertical_id = $1 AND publication_status <> 'archived'
        ORDER BY created_at DESC LIMIT 500`,
      [verticalId],
    );
    return r.rows.map(toMedia);
  }

  async addMedia(verticalId: string, m: NewMedia, actorId: string) {
    const r = await this.pool().query(
      `INSERT INTO edge_site_media
         (id, code, url, storage_key, mime_type, alt, origin, rights, verified, vertical_id, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE, $9, $10)
       ON CONFLICT (code) DO NOTHING RETURNING *`,
      [
        randomUUID(),
        m.code,
        m.url,
        m.storageKey,
        m.mimeType,
        JSON.stringify(m.alt),
        m.origin,
        JSON.stringify(m.rights ? { statement: m.rights } : {}),
        verticalId,
        uuidOrNull(actorId),
      ],
    );
    return r.rows[0] ? toMedia(r.rows[0]) : null;
  }

  async updateMedia(
    verticalId: string,
    id: string,
    p: MediaPatch,
    actorId: string,
  ) {
    const r = await this.pool().query(
      `UPDATE edge_site_media
          SET alt = COALESCE($3::jsonb, alt), origin = COALESCE($4, origin),
              rights = COALESCE($5::jsonb, rights), verified = COALESCE($6, verified),
              updated_by = $7, updated_at = NOW()
        WHERE id = $1 AND vertical_id = $2 RETURNING *`,
      [
        id,
        verticalId,
        p.alt ? JSON.stringify(p.alt) : null,
        p.origin ?? null,
        p.rights === undefined
          ? null
          : JSON.stringify(p.rights ? { statement: p.rights } : {}),
        p.verified ?? null,
        uuidOrNull(actorId),
      ],
    );
    return r.rows[0] ? toMedia(r.rows[0]) : null;
  }

  async archiveMedia(verticalId: string, id: string, actorId: string) {
    const r = await this.pool().query(
      `UPDATE edge_site_media SET publication_status = 'archived', verified = FALSE,
              updated_by = $3, updated_at = NOW()
        WHERE id = $1 AND vertical_id = $2 AND publication_status <> 'archived'`,
      [id, verticalId, uuidOrNull(actorId)],
    );
    return r.rowCount === 1;
  }

  async facts(verticalId: string): Promise<CatalogFacts> {
    const r = await this.pool().query(
      `WITH prod AS (SELECT * FROM edge_verticals WHERE id = $1)
       SELECT
        (SELECT coalesce(jsonb_agg(jsonb_build_object('code', code, 'name', name,
            'lifecycle', lifecycle_status, 'availability', commercial_availability) ORDER BY name), '[]')
           FROM prod) AS verticals,
        (SELECT coalesce(jsonb_agg(jsonb_build_object('code', a.code, 'name', a.name,
            'kind', a.application_kind, 'description', a.description) ORDER BY a.name), '[]')
           FROM edge_p7_experience_applications a JOIN prod ON prod.id = a.vertical_id
          WHERE a.application_status = 'PUBLISHED') AS applications,
        (SELECT coalesce(jsonb_agg(x.plan ORDER BY x.name), '[]') FROM (
           SELECT p.name, jsonb_build_object('code', p.code, 'name', coalesce(pp.title, p.name),
              'summary', coalesce(pp.summary, p.description), 'tier', p.plan_tier,
              'priceMode', coalesce(pp.price_display_mode, 'INDICATIVE'),
              'features', CASE WHEN jsonb_typeof(to_jsonb(pp.features_display)) = 'array'
                               THEN to_jsonb(pp.features_display) ELSE '[]'::jsonb END,
              'prices', ${officialPrices('PLAN', 'p.id')}) AS plan
             FROM edge_commercial_plans p
             LEFT JOIN LATERAL (SELECT * FROM edge_p10_plan_presentations q
                WHERE q.commercial_plan_id = p.id AND q.status = 'PUBLISHED'
                ORDER BY q.updated_at DESC LIMIT 1) pp ON TRUE
            WHERE p.status = 'PUBLISHED'
              AND (p.vertical_id = $1 OR p.vertical_id IN (SELECT id FROM prod))
              AND (p.effective_from IS NULL OR p.effective_from <= NOW())
              AND (p.effective_until IS NULL OR p.effective_until > NOW())) x) AS plans,
        (SELECT coalesce(jsonb_agg(jsonb_build_object('code', a.code, 'name', a.name, 'description', a.description,
              'plans', (SELECT coalesce(jsonb_agg(jsonb_build_object('code', lp.code, 'compatibility', l.compatibility)), '[]')
                          FROM edge_commercial_addon_plan_links l JOIN edge_commercial_plans lp ON lp.id = l.plan_id
                         WHERE l.addon_id = a.id),
              'prices', ${officialPrices('ADDON', 'a.id')}) ORDER BY a.name), '[]')
           FROM edge_commercial_addons a JOIN prod ON prod.id = a.vertical_id
          WHERE a.status = 'PUBLISHED') AS addons,
        (SELECT coalesce(jsonb_agg(jsonb_build_object('slug', f.public_slug, 'name', s.name)
            ORDER BY f.published_at DESC), '[]')
           FROM edge_p10_form_publications f JOIN edge_p10_form_schemas s ON s.id = f.form_schema_id
           JOIN prod ON prod.id = s.vertical_id
          WHERE f.status = 'ACTIVE' AND f.channel = 'PUBLIC_WEB'
            AND (f.expires_at IS NULL OR f.expires_at > NOW())) AS forms`,
      [verticalId],
    );
    const { verticals, applications, plans, addons, forms } = r
      .rows[0] as CatalogFacts;
    return { verticals, applications, plans, addons, forms };
  }

  async createPreview(
    workspaceId: string,
    tokenHash: string,
    expiresAt: Date,
    actorId: string,
  ) {
    await this.pool().query(
      `WITH gone AS (DELETE FROM edge_vertical_workspace_previews WHERE expires_at < NOW())
       INSERT INTO edge_vertical_workspace_previews (id, workspace_id, token_hash, expires_at, created_by)
       VALUES ($1, $2, $3, $4, $5)`,
      [randomUUID(), workspaceId, tokenHash, expiresAt, actorId],
    );
  }

  async previewWorkspace(tokenHash: string) {
    const r = await this.pool().query(
      `SELECT ${WORKSPACE} FROM edge_vertical_workspace_previews p
         JOIN edge_vertical_workspaces w ON w.id = p.workspace_id
         JOIN edge_verticals v ON v.id = w.vertical_id
        WHERE p.token_hash = $1 AND p.expires_at > NOW()`,
      [tokenHash],
    );
    return r.rows[0] ? toWorkspace(r.rows[0]) : null;
  }

  /** Without a slug, the pages come without their sections: a list does not show them, and they weigh megabytes. */
  async live(slug?: string) {
    const r = await this.pool().query(
      `SELECT ${WORKSPACE}, jsonb_agg(jsonb_build_object('kind', d.kind, 'key', d.doc_key,
                'content', CASE WHEN $1::text IS NULL AND d.kind = 'PAGE'
                                THEN x.content || '{"sections":[]}'::jsonb ELSE x.content END,
                'versionNumber', x.version_number, 'publishedAt', x.effective_from)) AS docs
         FROM edge_vertical_workspaces w
         JOIN edge_verticals v ON v.id = w.vertical_id AND v.status = 'ACTIVE'
         JOIN edge_vertical_workspace_documents d ON d.workspace_id = w.id AND d.archived_at IS NULL
         JOIN LATERAL (SELECT * FROM edge_vertical_workspace_versions q
                WHERE q.document_id = d.id AND q.withdrawn_at IS NULL AND q.effective_from <= NOW()
                ORDER BY q.version_number DESC LIMIT 1) x ON TRUE
        WHERE w.status = 'ACTIVE' AND ($1::text IS NULL OR w.public_slug = $1)
        GROUP BY w.id, v.id ORDER BY v.display_name`,
      [slug ?? null],
    );
    return r.rows.map((x) => ({
      workspace: toWorkspace(x),
      documents: (x.docs as LiveDocument[]).map((d) => ({
        ...d,
        publishedAt: new Date(d.publishedAt),
      })),
    }));
  }
}
