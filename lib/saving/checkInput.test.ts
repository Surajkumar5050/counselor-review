// Anything can be sent to the server, so bad input must be caught there.
import { expect, test } from "vitest";
import { checkContact, checkId } from "./checkInput";

const today = new Date("2026-12-25");
const good = {
  studentId: 4,
  type: "call",
  date: "2026-12-25",
  note: "left a voicemail..  will try mon",
  formId: "0b0a3b52-6a0e-4c3e-9d0b-6f1f1f1f1f1f",
};
const check = (changes: object) => checkContact({ ...good, ...changes }, today);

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
    expect(checkContact(input, today)).toMatchObject({ ok: false });
  }
});
