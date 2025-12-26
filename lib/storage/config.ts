import { z } from "zod";
import type { StorageBackend } from "@/lib/storage/types";

const storageEnvSchema = z.object({
  HABITTROVE_DATA_BACKEND: z.enum(["file", "mongo"]).optional(),
  MONGODB_URI: z.string().optional(),
  MONGODB_DB: z.string().optional(),
  MONGODB_COLLECTION: z.string().optional(),
});

export type StorageEnv = z.infer<typeof storageEnvSchema>;

export function getStorageBackend(): StorageBackend {
  const backend = process.env.HABITTROVE_DATA_BACKEND;
  return backend === "mongo" ? "mongo" : "file";
}

export function getMongoConfig(): {
  uri: string;
  dbName: string;
  collectionName: string;
} {
  // Validate shape (but keep "required" logic in init()).
  storageEnvSchema.parse(process.env);

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB;
  const collectionName = process.env.MONGODB_COLLECTION || "habittrove_data";

  if (!uri) {
    throw new Error("Missing environment variable: MONGODB_URI");
  }
  if (!dbName) {
    throw new Error("Missing environment variable: MONGODB_DB");
  }

  return { uri, dbName, collectionName };
}

