// Which form a button opens, and when a session gets a warning.
import { expect, test } from "vitest";
import { rankStudents } from "../ranking/rankStudents";
import { booked, day, deadline, held, interview, makeStudent, mcat, today } from "../ranking/testHelpers";
import type { StudentToRank } from "../ranking/types";
import { bookSession, formForReason, prepWarning, updateSession } from "./forms";

function mainForm(changes: Partial<StudentToRank>) {
  const [{ student, mainReason }] = rankStudents([makeStudent(changes)], today);
  return formForReason(mainReason, student, today);
}

test("Update deadline opens the deadline in the reason, even if another has the same name", () => {
  const [later, sooner] = [deadline("Secondary", 5), deadline("Secondary", 2)];
  expect(mainForm({ keyDates: [later, sooner] })).toMatchObject({
    name: "Update deadline",
    id: sooner.id,
    date: day(2),
  });
});

test("Fix MCAT date only offers the dates that don't match", () => {
  const dates = [mcat(-200), mcat(40), mcat(70)];
  const form = mainForm({ mcatScore: null, keyDates: dates });
  expect(form).toEqual({ name: "Fix MCAT date", dates: dates.slice(1).map(({ id, date }) => ({ id, date })) });
});

test("a button without a form stays off", () => {
  expect(mainForm({ entryYear: null })).toBeNull();
});

test("a session on or after the interview gets a warning, one before it doesn't", () => {
  const needPrep = [{ title: "OHSU interview", date: day(5) }];
  expect(prepWarning(day(4), needPrep)).toBeNull();
  expect(prepWarning(day(5), needPrep)).toBe(
    "This is on the same day as the OHSU interview, so it won't count as prep.",
  );
  expect(prepWarning(day(6), needPrep)).toBe("This is after the OHSU interview, so it won't count as prep.");
  expect(prepWarning(day(6), [])).toBeNull();
});

test("the warning also covers an exam that is still far away", () => {
  const form = bookSession(makeStudent({ keyDates: [mcat(45)], sessions: [held(-10)] }), today);
  expect(form).toEqual({ name: "Book session", needPrep: [{ title: "MCAT", date: day(45) }] });
});

test("moving the only prep session warns, but not when another one already counts", () => {
  const session = (days: number, id: number) => ({ ...booked(days), id, notes: null });
  const [first, second] = [session(3, 1), session(4, 2)];
  const withSessions = (sessions: StudentToRank["sessions"]) =>
    makeStudent({ keyDates: [interview("OHSU interview", 5)], sessions: [held(-10), ...sessions] });
  expect(updateSession(first, withSessions([first]), today)).toMatchObject({ needPrep: [{ title: "OHSU interview" }] });
  expect(updateSession(first, withSessions([first, second]), today)).toMatchObject({ needPrep: [] });
});
