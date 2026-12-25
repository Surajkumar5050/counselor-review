import { expect, test } from "vitest";
import { isLocalDatabase } from "./isLocalDatabase";

test("a database on this computer is local", () => {
  expect(isLocalDatabase("postgres://user:password@localhost:51214/test?sslmode=disable")).toBe(true);
  expect(isLocalDatabase("postgresql://user:password@127.0.0.1:5432/test")).toBe(true);
});

test("Supabase is never local, however the address is written", () => {
  expect(isLocalDatabase("postgresql://postgres.abc:password@aws-0-eu-west-1.pooler.supabase.com:6543/postgres")).toBe(
    false,
  );
  expect(isLocalDatabase("postgresql://postgres:localhost@db.abc.supabase.co:5432/localhost")).toBe(false);
  expect(isLocalDatabase("postgresql://user:password@localhost.supabase.co:5432/postgres")).toBe(false);
  // The Postgres driver would use this host instead of the first one.
  expect(isLocalDatabase("postgresql://user:password@localhost:5432/test?host=db.abc.supabase.co")).toBe(false);
});

test("a missing or broken address is not local", () => {
  expect(isLocalDatabase(undefined)).toBe(false);
  expect(isLocalDatabase("")).toBe(false);
  expect(isLocalDatabase("not an address")).toBe(false);
});
