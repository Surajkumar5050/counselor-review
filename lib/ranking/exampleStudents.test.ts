// The example students we agreed on in the plan.
import { expect, test } from "vitest";
import { rankStudents } from "./rankStudents";
import { booked, day, deadline, held, interview, makeStudent, mcat, missed, namesInOrder, reasonsFor, task, today } from "./testHelpers";

test("Maya: a deadline missed yesterday is urgent, not on track", () => {
  const maya = makeStudent({ keyDates: [deadline("Burrell secondary", -1)], sessions: [held(-24)] });
  expect(reasonsFor(maya)).toEqual(["Burrell secondary missed by 1 day", "No contact for 24 days"]);
});

test("Leo: a task due in 5 days is not a school deadline", () => {
  const leo = makeStudent({ tasks: [task("Activities list", 5)] });
  expect(reasonsFor(leo)).toEqual(["On track"]);
});

test("Ana's interview tomorrow comes before Ben's task that is 1 day late", () => {
  const ana = makeStudent({ name: "Ana", keyDates: [interview("OHSU interview", 1)] });
  const ben = makeStudent({ name: "Ben", tasks: [task("Activities list", -1)] });
  expect(reasonsFor(ana)).toEqual(["OHSU interview tomorrow, no prep session booked"]);
  expect(reasonsFor(ben)).toEqual(["Activities list 1 day late"]);
  expect(namesInOrder([ben, ana])).toEqual(["Ana", "Ben"]);
});

test("Priya: a session after the MCAT doesn't count as prep", () => {
  const priya = makeStudent({ mcatScore: null, keyDates: [mcat(12)], sessions: [held(-19), booked(13)] });
  expect(reasonsFor(priya)).toEqual(["MCAT in 12 days, no prep session booked"]);
});

test("a session on the same day as the MCAT doesn't count as prep", () => {
  const student = makeStudent({ keyDates: [mcat(12)], sessions: [held(-19), booked(12)] });
  expect(reasonsFor(student)).toEqual(["MCAT in 12 days, no prep session booked"]);
});

test("a session the evening before the MCAT counts as prep", () => {
  // 9 pm Eastern on day 11 is already day 12 in UTC.
  const eveningBefore = day(12);
  eveningBefore.setUTCHours(2);
  const student = makeStudent({ keyDates: [mcat(12)], sessions: [held(-19), { startsAt: eveningBefore, status: "booked" }] });
  expect(reasonsFor(student)).toEqual(["On track"]);
});

test("Sam: a session tomorrow means no contact warning, even after a missed session", () => {
  const sam = makeStudent({ sessions: [held(-29), missed(-6), booked(1)] });
  expect(reasonsFor(sam)).toEqual(["On track"]);
});

test("a missed session doesn't count as contact", () => {
  const student = makeStudent({ sessions: [held(-29), missed(-6)] });
  expect(reasonsFor(student)).toEqual(["No contact for 29 days"]);
});

test("Noah: a missing MCAT date is flagged when he applies next cycle", () => {
  const noah = makeStudent({ mcatScore: null });
  expect(reasonsFor(noah)).toEqual(["MCAT date missing, can't check prep"]);
});

test("Zoe: two MCAT dates are shown as a conflict", () => {
  const zoe = makeStudent({ mcatScore: null, keyDates: [mcat(73), mcat(45)] });
  expect(reasonsFor(zoe)).toEqual(["More than one MCAT date, Feb 7 and Mar 7"]);
});

test("with two MCAT dates, the earlier one decides if prep is needed", () => {
  const student = makeStudent({ mcatScore: null, keyDates: [mcat(14), mcat(10)] });
  expect(reasonsFor(student)).toEqual(["MCAT in 10 days, no prep session booked", "More than one MCAT date, Jan 3 and Jan 7"]);
});

test("every student gets a next action that fits the main reason", () => {
  const maya = makeStudent({ keyDates: [deadline("Burrell secondary", -1)] });
  const [result] = rankStudents([maya], today);
  expect(result.nextAction).toBe("Check if it was sent, then mark it submitted");
});

test("finished work is ignored", () => {
  const student = makeStudent({
    keyDates: [{ ...deadline("Mercer secondary", -3), completedAt: day(-4) }],
    tasks: [{ ...task("Essay", -10), completedAt: day(-1) }],
  });
  expect(reasonsFor(student)).toEqual(["On track"]);
});

test("an on-track student shows what's coming up next", () => {
  const student = makeStudent({ tasks: [task("School list", 14)], keyDates: [interview("OHSU interview", 20)] });
  const [result] = rankStudents([student], today);
  expect(result.nextAction).toBe("Nothing needed now. Next up: School list in 14 days");
});

test("Hannah: a mock interview she just did counts as prep", () => {
  const hannah = makeStudent({ keyDates: [interview("Wisconsin interview", 5)], sessions: [held(-1)] });
  expect(reasonsFor(hannah)).toEqual(["On track"]);
});
