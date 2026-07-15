import { jsonStore } from "@/lib/storage/json-store";
import { mongoStore } from "@/lib/storage/mongo-store";
import type { DataStore } from "@/lib/storage/types";

export type StorageDriver = "json" | "mongo";

export function getStorageDriver(): StorageDriver {
  const uri = process.env.MONGODB_URI?.trim();
  return uri ? "mongo" : "json";
}

export function getStore(): DataStore {
  return getStorageDriver() === "json" ? jsonStore : mongoStore;
}

export function isValidEntityId(id: string): boolean {
  if (!id || id.length < 8) return false;

  // UUID (JSON local) ou ObjectId de 24 hex (Mongo)
  const uuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const objectId = /^[a-f0-9]{24}$/i;

  return uuid.test(id) || objectId.test(id);
}

export function isValidLinkId(id: string): boolean {
  return isValidEntityId(id);
}
