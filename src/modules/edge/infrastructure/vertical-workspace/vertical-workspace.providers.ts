import type { Provider } from '@nestjs/common';
import { EMAIL_SENDER_PORT } from '../../../../core/domain/ports/email-sender.port.js';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import { ControlPlaneDatabaseService } from '../../../../shared/database/control-plane-database.service.js';
import { VerticalWorkspaceService } from '../../application/vertical-workspace/vertical-workspace.service.js';
import {
  CreateFormSchemaUseCase,
  CreateFormVersionUseCase,
  PublishFormVersionUseCase,
  SaveApplicationAnswersUseCase,
  TransitionApplicationReviewUseCase,
  UpdateFormPublicationUseCase,
} from '../../application/acquisition/acquisition.use-cases.js';
import { PublicSubmitApplicationUseCase } from '../../application/acquisition/public-acquire.use-cases.js';
import { CustomerRequestService } from '../../application/vertical-workspace/customer-request.service.js';
import { VerticalFormService } from '../../application/vertical-workspace/vertical-form.service.js';
import { ACQUISITION_REPOSITORY_PORT } from '../../domain/acquisition/acquisition-repository.port.js';
import { AUDIT_EVENT_REPOSITORY_PORT } from '../../domain/ports/audit-event-repository.port.js';
import { VERTICAL_WORKSPACE_REPOSITORY_PORT } from '../../domain/vertical-workspace/vertical-workspace.js';
import { SITE_ASSET_STORAGE_PORT } from '../site/site-asset-storage.js';
import { PgVerticalRequestRepository } from './pg-vertical-request.repository.js';
import { PgVerticalWorkspaceRepository } from './pg-vertical-workspace.repository.js';

/** Vertical workspaces: identity, pages and publication of each Okapi vertical. */
export const verticalWorkspaceProviders: Provider[] = [
  {
    provide: VERTICAL_WORKSPACE_REPOSITORY_PORT,
    useFactory: (db: ControlPlaneDatabaseService) =>
      new PgVerticalWorkspaceRepository(() => db.getPool()),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: VerticalWorkspaceService,
    useFactory: (repo, audit, assets) =>
      new VerticalWorkspaceService(repo, audit, assets),
    inject: [
      VERTICAL_WORKSPACE_REPOSITORY_PORT,
      AUDIT_EVENT_REPOSITORY_PORT,
      SITE_ASSET_STORAGE_PORT,
    ],
  },
  {
    provide: PgVerticalRequestRepository,
    useFactory: (db: ControlPlaneDatabaseService) =>
      new PgVerticalRequestRepository(() => db.getPool()),
    inject: [ControlPlaneDatabaseService],
  },
  {
    provide: VerticalFormService,
    useFactory: (
      workspaces,
      requests,
      audit,
      createSchema,
      createVersion,
      publish,
      updatePublication,
    ) =>
      new VerticalFormService(workspaces, requests, audit, {
        createSchema,
        createVersion,
        publish,
        updatePublication,
      }),
    inject: [
      VERTICAL_WORKSPACE_REPOSITORY_PORT,
      PgVerticalRequestRepository,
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
      VERTICAL_WORKSPACE_REPOSITORY_PORT,
      PgVerticalRequestRepository,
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
