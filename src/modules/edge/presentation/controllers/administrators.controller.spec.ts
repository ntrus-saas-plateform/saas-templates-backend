import { BadRequestException, StreamableFile } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { EdgeAdministratorsController } from './administrators.controller.js';
import { EdgeInvitationStatus } from '../../domain/invitation/edge-invitation.entity.js';

function createController(
  listExecute: ReturnType<typeof vi.fn>,
  listInvitationsExecute: ReturnType<typeof vi.fn> = vi.fn(),
  exportDirectoryExecute: ReturnType<typeof vi.fn> = vi.fn(),
  edgeContext: object = {
    getOrThrow: vi.fn().mockReturnValue({ administratorId: 'actor-1' }),
  },
) {
  return new EdgeAdministratorsController(
    edgeContext as never,
    {} as never,
    {} as never,
    {} as never,
    { execute: listExecute } as never,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
    {} as never,
    { execute: listInvitationsExecute } as never,
    {} as never,
    {} as never,
    { execute: exportDirectoryExecute } as never,
  );
}

describe('EdgeAdministratorsController.listAdministrators', () => {
  it('validates date ranges and sort parameters before querying', async () => {
    const listExecute = vi.fn();
    const controller = createController(listExecute);

    await expect(
      controller.listAdministrators(
        '1',
        '20',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        '2026-02-30',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      controller.listAdministrators(
        '1',
        '20',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        '2026-03-01',
        '2026-02-28',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      controller.listAdministrators(
        '1',
        '20',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'created_at; DROP TABLE edge_administrators',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(listExecute).not.toHaveBeenCalled();
  });

  it('normalizes and passes supported filters and sort to the use case', async () => {
    const listExecute = vi.fn().mockResolvedValue({ items: [], total: 0 });
    const controller = createController(listExecute);

    await controller.listAdministrators(
      '1',
      '20',
      undefined,
      undefined,
      undefined,
      undefined,
      ' VERTICAL_VIEWER ',
      '2026-01-01',
      '2026-01-31',
      undefined,
      undefined,
      undefined,
      undefined,
      'email',
      'asc',
    );

    expect(listExecute).toHaveBeenCalledWith(
      expect.objectContaining({
        roleCode: 'VERTICAL_VIEWER',
        createdFrom: '2026-01-01',
        createdTo: '2026-01-31',
        sortBy: 'email',
        sortDirection: 'ASC',
      }),
    );
  });

  it('rejects unsupported invitation statuses before querying', async () => {
    const listInvitations = vi.fn();
    const controller = createController(vi.fn(), listInvitations);

    await expect(
      controller.listAdministratorInvitations('1', '20', 'NOT_A_STATUS'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(listInvitations).not.toHaveBeenCalled();
  });

  it('returns invitation lifecycle data without exposing the token hash', async () => {
    const invitation = {
      id: 'invitation-id',
      email: 'new@example.com',
      invitedBy: 'administrator-id',
      tokenHash: 'secret-hash',
      status: EdgeInvitationStatus.PENDING,
      effectiveStatus: EdgeInvitationStatus.EXPIRED,
      expiresAt: new Date('2026-01-01T00:00:00.000Z'),
      acceptedAt: null,
      verticalIds: [],
      roleCodes: ['SUPPORT_ANALYST'],
      workflowState: 'DELIVERY_FAILED',
      deliveryStatus: 'FAILED',
      createdAt: new Date('2025-12-01T00:00:00.000Z'),
      updatedAt: new Date('2025-12-01T00:00:00.000Z'),
    };
    const listInvitations = vi
      .fn()
      .mockResolvedValue({ items: [invitation], total: 1 });
    const controller = createController(vi.fn(), listInvitations);

    const response = await controller.listAdministratorInvitations();

    expect(response.data[0]).toMatchObject({
      status: EdgeInvitationStatus.EXPIRED,
      canResend: true,
    });
    expect(response.data[0]).not.toHaveProperty('tokenHash');
    expect(listInvitations).toHaveBeenCalledWith({
      page: 1,
      limit: 20,
      status: undefined,
    });
  });

  it('validates administrator export date ranges before querying', async () => {
    const exportDirectory = vi.fn();
    const controller = createController(vi.fn(), vi.fn(), exportDirectory);

    await expect(
      controller.exportAdministratorDirectory(
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        '2026-03-01',
        '2026-02-28',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(exportDirectory).not.toHaveBeenCalled();
  });

  it('streams a safe CSV and exposes export counts in response headers', async () => {
    const exportDirectory = vi.fn().mockResolvedValue({
      items: [
        {
          id: 'administrator-id',
          email: 'admin@example.com',
          displayName: '  =HYPERLINK("https://example.invalid")',
          status: 'ACTIVE',
          emailVerified: true,
          mfaEnrolled: false,
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
          lastSuccessfulAccessAt: null,
          lastActivityAt: null,
        },
      ],
      total: 1,
      truncated: false,
    });
    const controller = createController(vi.fn(), vi.fn(), exportDirectory);
    const response = { setHeader: vi.fn() };

    const file = await controller.exportAdministratorDirectory(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      response as never,
    );

    expect(file).toBeInstanceOf(StreamableFile);
    expect(response.setHeader).toHaveBeenCalledWith('X-Edge-Export-Count', '1');
    expect(response.setHeader).toHaveBeenCalledWith(
      'X-Edge-Export-Matching-Count',
      '1',
    );
    expect(response.setHeader).toHaveBeenCalledWith(
      'X-Edge-Export-Truncated',
      'false',
    );

    const chunks: Buffer[] = [];
    for await (const chunk of file.getStream()) {
      chunks.push(Buffer.from(chunk));
    }
    const csv = Buffer.concat(chunks).toString('utf8');
    expect(csv).toContain(`"'  =HYPERLINK(""https://example.invalid"")"`);
  });
});
