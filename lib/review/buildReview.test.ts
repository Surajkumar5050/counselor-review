// How ranked students are sorted into the sections of the weekly review page.
import { describe, expect, test } from "vitest";
import { booked, contact, day, deadline, held, interview, makeStudent, mcat, task, today } from "../ranking/testHelpers";
import type { StudentToRank } from "../ranking/types";
import { buildReview, reasonsToSave, reviewedInWords, reviewStudent, urgentUntil, type StudentToReview } from "./buildReview";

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

test("the find box gets everyone with their main reason, also on track and reviewed", () => {
  const { toFind } = buildReview(
    [
      student("On track"),
      student("Reviewed", { tasks: [task("Essay", -5)], lastReviewedAt: thisMonday, reasonsAtReview: ["Essay"] }),
      student("Deadline", { keyDates: [deadline("Mercer secondary", 7)] }),
    ],
    today,
  );
  expect(toFind.map(({ name, reason }) => `${name}: ${reason}`)).toEqual([
    "Deadline: Mercer secondary due in 7 days",
    "Reviewed: Essay 5 days late",
    "On track: On track",
  ]);
});

test("the number who need you leaves out on track and reviewed students", () => {
  const late = { tasks: [task("Essay", -5)] };
  const students = [student("Late", late), student("Missing info", { targetDegree: null }), student("On track")];
  expect(buildReview(students, today).needYou).toBe(2);
  students[0] = student("Late", { ...late, lastReviewedAt: thisMonday, reasonsAtReview: ["Essay"] });
  expect(buildReview(students, today).needYou).toBe(1);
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

describe("a reviewed student with an urgent problem", () => {
  const reviewed = { lastReviewedAt: thisMonday, reasonsAtReview: ["Burrell secondary", "No contact"] };
  const missed = deadline("Burrell secondary", -1);
  const sent = { ...missed, completedAt: today };
  const quiet = { sessions: [held(-24)] }; // No contact for 24 days, like Maya.
  const marcus = student("Marcus", { keyDates: [deadline("Mercer secondary", 4)] });
  const maya = (changes: Partial<StudentToReview>) => student("Maya", { keyDates: [missed], ...quiet, ...reviewed, ...changes });

  test("stays in Urgent, after those not reviewed yet, and in one place only", () => {
    const review = buildReview([maya({}), marcus], today);
    expect(names(review.urgent)).toEqual(["Marcus", "Maya"]);
    expect(review.urgent.map((row) => row.isReviewed)).toEqual([false, true]);
    expect(review.urgent[1].form?.name).toBe("Update deadline");
    expect(review.reviewed).toEqual([]);
  });

  test("counts as reviewed, and still as someone who needs you", () => {
    const before = buildReview([maya({ lastReviewedAt: null }), marcus], today);
    const after = buildReview([maya({}), marcus], today);
    expect([before.needYou, before.reviewedCount, before.urgent.length]).toEqual([2, 0, 2]);
    expect([after.needYou, after.reviewedCount, after.urgent.length]).toEqual([2, 1, 2]);
  });

  test("moves to Reviewed once it's fixed, if everything else was there at the review", () => {
    const review = buildReview([maya({ keyDates: [sent] }), marcus], today);
    expect(names(review.urgent)).toEqual(["Marcus"]);
    expect(names(review.reviewed)).toEqual(["Maya"]);
    expect(review.needYou).toBe(1);
  });

  test("shows as new in the right group once it's fixed, if something else came up since", () => {
    const review = buildReview([maya({ keyDates: [sent], tasks: [task("Essay", -1)] })], today);
    expect(names(review.thisWeek)).toEqual(["Maya"]);
    expect(review.thisWeek[0]).toMatchObject({ newSince: "Monday", isReviewed: false });
    expect(review.reviewed).toEqual([]);
  });
});

test("the line at the bottom counts everyone reviewed, like the top, and says who is still in Urgent", () => {
  expect(reviewedInWords(1, 0)).toBe("1 reviewed");
  expect(reviewedInWords(1, 1)).toBe("1 reviewed, still in Urgent");
  expect(reviewedInWords(2, 2)).toBe("2 reviewed, still in Urgent");
  expect(reviewedInWords(5, 1)).toBe("5 reviewed, 1 still in Urgent");
});

test("what has to happen before an urgent student leaves Urgent", () => {
  const until = (changes: Partial<StudentToReview>) => urgentUntil(student("Test", changes), today);
  expect(until({ keyDates: [deadline("Burrell secondary", -1)] })).toBe("Burrell secondary is fixed");
  expect(until({ keyDates: [deadline("Mercer secondary", 4)] })).toBe("Mercer secondary is submitted");
  expect(until({ keyDates: [interview("OHSU interview", 1)] })).toBe("OHSU interview has a prep session");
  expect(until({ tasks: [task("Essay", -12)] })).toBeNull();
  expect(until({})).toBeNull();
});

test("a reviewed student who is now on track stays in Reviewed", () => {
  const review = buildReview([student("Leo", { lastReviewedAt: thisMonday, reasonsAtReview: ["Essay"] })], today);
  expect(names(review.reviewed)).toEqual(["Leo"]);
});

test("a normal row lists the other reasons and the stage", () => {
  const review = buildReview([student("Marcus", { keyDates: [deadline("Mercer secondary", 4)], tasks: [task("Essay", -3)] })], today);
  expect(review.urgent[0]).toMatchObject({ also: ["Essay 3 days late"], seenBefore: [], stage: "Working on essays, MD" });
});

test("a contact shows as today's only on its own day, and a session isn't one", () => {
  const contactedToday = (changes: Partial<StudentToReview>, onDay = today) =>
    reviewStudent(student("Devon", { tasks: [task("Essay", -12)], ...changes }), onDay).contactedToday;
  expect(contactedToday({ contacts: [contact(-9), contact(0)] })).toBe(true);
  expect(contactedToday({ contacts: [contact(0)] }, day(1))).toBe(false);
  expect(contactedToday({ contacts: [contact(-1)] })).toBe(false);
  expect(contactedToday({ sessions: [held(0)] })).toBe(false);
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
    ["Ana: OHSU interview", "Sam: 12 pm session"],
    [],
    [],
    [],
    [],
    ["Priya: MCAT"],
  ]);
});

