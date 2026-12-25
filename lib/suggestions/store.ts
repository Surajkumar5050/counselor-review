// Keeps the AI's answers and limits how often it is asked.
import { countOne, visitorCode } from "../dailyCounts";
import { db } from "../db";

const perVisitor = 10; // A day.
const forEveryone = 50;

export async function findAnswer(key: string) {
  const kept = await db.suggestionAnswer.findUnique({ where: { key } });
  return kept?.answer ?? null;
}

export async function keepAnswer(key: string, answer: string) {
  await db.suggestionAnswer.upsert({ where: { key }, create: { key, answer }, update: { answer } });
}

// Uses up one of today's turns. False when this visitor, or everyone together, has none left.
export async function takeTurn(headers: Headers, today: Date) {
  const count = (visitor: string, limit: number) => countOne("suggestion_counts", today, visitor, limit);
  return (await count(visitorCode(headers, today), perVisitor)) && count("everyone", forEveryone);
}
