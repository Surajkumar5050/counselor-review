// The database connections. Only server code may import this file.
import { PrismaPg } from "@prisma/adapter-pg";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import { isLocalDatabase } from "./isLocalDatabase";
import { tryTwice } from "./tryTwice";

export type Db = PrismaClient;

const longestRead = 3000; // For everything one page needs, together.

function createDb(): Db {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Encrypts the connection. Supabase signs its own certificate, so Node can't check who issued it.
    // A database on this computer has no encryption, and needs none.
    ssl: !isLocalDatabase(process.env.DATABASE_URL) && { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
    query_timeout: 6000, // No query waits forever, also not in a save. Longer than our lock_timeout of 5 seconds.
    idleTimeoutMillis: 5000,
  });
  // Vercel pauses the server between visits, and connections left open can die without a word.
  // This closes the idle ones before the pause, so the next visitor never waits on a dead one.
  attachDatabasePool(pool);
  return new PrismaClient({ adapter: new PrismaPg(pool, { disposeExternalPool: true }) });
}

// In development, files reload on every save. Keeping db here avoids opening new connections each time.
const saved = globalThis as unknown as { db?: Db };

export let db = saved.db ?? createDb();

if (process.env.NODE_ENV !== "production") saved.db = db;

// Reads what a page needs. Without an answer in time it tries once more. Never save anything in here.
export function read<T>(load: (db: Db) => Promise<T>): Promise<T> {
  const usedDb = db;
  const loadAgain = () => {
    // The old connections may be what is wrong, so everyone gets new ones from now on. The old ones close by themselves.
    if (db === usedDb) db = createDb();
    return load(db);
  };
  return tryTwice(() => load(usedDb), loadAgain, longestRead);
}
