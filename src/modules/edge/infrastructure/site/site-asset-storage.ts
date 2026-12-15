import { Inject, Injectable } from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import { APP_CONFIG } from '../../../../shared/configuration/configuration.module.js';
import type { EnvironmentConfig } from '../../../../shared/configuration/environment.schema.js';

export const SITE_ASSET_STORAGE_PORT = Symbol('SITE_ASSET_STORAGE_PORT');

export type SiteAssetUploadInput = {
  filename: string;
  mimeType: string;
  folder?: string;
};

export type SiteAssetUploadResult = {
  storageKey: string;
  url: string;
};

export interface SiteAssetStoragePort {
  upload(buffer: Buffer, input: SiteAssetUploadInput): Promise<SiteAssetUploadResult>;
  delete(storageKey: string): Promise<void>;
  read(storageKey: string): Promise<{ body: Buffer; contentType: string }>;
}

function sanitizeFilename(filename: string): string {
  const base = filename.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '');
  return base.slice(0, 180) || 'asset';
}

function contentTypeFromKey(key: string, fallback = 'application/octet-stream'): string {
  const ext = extname(key).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.pdf') return 'application/pdf';
  return fallback;
}

@Injectable()
export class SiteAssetStorage implements SiteAssetStoragePort {
  private readonly client: S3Client | null;
  private readonly bucket: string;
  private readonly localRoot: string;

  constructor(@Inject(APP_CONFIG) private readonly config: EnvironmentConfig) {
    this.bucket = config.S3_BUCKET;
    this.localRoot = join(process.cwd(), 'storage', 'site');
    if (config.STORAGE_PROVIDER === 's3') {
      this.client = new S3Client({
        region: config.S3_REGION,
        endpoint: config.S3_ENDPOINT || undefined,
        credentials: {
          accessKeyId: config.S3_ACCESS_KEY_ID,
          secretAccessKey: config.S3_SECRET_ACCESS_KEY,
        },
        forcePathStyle: config.S3_FORCE_PATH_STYLE,
      });
    } else {
      this.client = null;
    }
  }

  private buildStorageKey(filename: string, folder?: string): string {
    const safeFolder =
      (folder ?? 'media').replace(/[^a-zA-Z0-9/_-]+/g, '').replace(/^\/+|\/+$/g, '') || 'media';
    const safeName = sanitizeFilename(filename);
    return `site/${safeFolder}/${randomUUID()}-${safeName}`;
  }

  private publicUrlForKey(storageKey: string): string {
    const base = this.config.SITE_ASSET_PUBLIC_BASE_URL?.replace(/\/+$/, '');
    if (base) return `${base}/${storageKey}`;
    const relative = storageKey.startsWith('site/') ? storageKey.slice('site/'.length) : storageKey;
    return `/api/edge/site/public/assets/${relative.split('/').map(encodeURIComponent).join('/')}`;
  }

  private localPath(storageKey: string): string {
    const relative = storageKey.startsWith('site/') ? storageKey.slice('site/'.length) : storageKey;
    return join(this.localRoot, ...relative.split('/').filter(Boolean));
  }

  async upload(buffer: Buffer, input: SiteAssetUploadInput): Promise<SiteAssetUploadResult> {
    const storageKey = this.buildStorageKey(input.filename, input.folder);

    if (this.client) {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: storageKey,
          Body: buffer,
          ContentType: input.mimeType,
          Metadata: {
            filename: sanitizeFilename(input.filename),
          },
        }),
      );

      // Never a signed address: it would expire while the page still shows the media.
      return { storageKey, url: this.publicUrlForKey(storageKey) };
    }

    const filePath = this.localPath(storageKey);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, buffer);
    return { storageKey, url: this.publicUrlForKey(storageKey) };
  }

  async delete(storageKey: string): Promise<void> {
    if (!storageKey) return;
    if (this.client) {
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: storageKey }),
      );
      return;
    }
    try {
      await unlink(this.localPath(storageKey));
    } catch {
      // missing file is fine
    }
  }

  async read(storageKey: string): Promise<{ body: Buffer; contentType: string }> {
    // The key comes from a public address: it may only designate a file of the site.
    if (!/^site\/[\w./-]+$/.test(storageKey) || storageKey.includes('..')) {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Asset not found');
    }
    if (this.client) {
      const res = await this.client.send(
        new GetObjectCommand({ Bucket: this.bucket, Key: storageKey }),
      );
      const bytes = await res.Body?.transformToByteArray();
      if (!bytes) throw new Error(`Empty object: ${storageKey}`);
      return {
        body: Buffer.from(bytes),
        contentType: res.ContentType ?? contentTypeFromKey(storageKey),
      };
    }
    const body = await readFile(this.localPath(storageKey)).catch(() => {
      throw new DomainError(ErrorCode.RESOURCE_NOT_FOUND, 'Asset not found');
    });
    return { body, contentType: contentTypeFromKey(storageKey) };
  }
}
