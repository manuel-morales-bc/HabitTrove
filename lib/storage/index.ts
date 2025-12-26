import type { DataType } from "@/lib/types";
import { getStorageBackend } from "@/lib/storage/config";
import { fileLoadData, fileSaveData } from "@/lib/storage/file-store";
import { mongoLoadData, mongoSaveData } from "@/lib/storage/mongo-store";

export async function loadDataRaw<T>(type: DataType): Promise<T> {
  const backend = getStorageBackend();
  if (backend === "mongo") {
    return mongoLoadData<T>(type);
  }
  return fileLoadData<T>(type);
}

export async function saveDataRaw<T>(type: DataType, data: T): Promise<void> {
  const backend = getStorageBackend();
  if (backend === "mongo") {
    return mongoSaveData<T>(type, data);
  }
  return fileSaveData<T>(type, data);
}

