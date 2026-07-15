import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type {
  CreateGroupInput,
  CreateLinkInput,
  DataStore,
  GroupUpdates,
  LinkUpdates,
  StoredGroup,
  StoredLink,
  StoredUser,
} from "@/lib/storage/types";

type Database = {
  users: StoredUser[];
  groups: StoredGroup[];
  links: StoredLink[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const emptyDb = (): Database => ({ users: [], groups: [], links: [] });

async function readDb(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<Database>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      groups: Array.isArray(parsed.groups) ? parsed.groups : [],
      links: Array.isArray(parsed.links)
        ? parsed.links.map((link) => ({
            ...link,
            groupId: link.groupId ?? null,
          }))
        : [],
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return emptyDb();
    }
    throw error;
  }
}

async function writeDb(db: Database): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

function now(): string {
  return new Date().toISOString();
}

function ensureUser(db: Database, email: string, timestamp: string) {
  if (!db.users.some((user) => user.email === email)) {
    db.users.push({
      email,
      name: "",
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }
}

export const jsonStore: DataStore = {
  async upsertUser(email, name) {
    const db = await readDb();
    const existing = db.users.find((user) => user.email === email);
    const timestamp = now();

    if (existing) {
      if (typeof name === "string" && name.trim()) {
        existing.name = name.trim();
        existing.updatedAt = timestamp;
        await writeDb(db);
      }
      return existing;
    }

    const user: StoredUser = {
      email,
      name: typeof name === "string" ? name.trim() : "",
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    db.users.push(user);
    await writeDb(db);
    return user;
  },

  async getUser(email) {
    const db = await readDb();
    return db.users.find((user) => user.email === email) ?? null;
  },

  async listGroups(email) {
    const db = await readDb();
    return db.groups
      .filter((group) => group.userEmail === email)
      .sort(
        (a, b) => a.order - b.order || a.name.localeCompare(b.name, "pt-BR"),
      );
  },

  async createGroup(input: CreateGroupInput) {
    const db = await readDb();
    const timestamp = now();
    ensureUser(db, input.userEmail, timestamp);

    const lastOrder = db.groups
      .filter((group) => group.userEmail === input.userEmail)
      .reduce((max, group) => Math.max(max, group.order), -1);

    const group: StoredGroup = {
      id: randomUUID(),
      userEmail: input.userEmail,
      name: input.name,
      order: lastOrder + 1,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    db.groups.push(group);
    await writeDb(db);
    return group;
  },

  async updateGroup(id, email, updates: GroupUpdates) {
    const db = await readDb();
    const group = db.groups.find(
      (item) => item.id === id && item.userEmail === email,
    );

    if (!group) return null;

    if (updates.name !== undefined) group.name = updates.name;
    if (updates.order !== undefined) group.order = updates.order;
    group.updatedAt = now();

    await writeDb(db);
    return group;
  },

  async deleteGroup(id, email) {
    const db = await readDb();
    const index = db.groups.findIndex(
      (item) => item.id === id && item.userEmail === email,
    );

    if (index === -1) return false;

    db.groups.splice(index, 1);
    db.links = db.links.filter(
      (link) => !(link.userEmail === email && link.groupId === id),
    );
    await writeDb(db);
    return true;
  },

  async listLinks(email) {
    const db = await readDb();
    return db.links
      .filter((link) => link.userEmail === email)
      .sort((a, b) => a.order - b.order || b.createdAt.localeCompare(a.createdAt));
  },

  async createLink(input: CreateLinkInput) {
    const db = await readDb();
    const timestamp = now();
    ensureUser(db, input.userEmail, timestamp);

    if (input.groupId) {
      const group = db.groups.find(
        (item) =>
          item.id === input.groupId && item.userEmail === input.userEmail,
      );
      if (!group) {
        throw new Error("GROUP_NOT_FOUND");
      }
    }

    const lastOrder = db.links
      .filter((link) => link.userEmail === input.userEmail)
      .reduce((max, link) => Math.max(max, link.order), -1);

    const link: StoredLink = {
      id: randomUUID(),
      userEmail: input.userEmail,
      groupId: input.groupId,
      title: input.title,
      url: input.url,
      description: input.description,
      order: lastOrder + 1,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    db.links.push(link);
    await writeDb(db);
    return link;
  },

  async updateLink(id, email, updates: LinkUpdates) {
    const db = await readDb();
    const link = db.links.find(
      (item) => item.id === id && item.userEmail === email,
    );

    if (!link) return null;

    if (updates.groupId !== undefined) {
      if (updates.groupId) {
        const group = db.groups.find(
          (item) => item.id === updates.groupId && item.userEmail === email,
        );
        if (!group) {
          throw new Error("GROUP_NOT_FOUND");
        }
      }
      link.groupId = updates.groupId;
    }

    if (updates.title !== undefined) link.title = updates.title;
    if (updates.url !== undefined) link.url = updates.url;
    if (updates.description !== undefined) link.description = updates.description;
    if (updates.order !== undefined) link.order = updates.order;
    link.updatedAt = now();

    await writeDb(db);
    return link;
  },

  async deleteLink(id, email) {
    const db = await readDb();
    const index = db.links.findIndex(
      (item) => item.id === id && item.userEmail === email,
    );

    if (index === -1) return false;

    db.links.splice(index, 1);
    await writeDb(db);
    return true;
  },
};
