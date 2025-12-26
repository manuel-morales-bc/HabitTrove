import { MongoClient } from "mongodb";
import { getMongoConfig } from "@/lib/storage/config";

declare global {
  // eslint-disable-next-line no-var
  var __habittrove_mongo_client_promise: Promise<MongoClient> | undefined;
}

export async function getMongoClient(): Promise<MongoClient> {
  const { uri } = getMongoConfig();

  if (!global.__habittrove_mongo_client_promise) {
    const client = new MongoClient(uri, {
      // Defaults are generally fine; keeping options minimal reduces surprises.
    });
    global.__habittrove_mongo_client_promise = client.connect();
  }

  return global.__habittrove_mongo_client_promise;
}

