import { EventEmitter } from 'node:events';

/**
 * In-process wake-up between the code that creates work and the workers that run it.
 * A latency hint only: PostgreSQL stays the source of truth and the periodic poll still
 * picks up anything a lost signal (crash, other instance) left behind.
 */
class WorkSignal {
  private readonly emitter = new EventEmitter();

  /** `count` workflow steps were just made READY (call after commit). */
  stepsReady(count: number): void {
    if (count > 0) this.emitter.emit('steps-ready', count);
  }
  onStepsReady(fn: (count: number) => void): void {
    this.emitter.on('steps-ready', fn);
  }

  /** A workflow reached a terminal state (call after commit). */
  workflowEnded(workflowId: string): void {
    this.emitter.emit('workflow-ended', workflowId);
  }
  onWorkflowEnded(fn: (workflowId: string) => void): void {
    this.emitter.on('workflow-ended', fn);
  }
}

export const workSignal = new WorkSignal();
