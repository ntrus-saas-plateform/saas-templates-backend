import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { JobSchedulerPort, ScheduledJob } from '../../core/domain/ports/job-scheduler.port.js';
import { RedisDistributedLock } from './redis-distributed-lock.js';
import { LoggerService } from '../logging/logger.service.js';

interface RegisteredJob extends ScheduledJob {
  intervalMs: number;
  timer: ReturnType<typeof setInterval> | null;
}

@Injectable()
export class JobSchedulerService implements JobSchedulerPort, OnModuleInit, OnModuleDestroy {
  private readonly jobs = new Map<string, RegisteredJob>();
  private running = false;

  constructor(
    private readonly lock: RedisDistributedLock,
    private readonly logger: LoggerService,
  ) {}

  register(job: ScheduledJob): void {
    const intervalMs = parseCronToInterval(job.cronExpression);
    const previous = this.jobs.get(job.name);
    if (previous?.timer) clearInterval(previous.timer);
    const registered = { ...job, intervalMs, timer: null };
    this.jobs.set(job.name, registered);
    if (this.running) this.scheduleJob(job.name, registered);
  }

  onModuleInit(): void {
    this.start();
  }

  start(): void {
    if (this.running) return;
    this.running = true;

    for (const [name, job] of this.jobs) this.scheduleJob(name, job);

    this.logger.info('Job scheduler started', { jobCount: this.jobs.size });
  }

  stop(): void {
    this.running = false;
    for (const job of this.jobs.values()) {
      if (job.timer) clearInterval(job.timer);
      job.timer = null;
    }
  }

  onModuleDestroy(): void {
    this.stop();
  }

  private async executeJob(name: string): Promise<void> {
    const job = this.jobs.get(name);
    if (!job) return;

    const lockKey = `scheduler:lock:${name}`;
    try {
      await this.lock.withLock(lockKey, 300, async () => {
        this.logger.debug(`Executing scheduled job: ${name}`);
        try {
          await job.handler();
        } catch (error) {
          this.logger.error(
            `Scheduled job failed: ${name}`,
            error instanceof Error ? error : undefined,
          );
        }
      });
    } catch (error) {
      this.logger.error(
        `Scheduled job lock failed: ${name}`,
        error instanceof Error ? error : undefined,
      );
    }
  }

  private scheduleJob(name: string, job: RegisteredJob): void {
    if (job.timer) clearInterval(job.timer);
    job.timer = setInterval(() => {
      void this.executeJob(name);
    }, job.intervalMs);
  }
}

function parseCronToInterval(cron: string): number {
  if (cron.startsWith('every:')) {
    const seconds = Number(cron.replace('every:', '').replace('s', ''));
    return seconds * 1000;
  }
  return 60_000;
}
