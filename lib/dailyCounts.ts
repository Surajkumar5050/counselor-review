// Counts what each visitor does in a day, for the limits. In the database, because servers on Vercel share no memory.
import { createHmac } from "node:crypto";
import { Prisma } from "../generated/prisma/client";
import { isoDay } from "./dates";
import { db } from "./db";

type Table = "suggestion_counts" | "save_counts";

// Adds one in a single step, so many clicks at once can't get past the limit. False when the limit is reached.
export async function countOne(table: Table, today: Date, visitor: string, limit: number) {
  const name = Prisma.raw(`"${table}"`);
  const counted = await db.$queryRaw<unknown[]>`
    INSERT INTO ${name} ("day", "visitor", "count") VALUES (${isoDay(today)}::date, ${visitor}, 1)
    ON CONFLICT ("day", "visitor") DO UPDATE SET "count" = ${name}."count" + 1
    WHERE ${name}."count" < ${limit}
    RETURNING "count"`;
  return counted.length > 0;
}

// We never store the address. The code is new every day and can't be turned back into it without our database password.
export function visitorCode(headers: Headers, today: Date) {
  const address = headers.get("x-real-ip") ?? "unknown"; // Vercel sets this one itself.
  return createHmac("sha256", process.env.DATABASE_URL ?? "")
    .update(`${isoDay(today)} ${address}`)
    .digest("hex");
}
