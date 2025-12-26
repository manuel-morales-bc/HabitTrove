import fs from "fs/promises";
import path from "path";
import { DATA_DEFAULTS, type DataType } from "@/lib/types";

async function ensureDataDir() {
  const dataDir = path.join(process.cwd(), "data");
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
}

export async function fileLoadData<T>(type: DataType): Promise<T> {
  try {
    await ensureDataDir();
    const filePath = path.join(process.cwd(), "data", `${type}.json`);

    try {
      await fs.access(filePath);
    } catch {
      const initialData = DATA_DEFAULTS[type]() as T;
      await fs.writeFile(filePath, JSON.stringify(initialData, null, 2));
      return initialData;
    }

    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Error loading ${type} data:`, error);
    return DATA_DEFAULTS[type]() as T;
  }
}

export async function fileSaveData<T>(type: DataType, data: T): Promise<void> {
  try {
    await ensureDataDir();
    const filePath = path.join(process.cwd(), "data", `${type}.json`);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error saving ${type} data:`, error);
  }
}

