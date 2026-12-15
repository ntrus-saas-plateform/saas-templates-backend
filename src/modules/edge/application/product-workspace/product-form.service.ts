import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import {
  normalizeProductForm,
  productFormIssues,
  starterForm,
} from '../../domain/product-workspace/product-form.js';
import {
  assertKey,
  normalizeSettings,
  type ProductWorkspaceRepositoryPort,
} from '../../domain/product-workspace/product-workspace.js';
import type {
  PgProductRequestRepository,
  ProductFormRow,
} from '../../infrastructure/product-workspace/pg-product-request.repository.js';
import type {
  CreateFormSchemaUseCase,
  CreateFormVersionUseCase,
  PublishFormVersionUseCase,
  UpdateFormPublicationUseCase,
} from '../acquisition/acquisition.use-cases.js';

const conflict = (message: string) =>
  new DomainError(ErrorCode.CONFLICT, message);
const STALE =
  'Ce formulaire a changé entre-temps : rechargez la page avant de continuer';

/** Edits the request forms of one product. P10 remains the owner of schemas, versions and publications. */
export class ProductFormService {
  constructor(
    private readonly workspaces: ProductWorkspaceRepositoryPort,
    private readonly requests: PgProductRequestRepository,
    private readonly audit: AuditEventRepositoryPort,
    private readonly p10: {
      createSchema: CreateFormSchemaUseCase;
      createVersion: CreateFormVersionUseCase;
      publish: PublishFormVersionUseCase;
      updatePublication: UpdateFormPublicationUseCase;
    },
  ) {}

  async list(verticalId: string, actorId: string) {
    const [locale, forms] = await Promise.all([
      this.defaultLocale(verticalId, actorId),
      this.requests.forms(verticalId),
    ]);
    return forms.map((f) => {
      const content = normalizeProductForm(f.content);
      return { ...f, content, issues: productFormIssues(content, locale) };
    });
  }

  async create(
    verticalId: string,
    input: { key?: unknown; name?: unknown },
    actorId: string,
  ) {
    const workspace = await this.workspace(verticalId, actorId);
    const key = assertKey(input.key, 'Identifiant du formulaire');
    const name =
      typeof input.name === 'string' ? input.name.trim().slice(0, 120) : '';
    if (name.length < 2) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Nom du formulaire manquant',
      );
    }
    const [product] = await this.requests.products(verticalId);
    if (!product)
      throw conflict(
        'Créez d’abord le produit technique de ce vertical au catalogue',
      );
    const code = `${workspace.publicSlug}-${key}`.slice(0, 100);
    if ((await this.requests.forms(verticalId)).some((f) => f.code === code)) {
      throw conflict('Un formulaire porte déjà cet identifiant');
    }
    const schema = await this.p10.createSchema.execute({
      actorId,
      code,
      name,
      productId: product.id,
      metadata: { editor: 'product-space' },
    });
    await this.p10.createVersion.execute({
      actorId,
      formSchemaId: schema.id,
      versionNumber: 1,
      schemaDefinition: starterForm(),
    });
    await this.record('form_created', verticalId, schema.id, actorId, { code });
    return { id: schema.id };
  }

  /** Every save is a new draft version: nothing is overwritten, two editors cannot collide silently. */
  async save(
    verticalId: string,
    formId: string,
    input: { versionNumber?: unknown; content?: unknown },
    actorId: string,
  ) {
    const form = await this.find(verticalId, formId, input.versionNumber);
    const content = normalizeProductForm(input.content);
    if (
      JSON.stringify(content) ===
      JSON.stringify(normalizeProductForm(form.content))
    )
      return;
    const versionNumber = form.versionNumber + 1;
    await this.p10.createVersion.execute({
      actorId,
      formSchemaId: form.id,
      versionNumber,
      schemaDefinition: content,
    });
    await this.record('form_saved', verticalId, form.id, actorId, {
      code: form.code,
      version: versionNumber,
    });
  }

  async publish(
    verticalId: string,
    formId: string,
    versionNumber: unknown,
    actorId: string,
  ) {
    const form = await this.find(verticalId, formId, versionNumber);
    const published = form.versionStatus === 'PUBLISHED';
    if (published && form.publication?.status === 'ACTIVE') {
      throw conflict('Cette version est déjà en ligne');
    }
    if (published && form.publication) {
      await this.p10.updatePublication.execute({
        actorId,
        id: form.publication.id,
        status: 'ACTIVE',
      });
    } else {
      const locale = await this.defaultLocale(verticalId, actorId);
      const issues = productFormIssues(
        normalizeProductForm(form.content),
        locale,
      );
      if (issues.length) {
        throw conflict(
          `${issues.length} point(s) à corriger. ${issues.slice(0, 3).join(' ; ')}`,
        );
      }
      await this.replacePublication(form, actorId);
    }
    await this.record('form_published', verticalId, form.id, actorId, {
      code: form.code,
      version: form.versionNumber,
    });
  }

  async withdraw(verticalId: string, formId: string, actorId: string) {
    const form = await this.find(verticalId, formId);
    if (form.publication?.status !== 'ACTIVE')
      throw conflict('Ce formulaire n’est pas en ligne');
    await this.p10.updatePublication.execute({
      actorId,
      id: form.publication.id,
      status: 'SUSPENDED',
    });
    await this.record('form_withdrawn', verticalId, form.id, actorId, {
      code: form.code,
    });
  }

  /** The public address moves to the new version; the old publication is kept for its requests. */
  private async replacePublication(form: ProductFormRow, actorId: string) {
    const previous = form.publication;
    if (previous) {
      await this.p10.updatePublication.execute({
        actorId,
        id: previous.id,
        publicSlug: `${previous.publicSlug}~v${previous.versionNumber}`,
        status: 'RETIRED',
      });
    }
    try {
      await this.p10.publish.execute({
        actorId,
        formVersionId: form.versionId,
        channel: 'PUBLIC_WEB',
        publicSlug: form.code,
      });
    } catch (error) {
      if (previous) {
        await this.p10.updatePublication.execute({
          actorId,
          id: previous.id,
          publicSlug: previous.publicSlug,
          status: previous.status,
        });
      }
      throw error;
    }
  }

  private async find(
    verticalId: string,
    formId: string,
    expectedVersion?: unknown,
  ) {
    const [form] = await this.requests.forms(verticalId, formId);
    if (!form)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Formulaire introuvable',
      );
    if (arguments.length > 2 && expectedVersion !== form.versionNumber)
      throw conflict(STALE);
    return form;
  }

  private async workspace(verticalId: string, actorId: string) {
    const workspace = await this.workspaces.ensure(verticalId, actorId);
    if (!workspace)
      throw new DomainError(
        ErrorCode.RESOURCE_NOT_FOUND,
        'Produit introuvable',
      );
    return workspace;
  }

  private async defaultLocale(verticalId: string, actorId: string) {
    const workspace = await this.workspace(verticalId, actorId);
    const documents = await this.workspaces.documents(workspace.id);
    const settings = documents.find((d) => d.kind === 'SETTINGS');
    return settings ? normalizeSettings(settings.content).defaultLocale : 'fr';
  }

  private async record(
    event: string,
    verticalId: string,
    subjectId: string,
    actorId: string,
    details: Record<string, unknown>,
  ) {
    await this.audit.create({
      eventType: `product_workspace.${event}`,
      actorId,
      subjectType: 'PRODUCT_FORM',
      subjectId,
      verticalId,
      details,
    });
  }
}
