import { createHash, randomBytes } from 'node:crypto';
import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type { EmailSenderPort } from '../../../../core/domain/ports/email-sender.port.js';
import type { AcquisitionRepositoryPort } from '../../domain/acquisition/acquisition-repository.port.js';
import { canTransitionApplication } from '../../domain/acquisition/acquisition-policy.js';
import type { FormSchemaDefinition } from '../../domain/acquisition/acquisition.types.js';
import { validateFormAnswers } from '../../domain/acquisition/form-validation.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import {
  estimate,
  requestView,
} from '../../domain/vertical-workspace/customer-request.js';
import {
  customerMail,
  isCustomerMail,
} from '../../domain/vertical-workspace/customer-mail.js';
import { visibleAnswers } from '../../domain/vertical-workspace/vertical-form.js';
import {
  normalizeSettings,
  type VerticalWorkspaceRepositoryPort,
  WORKSPACE_LOCALES,
} from '../../domain/vertical-workspace/vertical-workspace.js';
import {
  marketPosture,
  publicPosture,
} from '../../domain/vertical-workspace/publication-rules.js';
import type { PgVerticalRequestRepository } from '../../infrastructure/vertical-workspace/pg-vertical-request.repository.js';
import type {
  SaveApplicationAnswersUseCase,
  TransitionApplicationReviewUseCase,
} from '../acquisition/acquisition.use-cases.js';
import type { PublicSubmitApplicationUseCase } from '../acquisition/public-acquire.use-cases.js';

const LINK_DAYS = 365;
const PUBLIC_ACTOR = 'public-acquisition';
const CONSENT = {
  purpose: 'acquisition_processing',
  channel: 'WEB',
  textVersion: 'vertical-request.v1',
} as const;
const WAITING_FOR_CUSTOMER = new Set([
  'INFORMATION_REQUIRED',
  'DOCUMENTS_PENDING',
]);
/** What the team can decide from the vertical space; P10 keeps the transition rules. */
const DECISIONS = [
  'IN_REVIEW',
  'INFORMATION_REQUIRED',
  'QUOTATION_PENDING',
  'APPROVED',
  'REJECTED',
];
const NEEDS_REASON = new Set(['INFORMATION_REQUIRED', 'REJECTED']);
const hash = (token: string) =>
  createHash('sha256').update(token).digest('hex');
const invalid = (message: string, details?: Record<string, unknown>[]) =>
  new DomainError(ErrorCode.VALIDATION_ERROR, message, details);
const notFound = (message: string) =>
  new DomainError(ErrorCode.RESOURCE_NOT_FOUND, message);
const text = (v: unknown, max = 200) =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';
const localeOf = (v: unknown) => WORKSPACE_LOCALES.find((l) => l === v) ?? 'fr';
const url = (hostname: string) =>
  `${hostname.endsWith('.localhost') ? 'http' : 'https'}://${hostname}`;

/** Body of the public calls; every value is untrusted. */
export type PublicRequestInput = Partial<
  Record<
    | 'answers'
    | 'planCode'
    | 'addonCodes'
    | 'currency'
    | 'billingFrequency'
    | 'locale'
    | 'consent'
    | 'honeypot'
    | 'submittedAtMs'
    | 'challengeId'
    | 'challengeToken'
    | 'challengeAnswer',
    unknown
  >
>;

/** From the request of a visitor to the access to its applications, with what really happened. */
export class CustomerRequestService {
  constructor(
    private readonly workspaces: VerticalWorkspaceRepositoryPort,
    private readonly requests: PgVerticalRequestRepository,
    private readonly acquisition: AcquisitionRepositoryPort,
    private readonly audit: AuditEventRepositoryPort,
    private readonly submit: PublicSubmitApplicationUseCase,
    private readonly saveAnswers: SaveApplicationAnswersUseCase,
    private readonly transition: TransitionApplicationReviewUseCase,
    private readonly mail: { sender: EmailSenderPort; siteUrl?: string },
    private readonly now: () => Date = () => new Date(),
  ) {}

