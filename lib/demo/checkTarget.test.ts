// A reset clears everything, so it must never land on the wrong database.
import { expect, test } from "vitest";
import { checkTarget } from "./checkTarget";

const local = "postgres://postgres:postgres@localhost:51214/template1";
const live = "postgresql://postgres.madeup:password@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";

test("each command only accepts its own database", () => {
  expect(checkTarget("your computer", local)).toBeNull();
  expect(checkTarget("live site", live)).toBeNull();
});

test("the everyday reset refuses the live database, or none at all", () => {
  expect(checkTarget("your computer", live)).toContain("npm run live:reset");
  expect(checkTarget("your computer", undefined)).not.toBeNull();
});

test("the live reset refuses a local database, or none at all", () => {
  expect(checkTarget("live site", local)).toContain(".env.live");
  expect(checkTarget("live site", undefined)).toContain(".env.live");
});

test("the message never shows the address", () => {
  expect(checkTarget("your computer", live)).not.toMatch(/supabase|password/);
});
