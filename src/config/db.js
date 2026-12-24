import { MongoClient } from "mongodb";
import { env } from "./env.js";

const client = new MongoClient(env.mongoUri);
let db = null;
let connectionPromise = null;

export async function connectToMongoDB() {
  if (db) {
    return db;
  }

  if (!connectionPromise) {
    connectionPromise = client
      .connect()
      .then(() => {
        db = client.db(env.dbName);
        console.log("You successfully connected to MongoDB!");
        return db;
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  return connectionPromise;
}

export function getDb() {
  if (!db) {
    throw new Error("MongoDB is not connected. Call connectToMongoDB() first.");
  }

  return db;
}