  async form(slug: string) {
    const { posture } = await this.vertical(slug);
    const version = await this.publishedVersion(posture.formSlug);
    return { mode: posture.mode, content: version.schemaDefinition };
  }

  async estimate(slug: string, input: PublicRequestInput) {
    const { facts } = await this.vertical(slug);
    return estimate(facts, this.configuration(input));
  }

  async create(slug: string, input: PublicRequestInput) {
    const { workspace, settings, posture, facts } = await this.vertical(slug);
    const version = await this.publishedVersion(posture.formSlug);
    if (input.consent !== true) {
      throw invalid('Le consentement est nécessaire', [
        { code: 'CONSENT_REQUIRED' },
      ]);
    }
    const answers = this.checked(version.schemaDefinition, input.answers);
    const country = text(answers.country, 2) || null;
    const market = country ? marketPosture(settings, facts, country) : posture;
    if (!market.formSlug) {
      throw invalid('Les demandes en ligne ne sont pas ouvertes dans ce pays', [
        { code: 'MARKET_CLOSED', fieldKey: 'country' },
      ]);
    }
    const configuration = text(input.planCode)
      ? this.configuration(input)
      : null;
    const priced = configuration && estimate(facts, configuration);
    const locale = localeOf(input.locale);

    const result = await this.submit.execute({
      publicFormSlug: posture.formSlug!,
      email: text(answers.email, 320),
      displayName: text(answers.contactName) || null,
      companyName: text(answers.companyName) || null,
      answers,
      commercialPlanId:
        configuration &&
        (await this.requests.planId(
          workspace.verticalId,
          configuration.planCode,
        )),
      consents: [
        {
          ...CONSENT,
          decision: 'GRANTED',
          locale,
          decidedAt: this.now().toISOString(),
        },
      ],
      honeypot: text(input.honeypot),
      submittedAtMs:
        typeof input.submittedAtMs === 'number' ? input.submittedAtMs : null,
      challengeId: text(input.challengeId),
      challengeToken: text(input.challengeToken, 2000),
      challengeAnswer: text(input.challengeAnswer),
      metadata: {
        source: 'vertical-request',
        verticalSlug: slug,
        salesMode: market.mode,
        locale,
        // Recorded as shown to the customer. P6 stays the only authority on what is charged.
        ...(configuration ? { configuration, estimate: priced } : {}),
      },
    });
    const token = await this.link(
      result.application.id,
      workspace.id,
      locale,
      PUBLIC_ACTOR,
    );
    const reference = result.application.applicationNumber;
    const emailed = await this.notify('RECEIVED', {
      to: text(answers.email, 320),
      locale,
      slug,
      reference,
      link:
        this.mail.siteUrl && `${this.mail.siteUrl}/${locale}/request/${token}`,
    });
    return { reference, token, emailed };
  }

  async track(token: string) {
    const r = await this.tracked(token);
    const view = requestView(r);
    const waiting =
      WAITING_FOR_CUSTOMER.has(r.applicationStatus) &&
      view.state === 'INFORMATION';
    const [version, answers] = waiting
      ? await Promise.all([
          this.acquisition.getFormVersion(r.formVersionId),
          this.acquisition.listApplicationAnswers(r.applicationId),
        ])
      : [null, []];
    return {
      reference: r.reference,
      verticalSlug: r.verticalSlug,
      locale: r.locale,
      planName: r.planName,
      ...view,
      // The reason is written for the customer only when something is asked of them.
      message: waiting ? r.decisionReason : null,
      correction: version && {
        content: version.schemaDefinition,
        answers: Object.fromEntries(answers.map((a) => [a.fieldKey, a.value])),
      },
      preparation:
        view.state === 'PREPARING' && r.provisioning
          ? { done: r.provisioning.done, total: r.provisioning.total }
          : null,
      subscription: r.subscription && {
        number: r.subscription.number,
        status: r.subscription.status,
      },
      access:
        view.state === 'READY' && r.access
          ? { url: url(r.access.hostname), applications: r.access.applications }
          : null,
    };
  }

