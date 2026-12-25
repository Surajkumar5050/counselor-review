// The one database connection. Only server code may import this file.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { isLocalDatabase } from "./isLocalDatabase";

function createDb() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    // Encrypts the connection. Supabase signs its own certificate, so Node can't check who issued it.
    // A database on this computer has no encryption, and needs none.
    ssl: !isLocalDatabase(process.env.DATABASE_URL) && { rejectUnauthorized: false },
    connectionTimeoutMillis: 8000, // If the database is down, give up and show a message instead of loading forever.
  });
  return new PrismaClient({ adapter });
}

// In development, files reload on every save. Keeping db here avoids opening a new connection each time.
const saved = globalThis as unknown as { db?: PrismaClient };

export const db = saved.db ?? createDb();

if (process.env.NODE_ENV !== "production") saved.db = db;
