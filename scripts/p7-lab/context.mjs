/**
 * P7 lab harness — boots the compiled console (dist/) as a Nest application
 * context so lab scripts call the REAL application use cases (same DI wiring,
 * same outbox/audit/validation). No direct SQL writes.
 *
 * Workers are disabled in this context: the running API process owns them.
 */
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
process.chdir(root);
process.env.WORKFLOW_WORKER_ENABLED ??= 'false';
process.env.EDGE_PROVISIONING_JOBS_ENABLED ??= 'false';
process.env.EDGE_P7_TENANT_PROVISIONING_WORKER_ENABLED ??= 'false';

export const LAB_ACTOR = '00000000-0000-4000-8000-0000000007a1';
const statePath = join(root, 'scripts', '.tmp', 'p7-lab-state.json');

export function loadState() {
  return existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : {};
}
export function saveState(s) {
  writeFileSync(statePath, JSON.stringify(s, null, 2));
}

export async function bootContext() {
  const { NestFactory } = await import('@nestjs/core');
  const { AppModule } = await import(pathToFileURL(join(root, 'dist', 'app.module.js')).href);
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  return app;
}

export function cid(_tag) {
  return randomUUID();
}
