export interface EdgeAdministratorGroup {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly isActive: boolean;
  readonly roleIds: readonly string[];
  readonly memberIds: readonly string[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface AdministratorGroupRepositoryPort {
  list(): Promise<readonly EdgeAdministratorGroup[]>;
  findById(id: string): Promise<EdgeAdministratorGroup | null>;
  create(params: {
    code: string;
    name: string;
    description?: string | null;
    roleIds: readonly string[];
    createdBy?: string | null;
  },
  transaction?: unknown,
  ): Promise<EdgeAdministratorGroup>;
  update(
    groupId: string,
    params: {
      roleIds?: readonly string[];
      isActive?: boolean;
      updatedBy?: string | null;
    },
    transaction?: unknown,
  ): Promise<EdgeAdministratorGroup>;
  addMember(
    groupId: string,
    administratorId: string,
    expiresAt?: Date | null,
    addedBy?: string | null,
    transaction?: unknown,
  ): Promise<void>;
  revokeMember(
    groupId: string,
    administratorId: string,
    transaction?: unknown,
  ): Promise<void>;
}

export const ADMINISTRATOR_GROUP_REPOSITORY_PORT = Symbol(
  'ADMINISTRATOR_GROUP_REPOSITORY_PORT',
);
