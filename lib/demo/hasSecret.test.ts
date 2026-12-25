import { expect, test } from "vitest";
import { hasSecret } from "./hasSecret";

test("only the right secret gets in", () => {
  expect(hasSecret("Bearer right", "right")).toBe(true);
  expect(hasSecret("Bearer wrong", "right")).toBe(false);
  expect(hasSecret("right", "right")).toBe(false);
  expect(hasSecret("", "right")).toBe(false);
  expect(hasSecret(null, "right")).toBe(false);
});

test("nobody gets in when the server has no secret", () => {
  expect(hasSecret("Bearer undefined", undefined)).toBe(false);
  expect(hasSecret("Bearer ", "")).toBe(false);
  expect(hasSecret(null, undefined)).toBe(false);
});