// What "Mark reviewed" does to a student.
function markReviewed(before: StudentToReview, when: Date): StudentToReview {
  return { ...before, lastReviewedAt: when, reasonsAtReview: reasonsToSave(before, today) };
}

test("mark reviewed saves every reason without its time words, and nothing when on track", () => {
  const maya = student("Maya", { keyDates: [deadline("Burrell secondary", -1)], tasks: [task("Essay", -5)] });
  expect(reasonsToSave(maya, today)).toEqual(["Burrell secondary", "Essay"]);
  expect(reasonsToSave(student("On track"), today)).toEqual([]);
});

test("after mark reviewed they stay away as days pass, until something new comes up", () => {
  const reviewed = markReviewed(student("Maya", { tasks: [task("Essay", -5)] }), thisMonday);
  expect(names(buildReview([reviewed], day(2)).reviewed)).toEqual(["Maya"]);

  const newLateTask = { ...reviewed, tasks: [...reviewed.tasks, task("Activities list", -1)] };
  const [row] = buildReview([newLateTask], today).thisWeek;
  expect(row).toMatchObject({ newSince: "Monday", isReviewed: false });
  expect(row.reason.text).toBe("Activities list 1 day late");
});

test("an on track student comes back when they get their first reason", () => {
  const reviewed = markReviewed(student("Leo"), thisMonday);
  const late = { ...reviewed, tasks: [task("Essay", -1)] };
  expect(names(buildReview([late], today).thisWeek)).toEqual(["Leo"]);
});

test("every review starts fresh at midnight Eastern on Monday, in winter and summer", () => {
  const contacts = [{ contactedOn: new Date("2027-01-02") }, { contactedOn: new Date("2027-07-02") }]; // So "No contact" stays quiet.
  const reviewedOn = (when: string) => [student("Ben", { contacts, lastReviewedAt: new Date(when) })];
  // Monday January 4 starts at 5:00 UTC in winter. Monday July 5 starts at 4:00 UTC in summer.
  expect(buildReview(reviewedOn("2027-01-04T04:59:00Z"), new Date("2027-01-04")).reviewed).toHaveLength(0);
  expect(buildReview(reviewedOn("2027-01-04T05:00:00Z"), new Date("2027-01-04")).reviewed).toHaveLength(1);
  expect(buildReview(reviewedOn("2027-07-05T03:59:00Z"), new Date("2027-07-05")).reviewed).toHaveLength(0);
  expect(buildReview(reviewedOn("2027-07-05T04:00:00Z"), new Date("2027-07-05")).reviewed).toHaveLength(1);
});

test("logging a contact clears no contact, but a late essay keeps them in the list", () => {
  const quiet = { tasks: [task("Essay", -5)], sessions: [held(-30)] };
  expect(buildReview([student("Devon", quiet)], today).thisWeek[0].also).toEqual(["No contact for 30 days"]);
  const [row] = buildReview([student("Devon", { ...quiet, contacts: [contact(0)] })], today).thisWeek;
  expect(row.reason.text).toBe("Essay 5 days late");
  expect(row.also).toEqual([]);
});
