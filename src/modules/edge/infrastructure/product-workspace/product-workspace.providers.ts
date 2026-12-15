import type { Provider } from '@nestjs/common';
import { EMAIL_SENDER_PORT } from '../../../../core/domain/ports/email-sender.port.js';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import { ProductWorkspaceService } from '../../application/product-workspace/product-workspace.service.js';
import {
  CreateFormSchemaUseCase,
  CreateFormVersionUseCase,
  PublishFormVersionUseCase,
  SaveApplicationAnswersUseCase,
  TransitionApplicationReviewUseCase,
  UpdateFormPublicationUseCase,
} from '../../application/acquisition/acquisition.use-cases.js';
import { PublicSubmitApplicationUseCase } from '../../application/acquisition/public-acquire.use-cases.js';
import { CustomerRequestService } from '../../application/product-workspace/customer-request.service.js';
import { ProductFormService } from '../../application/product-workspace/product-form.service.js';
import { ACQUISITION_REPOSITORY_PORT } from '../../domain/acquisition/acquisition-repository.port.js';
import { AUDIT_EVENT_REPOSITORY_PORT } from '../../domain/ports/audit-event-repository.port.js';
import { PRODUCT_WORKSPACE_REPOSITORY_PORT } from '../../domain/product-workspace/product-workspace.js';
import { SITE_ASSET_STORAGE_PORT } from '../site/site-asset-storage.js';
import { PgProductRequestRepository } from './pg-product-request.repository.js';
import { PgProductWorkspaceRepository } from './pg-product-workspace.repository.js';

/** Product workspaces: identity, pages and publication of each Okapi product. */
export const productWorkspaceProviders: Provider[] = [
  {
    provide: PRODUCT_WORKSPACE_REPOSITORY_PORT,
    useFactory: (db: ControlPlaneDatabaseService) =>
      new PgProductWorkspaceRepository(() => db.getPool()),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: ProductWorkspaceService,
    useFactory: (repo, audit, assets) =>
      new ProductWorkspaceService(repo, audit, assets),
    inject: [
      PRODUCT_WORKSPACE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      SITE_ASSET_STORAGE_PORT,
    ],
  },
  {
    provide: PgProductRequestRepository,
    useFactory: (db: ControlPlaneDatabaseService) =>
      new PgProductRequestRepository(() => db.getPool()),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: ProductFormService,
    useFactory: (
      workspaces,
      requests,
      audit,
      createSchema,
      createVersion,
      publish,
      updatePublication,
    ) =>
      new ProductFormService(workspaces, requests, audit, {
        createSchema,
        createVersion,
        publish,
        updatePublication,
      }),
    inject: [
      PRODUCT_WORKSPACE_REPOSITORY_PORT,
      PgProductRequestRepository,
      AUDIT_EVENT_REPOSITORY_PORT,
      CreateFormSchemaUseCase,
      CreateFormVersionUseCase,
      PublishFormVersionUseCase,
      UpdateFormPublicationUseCase,
    ],
  },
  {
    provide: CustomerRequestService,
    useFactory: (
      workspaces,
      requests,
      acquisition,
      audit,
      submit,
      answers,
      transition,
      mail,
      config,
    ) =>
      new CustomerRequestService(
        workspaces,
        requests,
        acquisition,
        audit,
        submit,
        answers,
        transition,
        { sender: mail, siteUrl: config.PUBLIC_SITE_URL },
      ),
    inject: [
      PRODUCT_WORKSPACE_REPOSITORY_PORT,
      PgProductRequestRepository,
      ACQUISITION_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      PublicSubmitApplicationUseCase,
      SaveApplicationAnswersUseCase,
      TransitionApplicationReviewUseCase,
      EMAIL_SENDER_PORT,
      APP_CONFIG,
    ],
  },
];
