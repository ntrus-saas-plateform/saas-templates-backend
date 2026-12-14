import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { JOB_SCHEDULER_PORT } from '../../../../core/domain/ports/job-scheduler.port.js';
import type { JobSchedulerPort } from '../../../../core/domain/ports/job-scheduler.port.js';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import { LoggerService } from '../../../../shared/logging/logger.service.js';
import { SERVICE_ACTORS } from '../../domain/service-actors.js';
import { ActivateAfterProvisioningUseCase } from '../../application/subscription/activate-after-provisioning.use-case.js';

/**
 * P5 activation sweep. It reads durable state rather than the broker, so a subscription whose
 * contract or billing is confirmed after the provisioning is activated too, and nothing is
 * lost across restarts. Runs where the tenant provisioning worker runs.
 */
@Injectable()
export class SubscriptionActivationWorkerBootstrap implements OnModuleInit {
  private running = false;

  constructor(
    @Inject(JOB_SCHEDULER_PORT) private readonly scheduler: JobSchedulerPort,
    @Inject(APP_CONFIG) private readonly config: EnvironmentConfig,
    private readonly activate: ActivateAfterProvisioningUseCase,
    private readonly logger: LoggerService,
  ) {}

  onModuleInit(): void {
    if (this.config.EDGE_P7_TENANT_PROVISIONING_WORKER_ENABLED === false) return;
    this.scheduler.register({
      name: 'edge-p5-activation-after-provisioning',
      cronExpression: 'every:15s',
      handler: async () => {
        if (this.running) return;
        this.running = true;
        try {
          const activated = await this.activate.sweep(SERVICE_ACTORS.SUBSCRIPTION_ACTIVATION_WORKER);
          if (activated.length) this.logger.info('Subscriptions activated after provisioning', { activated });
        } catch (err) {
          this.logger.warn('Subscription activation sweep failed', {
            error: err instanceof Error ? err.message : String(err),
          });
        } finally {
          this.running = false;
        }
      },
    });
  }
}
