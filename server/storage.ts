import { MemStorage } from "./memStorage";
import { DatabaseStorage } from "./dbStorage";
import type { IStorage } from "./storageTypes";

export * from "./storageTypes";

/**
 * Postgres when DATABASE_URL is set (persistent). Without it we fall back to an in-memory store
 * in development only; in production that would silently lose all data, so we refuse to start.
 */
export const usingDatabase = !!process.env.DATABASE_URL;

if (!usingDatabase && process.env.NODE_ENV === "production") {
  throw new Error("DATABASE_URL must be set in production; the in-memory store loses all data on restart.");
}

export const storage: IStorage = usingDatabase ? new DatabaseStorage() : new MemStorage();

/** Run once at startup, before serving requests: applies migrations and seeds starter data. */
export async function initStorage(): Promise<void> {
  if (storage instanceof DatabaseStorage) {
    await storage.init();
    console.log("[storage] using PostgreSQL (data persists)");
  } else {
    console.warn("[storage] DATABASE_URL not set: using IN-MEMORY storage. All data is lost on restart.");
  }
}
