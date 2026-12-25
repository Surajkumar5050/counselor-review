import { afterEach, expect, test, vi } from "vitest";
import { KnownProblem, logProblem, pageProblem, withErrorId } from "./logProblem";

const secrets = "Maya Reyes, note: cried today, sk-ant-123, postgres://me:pass@db.example.com";
const log = vi.spyOn(console, "error").mockImplementation(() => {});
afterEach(() => log.mockClear());

const logged = () => log.mock.calls.flat().join("\n");

test("logs what failed, the kind of error, the time and an id, and nothing else", () => {
  const error = Object.assign(new TypeError(secrets, { cause: secrets }), { code: "P2024", meta: { secrets } });
  const id = logProblem("add task", error);

  expect(id).toMatch(/^[0-9a-f]{6}$/);
  expect(log).toHaveBeenCalledTimes(1);
  expect(logged()).toMatch(
    new RegExp(`^Error ${id}: could not add task, TypeError P2024, \\d{4}-\\d\\d-\\d\\dT[\\d:.]+Z$`),
  );
});

test("a private word can't get in through the name, the code or a thrown text", () => {
  logProblem("add task", Object.assign(new Error(secrets), { name: secrets, code: secrets }));
  logProblem("add task", secrets);
  logProblem("add task", { message: secrets });
  logProblem("add task", null);
  expect(logged()).not.toMatch(/Maya|cried|sk-ant|postgres|example/);
  expect(logged().match(/unknown error/g)).toHaveLength(4);
});

test("our own reasons are kept", () => {
  logProblem("suggest tasks", new KnownProblem("Claude took too long"));
  expect(logged()).toContain("could not suggest tasks, Claude took too long, ");
});

test("a page gets a new error with the same id and nothing from the old one", () => {
  const problem = pageProblem("load a student", new Error(secrets));
  expect(logged()).toContain(`Error ${problem.digest}: could not load a student`);
  expect(`${problem.message} ${problem.stack} ${problem.cause}`).not.toMatch(/Maya|sk-ant|postgres/);
});

test("the visitor sees the id, when there is one", () => {
  expect(withErrorId("Try again.", "ab12cd")).toBe("Try again. (Error ab12cd)");
  expect(withErrorId("Try again.")).toBe("Try again.");
});