  /** The customer answers a request for information. */
  async complete(token: string, rawAnswers: unknown) {
    const r = await this.tracked(token);
    if (!WAITING_FOR_CUSTOMER.has(r.applicationStatus)) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Aucune information n’est attendue',
      );
    }
    const version = await this.acquisition.getFormVersion(r.formVersionId);
    if (!version) throw notFound('Formulaire introuvable');
    await this.saveAnswers.execute({
      actorId: PUBLIC_ACTOR,
      applicationId: r.applicationId,
      answers: this.checked(version.schemaDefinition, rawAnswers),
    });
    await this.transition.execute({
      actorId: PUBLIC_ACTOR,
      applicationId: r.applicationId,
      toStatus: 'INFORMATION_RECEIVED',
    });
  }

  // ── Console ──────────────────────────────────────────────────────────────

  list(verticalId: string) {
    return this.requests.requests(verticalId);
  }

  /** One request with the answers, as the customer read the questions. */
  async detail(verticalId: string, applicationId: string) {
    const application = await this.owned(verticalId, applicationId);
    const [version, answers] = await Promise.all([
      application.formVersionId
        ? this.acquisition.getFormVersion(application.formVersionId)
        : null,
      this.acquisition.listApplicationAnswers(applicationId),
    ]);
    const given = new Map(answers.map((a) => [a.fieldKey, a.value]));
    return {
      id: application.id,
      status: String(application.status),
      reason: application.decisionReason ?? null,
      answers: (version?.schemaDefinition.fields ?? [])
        .filter((f) => given.has(f.key))
        .map((f) => {
          const value = given.get(f.key);
          const label = (v: unknown) =>
            (
              f.options as { value: string; label?: string }[] | undefined
            )?.find((o) => o.value === v)?.label ?? v;
          return {
            key: f.key,
            type: f.type,
            label: f.label ?? f.key,
            value: Array.isArray(value) ? value.map(label) : label(value),
          };
        }),
      decisions: DECISIONS.filter((to) =>
        canTransitionApplication(String(application.status), to),
      ),
    };
  }

  async decide(
    verticalId: string,
    applicationId: string,
    input: { decision?: unknown; reason?: unknown },
    actorId: string,
  ) {
    const application = await this.owned(verticalId, applicationId);
    const decision = DECISIONS.find((d) => d === input.decision);
    const reason = text(input.reason, 1000);
    if (!decision) throw invalid('Décision inconnue');
    if (NEEDS_REASON.has(decision) && reason.length < 5) {
      throw invalid('Écrivez le motif de cette décision');
    }
    await this.transition.execute({
      actorId,
      applicationId,
      toStatus: decision,
      decisionReason: reason || null,
    });
    const answers =
      await this.acquisition.listApplicationAnswers(applicationId);
    const emailed = await this.notify(decision, {
      to: text(answers.find((a) => a.fieldKey === 'email')?.value, 320),
      locale: localeOf(application.metadata?.locale),
      slug: text(application.metadata?.verticalSlug),
      reference: application.applicationNumber,
      message: reason,
    });
    return { ...(await this.detail(verticalId, applicationId)), emailed };
  }

  /** The previous link stops working: useful when it was lost or sent to the wrong person. */
  async renewLink(verticalId: string, applicationId: string, actorId: string) {
    const [application, workspace] = await Promise.all([
      this.owned(verticalId, applicationId),
      this.workspaces.ensure(verticalId, actorId),
    ]);
    if (!workspace) throw notFound('Demande introuvable');
    const locale = localeOf(application.metadata?.locale);
    const token = await this.link(applicationId, workspace.id, locale, actorId);
    await this.audit.create({
      eventType: 'vertical_workspace.request_link_renewed',
      actorId,
      subjectType: 'CUSTOMER_REQUEST',
      subjectId: applicationId,
      verticalId,
      details: { reference: application.applicationNumber },
    });
    return { token, locale };
  }

  // ── Internals ────────────────────────────────────────────────────────────

  /**
   * True only when the mail server accepted the message. A failure never undoes the request or
   * the decision: the screens say whether the customer was written to.
   */
  private async notify(
    kind: string,
    input: {
      to: string;
      locale: (typeof WORKSPACE_LOCALES)[number];
      slug: string;
      reference: string;
      link?: string;
      message?: string;
    },
  ): Promise<boolean> {
    if (!isCustomerMail(kind) || !input.to) return false;
    try {
      const [live] = await this.workspaces.live(input.slug);
      const identity = live?.documents.find((d) => d.kind === 'IDENTITY')
        ?.content as { displayName?: string } | undefined;
      const { sent } = await this.mail.sender.send({
        to: input.to,
        ...customerMail(kind, input.locale, {
          ...input,
          vertical: identity?.displayName ?? 'Okapi Edge',
        }),
      });
      return sent;
    } catch {
      return false;
    }
  }

  /** A request is only reachable from the space of its own vertical. */
  private async owned(verticalId: string, applicationId: string) {
    const application =
      (await this.requests.belongsTo(verticalId, applicationId)) &&
      (await this.acquisition.getApplication(applicationId));
    if (!application) throw notFound('Demande introuvable');
    return application;
  }

  private async tracked(token: string) {
    const found = token ? await this.requests.tracked(hash(token)) : null;
    if (!found) throw notFound('Lien de suivi expiré ou inconnu');
    return found;
  }

  private async vertical(slug: string) {
    const [found] = await this.workspaces.live(slug);
    const has = (kind: string, key?: string) =>
      found?.documents.find((d) => d.kind === kind && (!key || d.key === key));
    const settings = has('SETTINGS');
    if (!found || !settings || !has('IDENTITY') || !has('PAGE', 'home')) {
      throw notFound('Verticale non publiée');
    }
    const facts = await this.workspaces.facts(found.workspace.verticalId);
    return {
      workspace: found.workspace,
      facts,
      settings: normalizeSettings(settings.content),
      posture: publicPosture(normalizeSettings(settings.content), facts)
        .posture,
    };
  }

  private async publishedVersion(formSlug: string | null) {
    const publication =
      formSlug && (await this.acquisition.getFormPublicationBySlug(formSlug));
    const version =
      publication &&
      (await this.acquisition.getFormVersion(publication.formVersionId));
    if (!version) throw notFound('Aucun formulaire en ligne pour cette verticale');
    return version;
  }

  private checked(definition: FormSchemaDefinition, raw: unknown) {
    const answers = visibleAnswers(definition, raw);
    const { valid, issues } = validateFormAnswers(definition, answers);
    if (!valid) {
      throw invalid(
        'Certaines réponses sont à corriger',
        issues.map(({ code, fieldKey }) => ({ code, fieldKey })),
      );
    }
    return answers;
  }

  private configuration(input: PublicRequestInput) {
    return {
      planCode: text(input.planCode),
      addonCodes: Array.isArray(input.addonCodes)
        ? input.addonCodes.slice(0, 30).map((c) => text(c))
        : [],
      currency: text(input.currency, 3) || null,
      billingFrequency: text(input.billingFrequency, 40) || null,
    };
  }

  private async link(
    applicationId: string,
    workspaceId: string,
    locale: string,
    actorId: string,
  ) {
    const token = randomBytes(32).toString('base64url');
    await this.requests.createLink({
      applicationId,
      workspaceId,
      tokenHash: hash(token),
      locale,
      expiresAt: new Date(this.now().getTime() + LINK_DAYS * 86_400_000),
      actorId,
    });
    return token;
  }
}
