// When Save has to wait, and what it says if it's pressed too early.
import { expect, test } from "vitest";
import type { FormToOpen } from "./forms";
import { whatIsMissing } from "./whatIsMissing";

const now = new Date("2026-12-25T17:00:00Z"); // Noon Eastern.
const missing = (form: FormToOpen, typed: Record<string, string>) => whatIsMissing(form, typed, now);

test("a deadline needs a choice, and a new date when it moves", () => {
  const deadline: FormToOpen = {
    name: "Update deadline",
    id: 1,
    title: "Mercer secondary",
    date: new Date("2026-12-29"),
  };
  expect(missing(deadline, {})).toBe("Pick what happened first.");
  expect(missing(deadline, { action: "submit deadline" })).toBeNull();
  expect(missing(deadline, { action: "move deadline" })).toBe("Pick the new date first.");
  expect(missing(deadline, { action: "move deadline", date: "2026-12-29" })).toBe(
    "That's already the date. Pick a different one.",
  );
  expect(missing(deadline, { action: "move deadline", date: "2027-01-05" })).toBeNull();
});

test("a past session needs held or missed", () => {
  const past: FormToOpen = {
    name: "Update session",
    id: 1,
    startsAt: new Date("2026-12-24T20:00:00Z"),
    notes: null,
    needPrep: [],
  };
  expect(missing(past, { note: "went well" })).toBe("Pick what happened first.");
  expect(missing(past, { action: "mark missed" })).toBeNull();
});

test("fixing the MCAT date needs the right one, and a date when it's another", () => {
  const mcat: FormToOpen = { name: "Fix MCAT date", dates: [{ id: 7, date: new Date("2027-02-08") }] };
  expect(missing(mcat, {})).toBe("Pick the right date first.");
  expect(missing(mcat, { keep: "7" })).toBeNull();
  expect(missing(mcat, { keep: "new", date: "" })).toBe("Pick the new date first.");
  expect(missing(mcat, { keep: "new", date: "2027-03-01" })).toBeNull();
});

test("a contact needs call, email or text. The date can stay today", () => {
  expect(missing({ name: "Log contact" }, { date: "2026-12-25", note: "left a voicemail" })).toBe(
    "Pick what happened first.",
  );
  expect(missing({ name: "Log contact" }, { type: "email", date: "2026-12-25" })).toBeNull();
});

test("forms where an untouched save does no harm don't wait", () => {
  const coming = new Date("2026-12-29T18:00:00Z");
  expect(missing({ name: "Fix status", status: "senior", graduationDate: coming }, {})).toBeNull();
  expect(missing({ name: "Update session", id: 1, startsAt: coming, notes: null, needPrep: [] }, {})).toBeNull();
});
