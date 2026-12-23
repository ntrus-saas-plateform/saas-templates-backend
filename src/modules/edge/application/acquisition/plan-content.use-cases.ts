import { randomUUID } from 'node:crypto';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { AcquisitionRepositoryPort } from '../../domain/acquisition/acquisition-repository.port.js';
import {
  parsePlanContent,
  readPlanContent,
  type PlanContent,
} from '../../domain/acquisition/plan-content.js';
import type { CommercialRepositoryPort } from '../../domain/ports/commercial-repository.port.js';

type Commercial = Pick<CommercialRepositoryPort, 'getPlan'>;
type Repo = Pick<
  AcquisitionRepositoryPort,
  'getPlanPresentationOfPlan' | 'savePlanContent' | 'appendAuditEvent'
>;

async function requirePlan(commercial: Commercial, id: string) {
  const plan = await commercial.getPlan(id);
  if (!plan) throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Commercial plan not found');
  return plan;
}

export class GetPlanContentUseCase {
  constructor(
    private readonly repo: Repo,
    private readonly commercial: Commercial,
  ) {}

  async execute(commercialPlanId: string): Promise<PlanContent | null> {
    await requirePlan(this.commercial, commercialPlanId);
    const row = await this.repo.getPlanPresentationOfPlan(commercialPlanId);
    return readPlanContent(row?.metadata.content);
  }
}

/** Saves what the site shows under the price of a plan. Online as soon as it is saved. */
export class SavePlanContentUseCase {
  constructor(
    private readonly repo: Repo,
    private readonly commercial: Commercial,
  ) {}

  async execute(input: {
    actorId: string;
    commercialPlanId: string;
    segment?: unknown;
    summary?: unknown;
    capabilities?: unknown;
    correlationId?: string | null;
  }): Promise<PlanContent> {
    const content = parsePlanContent(input);
    const plan = await requirePlan(this.commercial, input.commercialPlanId);
    const before = await this.repo.getPlanPresentationOfPlan(plan.id);
    const saved = await this.repo.savePlanContent({
      presentationId: before?.id ?? null,
      commercialPlanId: plan.id,
      code: plan.code,
      title: plan.name,
      content,
      actorId: input.actorId,
    });
    await this.repo.appendAuditEvent({
      aggregateType: 'plan_presentation',
      aggregateId: saved.id,
      action: 'acquisition.plan_content.saved',
      actorId: input.actorId,
      beforeState: before ? { content: before.metadata.content ?? null } : null,
      afterState: { commercialPlanId: plan.id, content },
      correlationId: input.correlationId?.trim() || randomUUID(),
      metadata: {},
    });
    return content;
  }
}
