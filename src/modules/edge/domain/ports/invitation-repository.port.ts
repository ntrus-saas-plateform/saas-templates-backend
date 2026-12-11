import type {
  EdgeInvitation,
  EdgeInvitationStatus,
} from '../invitation/edge-invitation.entity.js';

export interface CreateEdgeInvitationParams {
  email: string;
  invitedBy: string;
  tokenHash: string;
  expiresAt: Date;
  verticalIds: readonly string[];
  roleCodes: readonly string[];
  workflowState?: string | null;
  deliveryStatus?: string | null;
}

export interface InvitationRepositoryPort {
  findById(id: string, transaction?: unknown): Promise<EdgeInvitation | null>;
  findByTokenHash(
    tokenHash: string,
    transaction?: unknown,
  ): Promise<EdgeInvitation | null>;
  listPendingByEmail(
    email: string,
    transaction?: unknown,
  ): Promise<readonly EdgeInvitation[]>;
  list(params: {
    page: number;
    limit: number;
    status?: EdgeInvitationStatus;
  }): Promise<{ items: readonly EdgeInvitation[]; total: number }>;
  create(
    params: CreateEdgeInvitationParams,
    transaction?: unknown,
  ): Promise<EdgeInvitation>;
  rotateForResend(
    id: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<EdgeInvitation | null>;
  markDelivery(
    id: string,
    tokenHash: string,
    deliveryStatus: string,
    workflowState: string,
    transaction?: unknown,
  ): Promise<EdgeInvitation | null>;
  revokePending(
    id: string,
    transaction?: unknown,
  ): Promise<EdgeInvitation | null>;
  updateStatus(
    id: string,
    status: EdgeInvitationStatus,
    extras?: {
      acceptedAt?: Date | null;
      deliveryStatus?: string | null;
      workflowState?: string | null;
    },
    transaction?: unknown,
  ): Promise<EdgeInvitation>;
}

export const INVITATION_REPOSITORY_PORT = Symbol(
  'EDGE_INVITATION_REPOSITORY_PORT',
);
