// Keeps the AI's answers and counts how often it is asked. In the database, because servers on Vercel share no memory.
import { createHmac } from "node:crypto";
import { isoDay } from "../dates";
import { db } from "../db";

const perVisitor = 20; // A day.
const forEveryone = 200;

export async function findAnswer(key: string) {
  const kept = await db.suggestionAnswer.findUnique({ where: { key } });
  return kept?.answer ?? null;
}

export async function keepAnswer(key: string, answer: string) {
  await db.suggestionAnswer.upsert({ where: { key }, create: { key, answer }, update: { answer } });
}

// Uses up one of today's turns. False when this visitor, or everyone together, has none left.
export async function takeTurn(address: string, today: Date) {
  return (await countOne(today, visitorCode(address, today), perVisitor)) && countOne(today, "everyone", forEveryone);
}

// Adds one in a single step, so many clicks at once can't get past the limit.
async function countOne(today: Date, visitor: string, limit: number) {
  const counted = await db.$queryRaw<unknown[]>`
    INSERT INTO "suggestion_counts" ("day", "visitor", "count") VALUES (${isoDay(today)}::date, ${visitor}, 1)
    ON CONFLICT ("day", "visitor") DO UPDATE SET "count" = "suggestion_counts"."count" + 1
    WHERE "suggestion_counts"."count" < ${limit}
    RETURNING "count"`;
  return counted.length > 0;
}

// We never store the address. The code is new every day and can't be turned back into it without our database password.
function visitorCode(address: string, today: Date) {
  return createHmac("sha256", process.env.DATABASE_URL ?? "")
    .update(`${isoDay(today)} ${address}`)
    .digest("hex");
}
