// Each rule exactly on its limit, and one day past it.
import { expect, test } from "vitest";
import { booked, contact, day, deadline, held, interview, makeStudent, mcat, namesInOrder, reasonsFor, task } from "./testHelpers";

test.each([
  [-2, "Mercer secondary missed by 2 days"],
  [-1, "Mercer secondary missed by 1 day"],
  [0, "Mercer secondary due today"],
  [1, "Mercer secondary due tomorrow"],
  [7, "Mercer secondary due in 7 days"],
  [8, "On track"],
])("deadline in %i days: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ keyDates: [deadline("Mercer secondary", days)] }))).toEqual([expected]);
});

test.each([
  [0, "On track"],
  [-1, "Essay 1 day late"],
  [-12, "Essay 12 days late"],
])("task due in %i days: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ tasks: [task("Essay", days)] }))).toEqual([expected]);
});

test.each([
  [0, "OHSU interview today, no prep session booked"],
  [14, "OHSU interview in 14 days, no prep session booked"],
  [15, "On track"],
])("interview in %i days: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ keyDates: [interview("OHSU interview", days)] }))).toEqual([expected]);
});

test.each([
  [14, "MCAT in 14 days, no prep session booked"],
  [15, "On track"],
])("MCAT in %i days: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ keyDates: [mcat(days)] }))).toEqual([expected]);
});

test.each([
  [3, ["Interviewing", "Late task"]],
  [4, ["Late task", "Interviewing"]],
])("interview in %i days with no prep: order is %j", (days, expected) => {
  const interviewing = makeStudent({ name: "Interviewing", keyDates: [interview("OHSU interview", days)] });
  const lateTask = makeStudent({ name: "Late task", tasks: [task("Essay", -1)] });
  expect(namesInOrder([interviewing, lateTask])).toEqual(expected);
});

test.each([
  [-20, "On track"],
  [-21, "No contact for 21 days"],
  [-22, "No contact for 22 days"],
])("last contact on day %i: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ sessions: [], contacts: [contact(days)] }))).toEqual([expected]);
});

test.each([
  [7, "On track"],
  [8, "No contact for 30 days"],
])("quiet for 30 days with a session in %i days: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ sessions: [held(-30), booked(days)] }))).toEqual([expected]);
});

test.each([
  [-20, "On track"],
  [-21, "No contact for 21 days"],
])("new student with no contact yet, started on day %i: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ startedOn: day(days), sessions: [] }))).toEqual([expected]);
});

test.each([
  [-34, "On track"],
  [-35, "MCAT score not recorded"],
])("MCAT taken on day %i with no score: %s", (days, expected) => {
  expect(reasonsFor(makeStudent({ mcatScore: null, keyDates: [mcat(days)] }))).toEqual([expected]);
});

test.each([
  [-7, "On track"],
  [-8, "OHSU interview in 5 days, no prep session booked"],
])("interview in 5 days with a session held on day %i: %s", (days, expected) => {
  const student = makeStudent({ keyDates: [interview("OHSU interview", 5)], sessions: [held(days)] });
  expect(reasonsFor(student)).toEqual([expected]);
});
