// Students with gaps or information that doesn't add up.
import { expect, test } from "vitest";
import { day, makeStudent, reasonsFor } from "./testHelpers";

test("a student with almost no data doesn't crash and isn't on track", () => {
  const almostEmpty = {
    name: "New Student",
    startedOn: day(0),
    currentStatus: null,
    graduationDate: null,
    mcatScore: null,
    targetDegree: null,
    entryYear: null,
    keyDates: [],
    tasks: [],
    sessions: [],
    contacts: [],
  };
  expect(reasonsFor(almostEmpty)).toEqual(["Application cycle missing", "Target degree missing"]);
});

test("a missing MCAT date is fine when they apply in a later cycle", () => {
  expect(reasonsFor(makeStudent({ mcatScore: null, entryYear: 2029 }))).toEqual(["On track"]);
});

test("a missing MCAT date is flagged when they already applied", () => {
  expect(reasonsFor(makeStudent({ mcatScore: null, entryYear: 2027 }))).toEqual(["MCAT date missing, can't check prep"]);
});

test("gap year with a graduation date still to come is a conflict", () => {
  const student = makeStudent({ currentStatus: "gap_year", graduationDate: new Date("2027-05-15") });
  expect(reasonsFor(student)).toEqual(["Marked as gap year, but graduates May 15"]);
});

test("gap year after graduating is fine", () => {
  const student = makeStudent({ currentStatus: "gap_year", graduationDate: new Date("2026-05-15") });
  expect(reasonsFor(student)).toEqual(["On track"]);
});
