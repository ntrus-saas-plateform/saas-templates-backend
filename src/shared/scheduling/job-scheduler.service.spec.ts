import { afterEach, describe, expect, it, vi } from 'vitest';
import { JobSchedulerService } from './job-scheduler.service.js';

describe('JobSchedulerService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('schedules jobs registered after the scheduler has started', async () => {
    vi.useFakeTimers();
    const handler = vi.fn().mockResolvedValue(undefined);
    const lock = {
      withLock: vi.fn(
        async (_key: string, _ttl: number, operation: () => Promise<void>) =>
          operation(),
      ),
    };
    const logger = { info: vi.fn(), debug: vi.fn(), error: vi.fn() };
    const scheduler = new JobSchedulerService(lock as never, logger as never);
    scheduler.start();
    scheduler.register({
      name: 'late-registered-job',
      cronExpression: 'every:1s',
      handler,
    });

    await vi.advanceTimersByTimeAsync(1000);

    expect(handler).toHaveBeenCalledTimes(1);
    scheduler.stop();
  });
});
