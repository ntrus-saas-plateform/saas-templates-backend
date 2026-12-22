import type { ControlPlaneOutboxTransactionService } from '../../../../shared/messaging/control-plane-outbox-transaction.service.js';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { EDGE_P7_OUTBOX_TENANT } from '../../domain/provisioning/provisioning.events.js';
import type { WorkflowRepositoryPort } from '../../domain/workflow/workflow-repository.port.js';
import { WorkflowDefinitionStatus } from '../../domain/workflow/workflow.types.js';

const WORKFLOW_RETRY_DEFAULTS = { maxAttempts: 3, initialDelayMs: 500, maxDelayMs: 15_000, multiplier: 2, jitterRatio: 0.2 };
import { validateDefinition } from '../../domain/workflow/workflow-definition.js';
import type { VerticalControlProvisionLauncher } from './tenant-provisioning.stages.js';

export const PCI_PROVISION_DEFINITION_CODE = 'p7.vertical_control.tenant_provision';

const SNAPSHOT = {
  steps: [
    {
      key: 'business_backend_provision',
      type: 'HANDLER',
      handlerKey: 'vertical_control.provision',
      maxAttempts: 3,
      timeoutMs: 120_000,
    },
  ],
  retryDefaults: WORKFLOW_RETRY_DEFAULTS,
  timeoutDefaultsMs: 300_000,
};

type CreateInstance = {
  execute(input: {
    actorId: string;
    idempotencyKey: string;
    definitionId: string;
    workflowType: string;
    inputSnapshot?: Record<string, unknown>;
    provisioningRequestId?: string | null;
    businessReference?: string | null;
  }): Promise<{ id: string }>;
};
type StartInstance = { execute(input: { actorId: string; workflowId: string }): Promise<{ id: string }> };

async function ensurePublishedDefinition(
  repo: WorkflowRepositoryPort,
  outbox: ControlPlaneOutboxTransactionService,
  actorId: string,
): Promise<{ id: string }> {
  const existing = await repo.getDefinitionByCode(PCI_PROVISION_DEFINITION_CODE);
  if (existing && existing.definitionStatus === WorkflowDefinitionStatus.PUBLISHED) return existing;
  validateDefinition(SNAPSHOT as never);
  return outbox.runWithOutbox(EDGE_P7_OUTBOX_TENANT, async (client) => {
    const again = await repo.getDefinitionByCode(PCI_PROVISION_DEFINITION_CODE);
    if (again && again.definitionStatus === WorkflowDefinitionStatus.PUBLISHED) return again;
    if (again) {
      throw new DomainError(
        ErrorCode.INVALID_STATE_TRANSITION,
        `Workflow definition ${PCI_PROVISION_DEFINITION_CODE} exists in ${again.definitionStatus} — publish it explicitly`,
      );
    }
    const created = await repo.createDefinition(
      {
        code: PCI_PROVISION_DEFINITION_CODE,
        name: 'P7 Business Backend tenant provisioning',
        description: 'Provision the Vertical Tenant on its Business Backend (/control/v1/provision), bound to the P7.1 authorization',
        domain: 'vertical_control',
        definitionStatus: WorkflowDefinitionStatus.DRAFT,
        securityClassification: 'INTERNAL',
        createdBy: actorId,
        approvedBy: null,
        publishedAt: null,
        draftSnapshot: SNAPSHOT as never,
      },
      client,
    );
    await repo.publishDefinitionVersion(created.definition.id, created.version.versionNumber, created.version.snapshot, client);
    await repo.setDefinitionStatus(created.definition.id, WorkflowDefinitionStatus.VALIDATED, created.definition.version, {}, client);
    return repo.setDefinitionStatus(
      created.definition.id,
      WorkflowDefinitionStatus.PUBLISHED,
      created.definition.version + 1,
      { approvedBy: actorId, publishedAt: new Date() },
      client,
    );
  });
}

export function createVerticalControlProvisionLauncher(deps: {
  workflows: WorkflowRepositoryPort;
  outbox: ControlPlaneOutboxTransactionService;
  createInstance: CreateInstance;
  startInstance: StartInstance;
}): VerticalControlProvisionLauncher {
  return {
    async launch(input) {
      const [def, existing] = await Promise.all([
        ensurePublishedDefinition(deps.workflows, deps.outbox, input.actorId),
        deps.workflows.getInstanceByIdempotencyKey(input.idempotencyKey),
      ]);
      const instance =
        existing ??
        (await deps.createInstance.execute({
          actorId: input.actorId,
          idempotencyKey: input.idempotencyKey,
          definitionId: def.id,
          workflowType: 'vertical_control.provision',
          inputSnapshot: input.inputSnapshot,
          provisioningRequestId: input.provisioningRequestId,
          businessReference: String(input.inputSnapshot.tenant_id ?? ''),
        }));
      const state = (existing as { state?: string } | null)?.state;
      if (!existing || state === 'CREATED' || state === 'READY') {
        await deps.startInstance.execute({ actorId: input.actorId, workflowId: instance.id });
      }
      return { workflowId: instance.id };
    },
  };
}
