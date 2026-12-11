import type {
  PlatformAdministrator,
  PlatformAdministratorStatus,
} from '../administrator/platform-administrator.entity.js';
import type { EdgeRoleScope } from '../role/edge-role.entity.js';

export interface CreateAdministratorParams {
  externalIdentityId: string;
  email: string;
  displayName: string;
  preferredLanguage?: string;
  timezone?: string;
  status: PlatformAdministratorStatus;
  emailVerified?: boolean;
  mfaEnrolled?: boolean;
  identityType?: import('../administrator/platform-administrator.entity.js').PlatformAdministratorIdentityType;
  department?: string | null;
  jobTitle?: string | null;
  phone?: string | null;
  managerAdministratorId?: string | null;
  accountExpiresAt?: Date | null;
  administrativeNotes?: string | null;
  createdBy?: string | null;
}

export interface UpdateAdministratorProfileParams {
  displayName?: string;
  preferredLanguage?: string;
  timezone?: string;
  profilePictureRef?: string | null;
  identityType?: import('../administrator/platform-administrator.entity.js').PlatformAdministratorIdentityType;
  department?: string | null;
  jobTitle?: string | null;
  phone?: string | null;
  managerAdministratorId?: string | null;
  accountExpiresAt?: Date | null;
  administrativeNotes?: string | null;
  updatedBy?: string | null;
}

export interface AdministratorRepositoryPort {
  findById(
    id: string,
    transaction?: unknown,
  ): Promise<PlatformAdministrator | null>;
  findByEmail(
    email: string,
    transaction?: unknown,
  ): Promise<PlatformAdministrator | null>;
  findByExternalIdentityId(
    externalIdentityId: string,
  ): Promise<PlatformAdministrator | null>;
  list(
    params: {
      page: number;
      limit: number;
      status?: PlatformAdministratorStatus;
      search?: string;
      scope?: EdgeRoleScope;
      verticalId?: string;
      roleCode?: string;
      createdFrom?: string;
      createdTo?: string;
      lastAccessFrom?: string;
      lastAccessTo?: string;
      activityFrom?: string;
      activityTo?: string;
      sortBy?:
        | 'createdAt'
        | 'displayName'
        | 'email'
        | 'status'
        | 'lastSuccessfulAccessAt'
        | 'lastActivityAt';
      sortDirection?: 'ASC' | 'DESC';
    },
    transaction?: unknown,
  ): Promise<{ items: readonly PlatformAdministrator[]; total: number }>;
  recordSuccessfulAccess(id: string, accessedAt: Date): Promise<void>;
  listActivePrivilegedPermissions?(
    administratorId: string,
  ): Promise<readonly string[]>;
  create(
    params: CreateAdministratorParams,
    transaction?: unknown,
  ): Promise<PlatformAdministrator>;
  updateProfile(
    id: string,
    params: UpdateAdministratorProfileParams,
    transaction?: unknown,
  ): Promise<PlatformAdministrator>;
  updateStatus(
    id: string,
    status: PlatformAdministratorStatus,
    extras?: {
      suspensionReason?: string | null;
      suspendedAt?: Date | null;
      deactivatedAt?: Date | null;
      updatedBy?: string | null;
      lastSuccessfulAccessAt?: Date | null;
      emailVerified?: boolean;
      mfaEnrolled?: boolean;
      externalIdentityId?: string;
    },
    transaction?: unknown,
  ): Promise<PlatformAdministrator>;
}

export const ADMINISTRATOR_REPOSITORY_PORT = Symbol(
  'ADMINISTRATOR_REPOSITORY_PORT',
);
