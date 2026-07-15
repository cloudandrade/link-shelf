export interface GroupItem {
  id: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface LinkItem {
  id: string;
  groupId: string | null;
  title: string;
  url: string;
  description: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  email: string;
  name: string;
}
