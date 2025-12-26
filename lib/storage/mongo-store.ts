import type { Collection, Db } from "mongodb";
import { getMongoClient } from "@/lib/mongodb";
import { getMongoConfig } from "@/lib/storage/config";
import { DATA_DEFAULTS, type DataType } from "@/lib/types";
import type { DataDocument } from "@/lib/storage/types";
import fs from "fs/promises";
import path from "path";

async function getDb(): Promise<Db> {
  const { dbName } = getMongoConfig();
  const client = await getMongoClient();
  return client.db(dbName);
}

async function getCollection(): Promise<Collection<DataDocument>> {
  const db = await getDb();
  const { collectionName } = getMongoConfig();
  return db.collection<DataDocument>(collectionName);
}

async function tryLoadSeedFromFile(type: DataType): Promise<unknown | undefined> {
  try {
    const filePath = path.join(process.cwd(), "data", `${type}.json`);
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export async function mongoLoadData<T>(type: DataType): Promise<T> {
  const coll = await getCollection();
  const defaultData = DATA_DEFAULTS[type]() as T;
  const seedData = (await tryLoadSeedFromFile(type)) ?? defaultData;

  // Ensure a document exists (race-safe upsert).
  await coll.updateOne(
    { _id: type },
    {
      $setOnInsert: {
        _id: type,
        data: seedData as unknown,
        updatedAt: new Date(),
      },
    },
    { upsert: true },
  );

  const doc = await coll.findOne({ _id: type });
  if (!doc || typeof doc !== "object" || !("data" in doc)) {
    return defaultData;
  }
  return (doc.data as T) ?? defaultData;
}

export async function mongoSaveData<T>(type: DataType, data: T): Promise<void> {
  const coll = await getCollection();
  await coll.updateOne(
    { _id: type },
    { $set: { data: data as unknown, updatedAt: new Date() } },
    { upsert: true },
  );
}

