export type StoredUser = {
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type StoredGroup = {
  id: string;
  userEmail: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type StoredLink = {
  id: string;
  userEmail: string;
  groupId: string | null;
  title: string;
  url: string;
  description: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type GroupUpdates = {
  name?: string;
  order?: number;
};

export type CreateGroupInput = {
  userEmail: string;
  name: string;
};

export type LinkUpdates = {
  title?: string;
  url?: string;
  description?: string;
  order?: number;
  groupId?: string | null;
};

export type CreateLinkInput = {
  userEmail: string;
  groupId: string | null;
  title: string;
  url: string;
  description: string;
};

export interface DataStore {
  upsertUser(email: string, name?: string): Promise<StoredUser>;
  getUser(email: string): Promise<StoredUser | null>;
  listGroups(email: string): Promise<StoredGroup[]>;
  createGroup(input: CreateGroupInput): Promise<StoredGroup>;
  updateGroup(
    id: string,
    email: string,
    updates: GroupUpdates,
  ): Promise<StoredGroup | null>;
  deleteGroup(id: string, email: string): Promise<boolean>;
  listLinks(email: string): Promise<StoredLink[]>;
  createLink(input: CreateLinkInput): Promise<StoredLink>;
  updateLink(
    id: string,
    email: string,
    updates: LinkUpdates,
  ): Promise<StoredLink | null>;
  deleteLink(id: string, email: string): Promise<boolean>;
}
