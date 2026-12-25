// How ranked students are sorted into the sections of the weekly review page.
import { expect, test } from "vitest";
import { booked, day, deadline, held, interview, makeStudent, mcat, task, today } from "../ranking/testHelpers";
import type { StudentToRank } from "../ranking/types";
import { buildReview, type StudentToReview } from "./buildReview";

let nextId = 1;

function student(name: string, changes: Partial<StudentToReview> = {}): StudentToReview {
  const base: StudentToRank = makeStudent({ name });
  return { ...base, id: nextId++, lastReviewedAt: null, reasonsAtReview: [], ...changes };
}

const names = (rows: { name: string }[]) => rows.map((row) => row.name);

// Today is Thursday December 24, so the week started on Monday December 21.
const thisMonday = new Date("2026-12-21T15:00:00Z");
const lastFriday = new Date("2026-12-18T15:00:00Z");

test("each rule lands in its section", () => {
  const review = buildReview(
    [
      student("On track"),
      student("Missing info", { targetDegree: null }),
      student("No contact", { sessions: [held(-40)] }),
      student("Needs prep", { keyDates: [interview("OHSU interview", 10)] }),
      student("Late task", { tasks: [task("Essay", -1)] }),
      student("Deadline", { keyDates: [deadline("Mercer secondary", 7)] }),
    ],
    today,
  );
  expect(names(review.urgent)).toEqual(["Deadline"]);
  expect(names(review.thisWeek)).toEqual(["Late task", "Needs prep", "No contact"]);
  expect(names(review.checkInfo)).toEqual(["Missing info"]);
  expect(names(review.onTrack)).toEqual(["On track"]);
  expect(review).toMatchObject({ weekOf: "December 21", total: 6, reviewed: [] });
});

test("a reviewed student waits in Reviewed until Monday", () => {
  const essay = { tasks: [task("Essay", -5)], reasonsAtReview: ["Essay"] };
  const review = buildReview(
    [student("This week", { ...essay, lastReviewedAt: thisMonday }), student("Last week", { ...essay, lastReviewedAt: lastFriday })],
    today,
  );
  expect(names(review.reviewed)).toEqual(["This week"]);
  expect(names(review.thisWeek)).toEqual(["Last week"]);
  expect(review.thisWeek[0].newSince).toBeNull();
});

test("late Sunday evening Eastern still counts as last week", () => {
  const sundayNight = new Date("2026-12-21T03:00:00Z"); // 10 pm on Sunday in Eastern time.
  const review = buildReview([student("Sunday", { lastReviewedAt: sundayNight })], today);
  expect(review.reviewed).toEqual([]);
});

test("something new brings a reviewed student back, and says what was seen before", () => {
  const review = buildReview(
    [
      student("Maya", {
        sessions: [held(-24)],
        keyDates: [deadline("Burrell secondary", -1)],
        lastReviewedAt: thisMonday,
        reasonsAtReview: ["No contact"],
      }),
    ],
    today,
  );
  const [maya] = review.urgent;
  expect(maya.reason.text).toBe("Burrell secondary missed by 1 day");
  expect(maya).toMatchObject({ newSince: "Monday", also: [], seenBefore: ["No contact for 24 days"] });
  expect(review.reviewed).toEqual([]);
});

test("a new smaller reason shows first, but the student keeps their place", () => {
  const review = buildReview(
    [
      student("Maya", {
        targetDegree: null,
        keyDates: [deadline("Burrell secondary", 4)],
        lastReviewedAt: thisMonday,
        reasonsAtReview: ["Burrell secondary due"],
      }),
    ],
    today,
  );
  expect(review.urgent[0].reason.text).toBe("Target degree missing");
  expect(review.urgent[0].seenBefore).toEqual(["Burrell secondary due in 4 days"]);
});

test("a deadline that was close and is now missed counts as new", () => {
  const review = buildReview(
    [student("Maya", { keyDates: [deadline("Burrell secondary", -1)], lastReviewedAt: thisMonday, reasonsAtReview: ["Burrell secondary due"] })],
    today,
  );
  expect(names(review.urgent)).toEqual(["Maya"]);
});

test("a reviewed student who is now on track stays in Reviewed", () => {
  const review = buildReview([student("Leo", { lastReviewedAt: thisMonday, reasonsAtReview: ["Essay"] })], today);
  expect(names(review.reviewed)).toEqual(["Leo"]);
});

test("a normal row lists the other reasons and the stage", () => {
  const review = buildReview([student("Marcus", { keyDates: [deadline("Mercer secondary", 4)], tasks: [task("Essay", -3)] })], today);
  expect(review.urgent[0]).toMatchObject({ also: ["Essay 3 days late"], seenBefore: [], stage: "Working on essays, MD" });
});

test("on track rows say what is next, if anything", () => {
  const review = buildReview([student("Sam", { sessions: [held(-10), booked(1)] }), student("Emily")], today);
  expect(review.onTrack.map((row) => row.next)).toEqual(["session tomorrow", null]);
});

test("the stage follows the application cycle and the MCAT", () => {
  const stageOf = (changes: Partial<StudentToReview>) => buildReview([student("Test", changes)], today).onTrack[0]?.stage;
  expect(stageOf({ entryYear: 2027 })).toBe("Applied this cycle, MD");
  expect(stageOf({ entryYear: 2029, targetDegree: "DO" })).toBe("Applying later, DO");
  expect(stageOf({ entryYear: 2028, targetDegree: "MD_PhD" })).toBe("Working on essays, MD/PhD");
  expect(stageOf({ entryYear: 2028, keyDates: [mcat(60)] })).toBe("Preparing for MCAT, MD");
  expect(stageOf({ entryYear: 2028, mcatScore: null, keyDates: [mcat(-10)] })).toBe("Working on essays, MD");
});

test("missing info doesn't break the stage", () => {
  const [row] = buildReview([student("Test", { entryYear: null, targetDegree: null })], today).checkInfo;
  expect(row.stage).toBe("Cycle not set");
  const [noah] = buildReview([student("Noah", { mcatScore: null })], today).checkInfo;
  expect(noah.stage).toBe("Preparing for MCAT, MD");
});

test("no students at all is fine", () => {
  expect(buildReview([], today)).toMatchObject({ total: 0, urgent: [], onTrack: [], reviewed: [] });
});

test("the next 7 days show open dates and booked sessions, today to day 6", () => {
  const { days } = buildReview(
    [
      student("Sam", { sessions: [held(-10), booked(1)] }),
      student("Ana", { keyDates: [interview("OHSU interview", 1), deadline("Too far", 7), deadline("Missed", -1)] }),
      student("Priya", { keyDates: [mcat(6), { ...deadline("Done", 2), completedAt: day(-1) }] }),
      student("Cancelled", { sessions: [{ ...booked(3), status: "cancelled" }] }),
    ],
    today,
  );
  expect(days.map((d) => `${d.label} ${d.date}`)).toEqual(["Today 24", "Fri 25", "Sat 26", "Sun 27", "Mon 28", "Tue 29", "Wed 30"]);
  expect(days.map((d) => d.events.map((event) => `${event.name}: ${event.what}`))).toEqual([
    [],
    ["Ana: OHSU interview", "Sam: Session, 12 pm"],
    [],
    [],
    [],
    [],
    ["Priya: MCAT"],
  ]);
});
