import type { DataType } from "@/lib/types";

export type StorageBackend = "file" | "mongo";

export type DataDocument = {
  _id: DataType;
  data: unknown;
  updatedAt: Date;
};

