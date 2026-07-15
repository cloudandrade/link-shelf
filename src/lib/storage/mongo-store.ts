import { connectDB } from "@/lib/mongodb";
import { Group } from "@/lib/models/Group";
import { Link } from "@/lib/models/Link";
import { User } from "@/lib/models/User";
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

function toStoredUser(user: {
  email: string;
  name?: string | null;
  createdAt: Date;
  updatedAt: Date;
}): StoredUser {
  return {
    email: user.email,
    name: user.name ?? "",
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function toStoredGroup(group: {
  _id: { toString(): string };
  userEmail: string;
  name: string;
  order?: number | null;
  createdAt: Date;
  updatedAt: Date;
}): StoredGroup {
  return {
    id: group._id.toString(),
    userEmail: group.userEmail,
    name: group.name,
    order: group.order ?? 0,
    createdAt: group.createdAt.toISOString(),
    updatedAt: group.updatedAt.toISOString(),
  };
}

function toStoredLink(link: {
  _id: { toString(): string };
  userEmail: string;
  groupId?: string | null;
  title: string;
  url: string;
  description?: string | null;
  order?: number | null;
  createdAt: Date;
  updatedAt: Date;
}): StoredLink {
  return {
    id: link._id.toString(),
    userEmail: link.userEmail,
    groupId: link.groupId ?? null,
    title: link.title,
    url: link.url,
    description: link.description ?? "",
    order: link.order ?? 0,
    createdAt: link.createdAt.toISOString(),
    updatedAt: link.updatedAt.toISOString(),
  };
}

async function ensureUser(email: string) {
  await User.findOneAndUpdate(
    { email },
    { $setOnInsert: { email } },
    { upsert: true, new: true },
  );
}

async function assertGroupOwned(groupId: string, email: string) {
  const group = await Group.findOne({ _id: groupId, userEmail: email });
  if (!group) {
    throw new Error("GROUP_NOT_FOUND");
  }
}

export const mongoStore: DataStore = {
  async upsertUser(email, name) {
    await connectDB();

    const user = await User.findOneAndUpdate(
      { email },
      {
        $setOnInsert: { email },
        ...(typeof name === "string" && name.trim()
          ? { $set: { name: name.trim() } }
          : {}),
      },
      { upsert: true, new: true },
    );

    return toStoredUser(user);
  },

  async getUser(email) {
    await connectDB();
    const user = await User.findOne({ email });
    return user ? toStoredUser(user) : null;
  },

  async listGroups(email) {
    await connectDB();
    const groups = await Group.find({ userEmail: email }).sort({
      order: 1,
      name: 1,
    });
    return groups.map(toStoredGroup);
  },

  async createGroup(input: CreateGroupInput) {
    await connectDB();
    await ensureUser(input.userEmail);

    const lastGroup = await Group.findOne({ userEmail: input.userEmail })
      .sort({ order: -1 })
      .select("order");

    const group = await Group.create({
      userEmail: input.userEmail,
      name: input.name,
      order: (lastGroup?.order ?? -1) + 1,
    });

    return toStoredGroup(group);
  },

  async updateGroup(id, email, updates: GroupUpdates) {
    await connectDB();

    const group = await Group.findOneAndUpdate(
      { _id: id, userEmail: email },
      { $set: updates },
      { new: true },
    );

    return group ? toStoredGroup(group) : null;
  },

  async deleteGroup(id, email) {
    await connectDB();

    const group = await Group.findOneAndDelete({ _id: id, userEmail: email });
    if (!group) return false;

    await Link.deleteMany({ userEmail: email, groupId: id });
    return true;
  },

  async listLinks(email) {
    await connectDB();
    const links = await Link.find({ userEmail: email }).sort({
      order: 1,
      createdAt: -1,
    });
    return links.map(toStoredLink);
  },

  async createLink(input: CreateLinkInput) {
    await connectDB();
    await ensureUser(input.userEmail);

    if (input.groupId) {
      await assertGroupOwned(input.groupId, input.userEmail);
    }

    const lastLink = await Link.findOne({ userEmail: input.userEmail })
      .sort({ order: -1 })
      .select("order");

    const link = await Link.create({
      userEmail: input.userEmail,
      groupId: input.groupId,
      title: input.title,
      url: input.url,
      description: input.description,
      order: (lastLink?.order ?? -1) + 1,
    });

    return toStoredLink(link);
  },

  async updateLink(id, email, updates: LinkUpdates) {
    await connectDB();

    if (updates.groupId) {
      await assertGroupOwned(updates.groupId, email);
    }

    const link = await Link.findOneAndUpdate(
      { _id: id, userEmail: email },
      { $set: updates },
      { new: true },
    );

    return link ? toStoredLink(link) : null;
  },

  async deleteLink(id, email) {
    await connectDB();
    const link = await Link.findOneAndDelete({ _id: id, userEmail: email });
    return Boolean(link);
  },
};
