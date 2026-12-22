import { describe, expect, it, vi } from 'vitest';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import type { AuditEventRepositoryPort } from '../../domain/ports/audit-event-repository.port.js';
import type { VerticalControlRepositoryPort } from '../../domain/vertical-control/vertical-control-repository.port.js';
import {
  VerticalControlEndpointStatus,
  type VerticalControlEndpointRecord,
} from '../../domain/vertical-control/vertical-control.types.js';
import { PatchVerticalControlEndpointUseCase } from './vertical-control.use-cases.js';

function endpointRecord(
  overrides: Partial<VerticalControlEndpointRecord> = {},
): VerticalControlEndpointRecord {
  return {
    id: 'ep-1',
    verticalRegistryId: '11111111-1111-4111-8111-111111111111',
    verticalId: '11111111-1111-4111-8111-111111111112',
    platformId: '11111111-1111-4111-8111-111111111113',
    environmentId: null,
    deploymentProfileId: null,
    registryContractId: null,
    code: 'pc-pharma',
    baseUrl: 'https://pc.example.com/v1',
    apiVersion: 'v1',
    contractVersion: '1.0.0',
    authProfile: 'HMAC_SIGNED',
    credentialRef: 'vault:pci/pharma',
    allowedScopes: [],
    status: VerticalControlEndpointStatus.ACTIVE,
    contractFingerprint: null,
    identityFingerprint: null,
    registrationSource: 'MANUAL',
    lastHandshakeAt: null,
    lastHandshakeStatus: null,
    lastHandshakeError: null,
    lastHealthCheckAt: null,
    lastHealthStatus: null,
    metadata: {},
    version: 4,
    createdBy: 'u-1',
    updatedBy: 'u-1',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-02T00:00:00Z'),
    ...overrides,
  };
}

function setup(current: VerticalControlEndpointRecord | null) {
  const repo = {
    findEndpointByIdForUpdate: vi.fn(async () => current),
    patchEndpoint: vi.fn(async () =>
      endpointRecord({
        baseUrl: 'https://pc.example.com/v2',
        version: (current?.version ?? 0) + 1,
      }),
    ),
    insertHistory: vi.fn(async () => undefined),
  } as unknown as VerticalControlRepositoryPort;
  const audit = { create: vi.fn(async () => undefined) } as unknown as AuditEventRepositoryPort;
  const enqueue = vi.fn();
  const outbox = {
    runWithOutbox: vi.fn(
      async (
        _tenant: string,
        cb: (client: unknown, enqueueArg: unknown) => Promise<unknown>,
      ) => cb('tx-client', enqueue),
    ),
  } as never;
  const useCase = new PatchVerticalControlEndpointUseCase(repo, outbox, audit);
  return { useCase, repo, audit, enqueue };
}

describe('PatchVerticalControlEndpointUseCase', () => {
  it('patches provided fields with optimistic lock, history and audit', async () => {
    const { useCase, repo, audit } = setup(endpointRecord());
    const result = await useCase.execute({
      actorId: 'u-actor',
      correlationId: '22222222-2222-4222-8222-222222222222',
      endpointId: 'ep-1',
      expectedVersion: 4,
      baseUrl: 'https://pc.example.com/v2',
      metadata: { owner: 'platform' },
    });

    expect(result.version).toBe(5);
    expect(repo.patchEndpoint).toHaveBeenCalledWith(
      'ep-1',
      4,
      expect.objectContaining({
        baseUrl: 'https://pc.example.com/v2',
        metadata: { owner: 'platform' },
        updatedBy: 'u-actor',
      }),
      'tx-client',
    );
    expect(repo.insertHistory).toHaveBeenCalledWith(
      expect.objectContaining({
        resourceType: 'ENDPOINT',
        resourceId: 'ep-1',
        action: 'PATCH',
        reason: 'baseUrl,metadata',
        details: { fields: ['baseUrl', 'metadata'] },
      }),
      'tx-client',
    );
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: 'vertical_control.endpoint.patch',
        subjectId: 'ep-1',
        // Field names only — never values (credential_ref stays opaque).
        details: { fields: ['baseUrl', 'metadata'] },
      }),
      'tx-client',
    );
  });

  it('rejects on version conflict', async () => {
    const { useCase, repo } = setup(endpointRecord({ version: 5 }));
    await expect(
      useCase.execute({
        actorId: 'u-actor',
        correlationId: '22222222-2222-4222-8222-222222222222',
        endpointId: 'ep-1',
        expectedVersion: 4,
        baseUrl: 'https://pc.example.com/v2',
      }),
    ).rejects.toSatisfy((err: unknown) => {
      expect(err).toBeInstanceOf(DomainError);
      expect((err as DomainError).code).toBe(ErrorCode.CONFLICT);
      return true;
    });
    expect(repo.patchEndpoint).not.toHaveBeenCalled();
  });

  it('rejects when endpoint does not exist', async () => {
    const { useCase } = setup(null);
    await expect(
      useCase.execute({
        actorId: 'u-actor',
        correlationId: '22222222-2222-4222-8222-222222222222',
        endpointId: 'ep-missing',
        expectedVersion: 1,
        baseUrl: 'https://pc.example.com/v2',
      }),
    ).rejects.toSatisfy((err: unknown) => {
      expect(err).toBeInstanceOf(DomainError);
      expect((err as DomainError).code).toBe(ErrorCode.RESOURCE_NOT_FOUND);
      return true;
    });
  });

  it('rejects an empty patch (no configurable field provided)', async () => {
    const { useCase, repo } = setup(endpointRecord());
    await expect(
      useCase.execute({
        actorId: 'u-actor',
        correlationId: '22222222-2222-4222-8222-222222222222',
        endpointId: 'ep-1',
        expectedVersion: 4,
      }),
    ).rejects.toSatisfy((err: unknown) => {
      expect(err).toBeInstanceOf(DomainError);
      expect((err as DomainError).code).toBe(ErrorCode.VALIDATION_ERROR);
      return true;
    });
    expect(repo.patchEndpoint).not.toHaveBeenCalled();
  });
});
