import {
  type CallHandler,
  type ExecutionContext,
  Inject,
  Injectable,
  Logger,
  type NestInterceptor,
  type OnModuleDestroy,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { from, lastValueFrom, type Observable, tap } from 'rxjs';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';

const SHARED_READ = 'edge:shared-read';

/** A public answer that is the same for every caller: read once, then shared for a minute. */
export const SharedRead = (shared = true) => SetMetadata(SHARED_READ, shared);

const LIFETIME_MS = 60_000;
const MAX_ENTRIES = 100;
const NOTICE_DELAY_MS = 2_000;

/** Console writes that change what the public site shows. */
const SITE_CONTENT = new RegExp(
  String.raw`/edge/(?:commercial|site(?!/public)|business-profiles|capabilities|industry-classification` +
    String.raw`|market-segments|operating-models|vertical-(?:catalog|controls|market|workspaces)|verticals` +
    String.raw`|billing/fx/rates|acquisition/(?:verticals|plans|plan-contents|segments|forms|form-publications))(?:/|$)`,
);

/**
 * Public lists travel slowly from a remote database and every page of the site needs them.
 * Callers that ask together wait for one read. A console write forgets the shared answers at
 * once and tells the site, which refreshes its pages without waiting for their usual delay.
 */
@Injectable()
export class PublicReadsInterceptor implements NestInterceptor, OnModuleDestroy {
  private readonly answers = new Map<string, { until: number; answer: Promise<unknown> }>();
  private readonly logger = new Logger(PublicReadsInterceptor.name);
  private notices: NodeJS.Timeout[] = [];

  constructor(
    private readonly reflector: Reflector,
    @Inject(APP_CONFIG)
    private readonly config: Pick<EnvironmentConfig, 'SITE_REFRESH_URL' | 'SITE_REFRESH_SECRET'>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const request = context.switchToHttp().getRequest<Request>();
    if (request.method !== 'GET') {
      if (!SITE_CONTENT.test(request.path)) return next.handle();
      return next.handle().pipe(tap({ complete: () => this.contentChanged() }));
    }
    const shared = this.reflector.getAllAndOverride<boolean>(SHARED_READ, [
      context.getHandler(),
      context.getClass(),
    ]);
    return shared ? from(this.read(request.originalUrl, next)) : next.handle();
  }

  onModuleDestroy(): void {
    this.notices.forEach(clearTimeout);
  }

  private read(url: string, next: CallHandler): Promise<unknown> {
    const held = this.answers.get(url);
    if (held && held.until > Date.now()) return held.answer;
    const entry = { until: Date.now() + LIFETIME_MS, answer: lastValueFrom(next.handle()) };
    this.answers.delete(url);
    this.answers.set(url, entry);
    if (this.answers.size > MAX_ENTRIES) this.answers.delete(this.answers.keys().next().value!);
    // A failure is told to those who asked, and never kept.
    entry.answer.catch(() => {
      if (this.answers.get(url) === entry) this.answers.delete(url);
    });
    return entry.answer;
  }

  private contentChanged(): void {
    // Reads still running started before the write: they are forgotten too.
    this.answers.clear();
    if (!this.config.SITE_REFRESH_URL || !this.config.SITE_REFRESH_SECRET) return;
    this.notices.forEach(clearTimeout);
    // Saves in a row send one notice. The second one covers the other instances of this
    // backend, whose shared answers may be up to a minute old.
    this.notices = [NOTICE_DELAY_MS, NOTICE_DELAY_MS + LIFETIME_MS].map((delay) =>
      setTimeout(() => void this.notifySite(), delay).unref(),
    );
  }

  private async notifySite(): Promise<void> {
    try {
      const response = await fetch(this.config.SITE_REFRESH_URL!, {
        method: 'POST',
        headers: { authorization: `Bearer ${this.config.SITE_REFRESH_SECRET}` },
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) this.logger.warn(`site refresh answered ${response.status}`);
    } catch (error) {
      // The site still refreshes by itself within ten minutes.
      this.logger.warn(`site refresh failed: ${error instanceof Error ? error.message : error}`);
    }
  }
}
