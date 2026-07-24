import { jsonStore } from "@/lib/storage/json-store";
import { mongoStore } from "@/lib/storage/mongo-store";
import type { DataStore } from "@/lib/storage/types";

export type StorageDriver = "json" | "mongo";

let loggedDriver: StorageDriver | null = null;

export function getStorageDriver(): StorageDriver {
  const uri = process.env.MONGODB_URI?.trim();
  const onVercel = process.env.VERCEL === "1";

  if (uri) {
    if (loggedDriver !== "mongo") {
      console.log("[storage] Usando mongo-store (MONGODB_URI definida).");
      loggedDriver = "mongo";
    }
    return "mongo";
  }

  if (onVercel || process.env.NODE_ENV === "production") {
    const message =
      "MONGODB_URI não está definida no ambiente. No Vercel, configure a variável em Project Settings → Environment Variables e faça um novo deploy.";
    console.error("[storage] Mongo obrigatório neste ambiente —", message);
    throw new Error(message);
  }

  if (loggedDriver !== "json") {
    console.warn(
      "[storage] MONGODB_URI ausente — usando json-store local (data/db.json).",
    );
    loggedDriver = "json";
  }
  return "json";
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
