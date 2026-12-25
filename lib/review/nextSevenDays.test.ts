import { expect, test } from "vitest";
import { day, deadline, interview, makeStudent, mcat, today } from "../ranking/testHelpers";
import { nextSevenDays, splitBusyDay } from "./nextSevenDays";

// Saturday December 26, with these dates and one booked session for each hour.
function saturday(keyDates: ReturnType<typeof deadline>[], sessionHours: number[]) {
  const sessions = sessionHours.map((hour) => {
    const startsAt = day(2);
    startsAt.setUTCHours(hour + 5); // Eastern time in winter.
    return { startsAt, status: "booked" as const };
  });
  // Sessions are given first, to check that the dates still come before them.
  const students = [
    ...sessions.map((session) => makeStudent({ name: "Session", sessions: [session] })),
    ...keyDates.map((keyDate) => makeStudent({ name: "Date", keyDates: [keyDate] })),
  ].map((student, index) => ({ ...student, id: index + 1 }));
  return nextSevenDays(students, today)[2];
}

const what = (events: { what: string }[]) => events.map((event) => event.what);

test("4 things in a day all show", () => {
  const { first, rest } = splitBusyDay(saturday([deadline("Burrell secondary", 2)], [9, 11, 13]).events);
  expect(what(first)).toEqual(["Burrell secondary due", "9 am session", "11 am session", "1 pm session"]);
  expect(rest).toEqual([]);
});

test("5 things in a day show 3, and 2 more behind the button", () => {
  const { first, rest } = splitBusyDay(saturday([interview("OHSU interview", 2)], [15, 9, 13, 11]).events);
  expect(what(first)).toEqual(["OHSU interview", "9 am session", "11 am session"]);
  expect(what(rest)).toEqual(["1 pm session", "3 pm session"]);
});

test("8 things in a day show 3, and 5 more behind the button", () => {
  const { first, rest } = splitBusyDay(saturday([], [9, 10, 11, 12, 13, 14, 15, 16]).events);
  expect(first).toHaveLength(3);
  expect(rest).toHaveLength(5);
});

test("a deadline, MCAT or interview is never hidden while a session is showing", () => {
  const dates = [
    deadline("Mercer secondary", 2),
    mcat(2),
    interview("Yale interview", 2),
    deadline("Yale secondary", 2),
  ];
  for (let count = 1; count <= dates.length; count++) {
    const { first, rest } = splitBusyDay(saturday(dates.slice(0, count), [8, 9, 10, 11, 12]).events);
    const isSessionShowing = first.some((event) => event.name === "Session");
    const isDateHidden = rest.some((event) => event.name === "Date");
    expect(isSessionShowing && isDateHidden).toBe(false);
  }
});

test("a deadline says due, a session starts with its time, and only fixed dates are marked", () => {
  const { events } = saturday([deadline("Mercer secondary", 2), mcat(2), interview("OHSU interview", 2)], [11]);
  expect(events.map((event) => [event.what, event.isFixedDate])).toEqual([
    ["Mercer secondary due", true],
    ["MCAT", true],
    ["OHSU interview", true],
    ["11 am session", false],
  ]);
});

test("each day has words for screen readers", () => {
  const days = nextSevenDays([], today);
  expect([days[0].inWords, days[2].inWords]).toEqual(["today", "on Saturday"]);
});
