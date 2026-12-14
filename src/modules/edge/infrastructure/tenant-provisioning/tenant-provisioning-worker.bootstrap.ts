import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import { JOB_SCHEDULER_PORT } from '../../../../core/domain/ports/job-scheduler.port.js';
import type { JobSchedulerPort } from '../../../../core/domain/ports/job-scheduler.port.js';
import { LoggerService } from '../../../../shared/logging/logger.service.js';
import { workSignal } from '../../application/workflow/work-signal.js';
import { AdvanceTenantProvisioningRunsUseCase } from '../../application/tenant-provisioning/tenant-provisioning.use-cases.js';

/**
 * Drives the P7 tenant provisioning saga. Each tick: auto-start runs for newly
 * ACCEPTED requests, then advance due runs one stage step at a time (leased,
 * crash-safe). Disable with EDGE_P7_TENANT_PROVISIONING_WORKER_ENABLED=false.
 */
@Injectable()
export class TenantProvisioningWorkerBootstrap implements OnModuleInit {
  private running = false;
  /** Workflows that ended while a pass was in progress. */
  private readonly ended: Array<string | undefined> = [];

  constructor(
    @Inject(JOB_SCHEDULER_PORT) private readonly scheduler: JobSchedulerPort,
    @Inject(APP_CONFIG) private readonly config: EnvironmentConfig,
    private readonly advance: AdvanceTenantProvisioningRunsUseCase,
    private readonly logger: LoggerService,
  ) {}

  onModuleInit(): void {
    if (this.config.EDGE_P7_TENANT_PROVISIONING_WORKER_ENABLED === false) {
      this.logger.info('Tenant provisioning worker disabled (EDGE_P7_TENANT_PROVISIONING_WORKER_ENABLED=false)');
      return;
    }
    const every = this.config.EDGE_P7_TENANT_PROVISIONING_INTERVAL_SECONDS ?? 5;
    this.scheduler.register({
      name: 'edge-p7-tenant-provisioning',
      cronExpression: `every:${every}s`,
      handler: () => this.drain(),
    });
    // A finished child workflow resumes its run at once; the tick above is the safety net.
    workSignal.onWorkflowEnded((workflowId) => void this.drain(workflowId));
  }

  /** Advances runs stage after stage until every one of them waits or ends. */
  private async drain(workflowId?: string): Promise<void> {
    if (this.running) {
      this.ended.push(workflowId);
      return;
    }
    this.running = true;
    try {
      let wake: string | undefined = workflowId;
      let first = workflowId === undefined;
      for (;;) {
        const r = await this.advance.execute({ workflowId: wake, skipAutoStart: !first });
        first = false;
        if (r.startErrors.length) this.logger.warn('Tenant provisioning runs could not be started', { errors: r.startErrors });
        if (r.started || r.advanced) this.logger.info('Tenant provisioning tick', r);
        wake = this.ended.shift();
        if (!r.advanced && !r.started && wake === undefined) return;
      }
    } catch (err) {
      this.logger.warn('Tenant provisioning tick failed', { error: err instanceof Error ? err.message : String(err) });
    } finally {
      this.running = false;
    }
  }
}
