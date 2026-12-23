import { describe, expect, it, vi } from 'vitest';
import { GetPlanContentUseCase, SavePlanContentUseCase } from './plan-content.use-cases.js';

const t = (fr: string) => ({ fr, en: fr, sw: fr });
const content = { segment: t('Boutique'), summary: t('Simple'), capabilities: [t('Stocks')] };

function setup(existing: unknown = null, plan: unknown = { id: 'p1', code: 'P_LITE', name: 'Lite' }) {
  const repo = {
    getPlanPresentationOfPlan: vi.fn(async () => existing),
    savePlanContent: vi.fn(async () => ({ id: 'pp1' })),
    appendAuditEvent: vi.fn(async () => undefined),
  };
  const commercial = { getPlan: vi.fn(async () => plan) };
  return {
    repo,
    read: new GetPlanContentUseCase(repo as never, commercial as never),
    save: new SavePlanContentUseCase(repo as never, commercial as never),
  };
}

describe('plan content', () => {
  it('updates the presentation the plan already has and keeps a trace', async () => {
    const { repo, save } = setup({ id: 'pp1', metadata: {} });
    await save.execute({ actorId: 'a', commercialPlanId: 'p1', ...content });
    expect(repo.savePlanContent).toHaveBeenCalledWith(
      expect.objectContaining({ presentationId: 'pp1', code: 'P_LITE', title: 'Lite', content }),
    );
    expect(repo.appendAuditEvent).toHaveBeenCalledOnce();
  });

  it('writes nothing for an unknown plan or an invalid content', async () => {
    const unknown = setup(null, null);
    await expect(
      unknown.save.execute({ actorId: 'a', commercialPlanId: 'x', ...content }),
    ).rejects.toThrow('not found');
    const { repo, save } = setup();
    await expect(
      save.execute({ actorId: 'a', commercialPlanId: 'p1', ...content, capabilities: [] }),
    ).rejects.toThrow();
    expect(repo.savePlanContent).not.toHaveBeenCalled();
    expect(unknown.repo.savePlanContent).not.toHaveBeenCalled();
  });

  it('reads the content, or null when nothing is written', async () => {
    expect(await setup().read.execute('p1')).toBeNull();
    expect(await setup({ id: 'x', metadata: { content } }).read.execute('p1')).toEqual(content);
  });
});
