import { beforeEach, expect, test, vi } from "vitest";
import { tryTwice } from "./tryTwice";

const never = () => new Promise<string>(() => {}); // A database that doesn't answer.
const longestWait = 20;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("a quick answer is used, and nothing is tried again", async () => {
  const again = vi.fn(async () => "second");
  expect(await tryTwice(async () => "first", again, longestWait)).toBe("first");
  expect(again).not.toHaveBeenCalled();
});

test("one answer that never comes is tried once more", async () => {
  const again = vi.fn(async () => "second");
  expect(await tryTwice(never, again, longestWait)).toBe("second");
  expect(again).toHaveBeenCalledTimes(1);
});

test("an error is tried once more too", async () => {
  const broken = async () => {
    throw new Error("connection closed");
  };
  expect(await tryTwice(broken, async () => "second", longestWait)).toBe("second");
});

test("after two tries it stops with an error, so the page can show its message", async () => {
  const again = vi.fn(never);
  await expect(tryTwice(never, again, longestWait)).rejects.toThrow("no answer in time");
  expect(again).toHaveBeenCalledTimes(1);
});
