import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { JOB_SCHEDULER_PORT } from '../../../../core/domain/ports/job-scheduler.port.js';
import type { JobSchedulerPort } from '../../../../core/domain/ports/job-scheduler.port.js';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';
import { LoggerService } from '../../../../shared/logging/logger.service.js';
import { TenantDomainService } from '../../application/tenant-domain/tenant-domain.service.js';
import { SERVICE_ACTORS } from '../../domain/service-actors.js';

/** Collects the domain requests of the tenants and follows the validation of custom domains. */
@Injectable()
export class TenantDomainWorkerBootstrap implements OnModuleInit {
  private running = false;

  constructor(
    @Inject(JOB_SCHEDULER_PORT) private readonly scheduler: JobSchedulerPort,
    @Inject(APP_CONFIG) private readonly config: EnvironmentConfig,
    private readonly domains: TenantDomainService,
    private readonly logger: LoggerService,
  ) {}

  onModuleInit(): void {
    if (this.config.EDGE_P7_TENANT_PROVISIONING_WORKER_ENABLED === false) return;
    this.scheduler.register({
      name: 'edge-p7-tenant-domains',
      cronExpression: 'every:60s',
      handler: () => this.tick(),
    });
  }

  private async tick(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const r = await this.domains.sweep(SERVICE_ACTORS.TENANT_PROVISIONING_WORKER);
      if (r.errors.length) {
        this.logger.warn('Tenant domains could not all be checked', { errors: r.errors });
      }
    } catch (err) {
      this.logger.warn('Tenant domain tick failed', {
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      this.running = false;
    }
  }
}
