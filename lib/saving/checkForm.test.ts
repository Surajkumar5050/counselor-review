// Anything can be sent to the server, so bad input must be caught there.
import { expect, test } from "vitest";
import { checkForm, checkId } from "./checkForm";

const now = new Date("2026-12-25T17:00:00Z"); // Noon Eastern.
const good = {
  action: "log contact",
  studentId: 4,
  type: "call",
  date: "2026-12-25",
  note: "left a voicemail..  will try mon",
  formId: "0b0a3b52-6a0e-4c3e-9d0b-6f1f1f1f1f1f",
};
const check = (changes: object) => checkForm({ ...good, ...changes }, now);

test("a good contact passes, and the note is kept exactly as typed", () => {
  expect(check({})).toEqual({
    ok: true,
    data: { ...good, date: new Date("2026-12-25") },
  });
});

test("an empty or missing note is saved as no note", () => {
  expect(check({ note: "   " })).toMatchObject({ ok: true, data: { note: null } });
  expect(check({ note: undefined })).toMatchObject({ ok: true, data: { note: null } });
});

test("the date can't be in the future", () => {
  expect(check({ date: "2026-12-26" })).toEqual({ ok: false, message: "The date can't be in the future." });
});

test("a date that doesn't exist or is far too old is refused", () => {
  for (const date of ["2026-02-31", "", "yesterday", "2026-12-25T10:00:00Z", 20261225, null, "0202-12-25"]) {
    expect(check({ date })).toMatchObject({ ok: false });
  }
});

test("a contact without call, email or text is refused, and says what to do", () => {
  for (const type of [undefined, null, ""]) {
    expect(check({ type })).toEqual({ ok: false, message: "Pick what happened first." });
  }
});

test("only call, email or text", () => {
  expect(check({ type: "fax" })).toEqual({ ok: false, message: "Choose call, email or text." });
});

test("a very long note is refused with a clear message", () => {
  expect(check({ note: "a".repeat(1000) })).toMatchObject({ ok: true });
  expect(check({ note: "a".repeat(1001) })).toEqual({ ok: false, message: "Keep the note under 1,000 characters." });
});

test("characters the database can't store are refused", () => {
  expect(check({ note: "hi\u0000there" })).toMatchObject({ ok: false });
});

test("ids must be whole numbers the database can hold", () => {
  expect(checkId(4)).toBe(4);
  for (const id of ["4", 0, -1, 1.5, 2_147_483_648, NaN, null, undefined, { id: 4 }, [4]]) {
    expect(checkId(id)).toBeNull();
    expect(check({ studentId: id })).toMatchObject({ ok: false });
  }
});

test("something that isn't a contact at all is refused", () => {
  for (const input of [null, undefined, "call", 4, [], {}]) {
    expect(checkForm(input, now)).toMatchObject({ ok: false });
  }
});

// Every other form needs these three, plus its own fields.
const ids = { studentId: 4, formId: good.formId, recordId: 9 };
const message = (form: object) => {
  const result = checkForm({ ...ids, ...form }, now);
  return result.ok ? "ok" : result.message;
};

test("an MCAT score is a whole number from 472 to 528", () => {
  const score = (value: unknown) => message({ action: "add MCAT score", score: value });
  expect(["472", "528"].map(score)).toEqual(["ok", "ok"]);
  for (const value of ["471", "529", "", "500.5", "5e2", "abc", null, 500]) {
    expect(score(value)).toBe("Enter a score from 472 to 528.");
  }
});

test("due dates and new deadlines can't be in the past or far in the future", () => {
  for (const action of ["move task", "move deadline"]) {
    expect(message({ action, date: "2026-12-25" })).toBe("ok");
    expect(message({ action, date: "2026-12-24" })).toBe("Pick today or a later date.");
    expect(message({ action, date: "2062-12-25" })).toBe("Pick a date in the next 2 years.");
    expect(message({ action, date: "" })).toBe("Pick a date.");
  }
});

test("a task needs a short title", () => {
  const add = (title: unknown) => message({ action: "add task", title, date: "2026-12-30" });
  expect(add("Essay")).toBe("ok");
  expect(add("   ")).toBe("Write what the task is.");
  expect(add("a".repeat(101))).toBe("Keep the task under 100 characters.");
});

test("a session needs a real date and time", () => {
  const book = (time: unknown) => message({ action: "book session", date: "2026-12-30", time, note: "" });
  expect(book("09:30")).toBe("ok");
  for (const time of ["", "25:00", "9:30", "noon", undefined]) expect(book(time)).toBe("Pick a time.");
});

test("fixing the MCAT date needs a choice, and a date when it's a new one", () => {
  const fix = (keep: unknown, date?: string) => message({ action: "fix MCAT date", keep, date });
  expect([fix("12"), fix("new", "2027-03-01")]).toEqual(["ok", "ok"]);
  expect(fix("new")).toBe("Pick a date.");
  for (const keep of [undefined, "", "12; drop table", "-1"]) expect(fix(keep)).toBe("Choose a date.");
});

test("only the statuses we know", () => {
  expect(message({ action: "fix status", status: "senior", date: "2027-05-15" })).toBe("ok");
  expect(message({ action: "fix status", status: "wizard", date: "2027-05-15" })).toBe("Choose a status.");
});

test("a save with no choice is refused, and says what to do", () => {
  for (const action of [undefined, null, ""]) expect(message({ action })).toBe("Pick what happened first.");
});

test("an action we don't have, or a bad record id, is refused", () => {
  expect(message({ action: "delete student" })).toBe("Reload the page and try again.");
  expect(message({ action: "finish task", recordId: "9 OR 1=1" })).toBe("Reload the page and try again.");
});
