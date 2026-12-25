// What the student page shows, and in which order.
import { expect, test } from "vitest";
import * as make from "../ranking/testHelpers";
import { buildReview } from "../review/buildReview";
import { buildStudentPage } from "./buildStudentPage";
import type { Line, StudentDetails } from "./types";

const { day, today } = make;
let nextId = 1;

// The ranking helpers make the dates. These add what only the student page needs.
const task = (title: string, days: number, doneOn: number | null = null) => ({
  ...make.task(title, days),
  id: nextId++,
  completedAt: doneOn === null ? null : make.held(doneOn).startsAt,
});
const keyDate = (date: ReturnType<typeof make.mcat>, doneOn: number | null = null) => ({
  ...date,
  id: nextId++,
  completedAt: doneOn === null ? null : make.held(doneOn).startsAt,
});
const session = (
  { startsAt }: { startsAt: Date },
  status: "booked" | "held" | "missed" | "cancelled",
  notes: string | null = null,
) => ({ id: nextId++, startsAt, status, notes });
const contact = (type: "call" | "email" | "text", days: number, note: string | null = null) => ({
  id: nextId++,
  type,
  contactedOn: day(days),
  note,
});

function student(changes: Partial<StudentDetails> = {}): StudentDetails {
  return {
    ...make.makeStudent(),
    id: nextId++,
    lastReviewedAt: null,
    reasonsAtReview: [],
    keyDates: [],
    tasks: [],
    contacts: [],
    sessions: [session(make.held(-10), "held")],
    pronouns: null,
    homeState: null,
    school: null,
    degree: null,
    gpa: null,
    clinicalHours: null,
    researchHours: null,
    volunteerHours: null,
    experienceNotes: null,
    isReapplicant: false,
    specialties: null,
    targetSchools: null,
    goals: null,
    values: null,
    helpWanted: null,
    ...changes,
  };
}

const page = (changes: Partial<StudentDetails> = {}) => buildStudentPage(student(changes), today);
const words = (lines: Line[]) => lines.map((line) => `${line.what}: ${line.day}, ${line.when}`);
const field = (fields: { label: string }[], label: string) => fields.find((item) => item.label === label);

test("the reasons are the same ones the weekly page shows", () => {
  const maya = student({
    keyDates: [keyDate(make.deadline("Burrell secondary", -1))],
    sessions: [session(make.held(-24), "held")],
  });
  const weekly = buildReview([maya], today).urgent[0];
  expect(buildStudentPage(maya, today).review).toEqual(weekly);
  expect(weekly.reason.text).toBe("Burrell secondary missed by 1 day");
  expect(weekly.also).toEqual(["No contact for 24 days"]);
});

test("late tasks come first, most days late on top, then upcoming, and finished ones apart", () => {
  const { tasks } = page({
    tasks: [
      task("Later", 9),
      task("A bit late", -1),
      task("Done long ago", -40, -41),
      task("Very late", -12),
      task("Today", 0),
      task("Just done", -3, -2),
    ],
  });
  expect(words(tasks.late)).toEqual(["Very late: Dec 12, 12 days late", "A bit late: Dec 23, 1 day late"]);
  expect(words(tasks.upcoming)).toEqual(["Today: Dec 24, today", "Later: Jan 2, in 9 days"]);
  expect(words(tasks.finished)).toEqual(["Just done: Dec 22, finished", "Done long ago: Nov 13, finished"]);
});

test("dates and booked sessions share one list in date order", () => {
  const { dates } = page({
    keyDates: [
      keyDate(make.mcat(45)),
      keyDate(make.interview("OHSU interview", 3)),
      keyDate(make.deadline("Sent early", 5), -2),
      keyDate(make.interview("Temple interview", -13), -13),
      keyDate(make.deadline("Not sent", -1)),
    ],
    sessions: [session(make.booked(3), "booked", "after class"), session(make.held(-10), "held")],
  });
  expect(words(dates.comingUp)).toEqual([
    "Not sent: Dec 23, missed by 1 day",
    "OHSU interview: Dec 27, in 3 days",
    "Session, 12 pm: Dec 27, in 3 days",
    "MCAT: Feb 7, in 45 days",
  ]);
  expect(dates.comingUp[2].note).toBe("after class");
  expect(dates.comingUp.map((line) => [line.what, line.isFixedDate ?? false])).toContainEqual(["OHSU interview", true]);
  expect(dates.comingUp.find((line) => line.what.startsWith("Session"))?.isFixedDate).toBeFalsy();
  expect(words(dates.past)).toEqual(["Sent early: Dec 22, submitted", "Temple interview: Dec 11, 13 days ago"]);
});

test("a late evening session stays before the next day's date", () => {
  const lateEvening = { startsAt: new Date("2026-12-27T03:00:00Z") }; // 10 pm on December 26 in Eastern time.
  const { dates } = page({
    keyDates: [keyDate(make.deadline("Mercer secondary", 3))],
    sessions: [session(lateEvening, "booked")],
  });
  expect(words(dates.comingUp)).toEqual(["Session, 10 pm: Dec 26, in 2 days", "Mercer secondary: Dec 27, in 3 days"]);
});

test("sessions and contacts are one history, newest first, with the notes as written", () => {
  const { history } = page({
    sessions: [
      session(make.held(-20), "held", "went over essays.. #2 too long"),
      session(make.missed(-6), "missed"),
      session(make.held(-9), "cancelled"),
      session(make.booked(4), "booked"),
      session(make.booked(-2), "booked"),
    ],
    contacts: [contact("email", -8, "no reply yet"), contact("call", 0), contact("text", -1)],
  });
  expect(words(history)).toEqual([
    "Call: Dec 24, today",
    "Text: Dec 23, yesterday",
    "Session, not marked as held: Dec 22, 2 days ago",
    "Missed session: Dec 18, 6 days ago",
    "Email: Dec 16, 8 days ago",
    "Cancelled session: Dec 15, 9 days ago",
    "Session: Dec 4, 20 days ago",
  ]);
  expect(history[6].note).toBe("went over essays.. #2 too long");
});

test("empty fields stay in the list with no values, and zero hours is not empty", () => {
  const { profile, goals, ownWords } = page({ gpa: 3.4, researchHours: 0, clinicalHours: 1300, mcatScore: null });
  expect(field(profile, "GPA")).toMatchObject({ values: ["3.40"] });
  expect(field(profile, "Research hours")).toMatchObject({ values: ["0"] });
  expect(field(profile, "Clinical hours")).toMatchObject({ values: ["1,300"] });
  for (const label of ["School", "MCAT score", "MCAT date", "Volunteer hours", "Home state"]) {
    expect(field(profile, label)).toMatchObject({ values: [] });
  }
  expect(goals.map((item) => item.values.length)).toEqual([0, 0, 1]);
  expect(ownWords.map((item) => item.values.length)).toEqual([0, 0, 0]);
});

test("blank text counts as not recorded, and other text is kept exactly", () => {
  const { ownWords } = page({ goals: "  ", values: " Family,\nshowing up  " });
  expect(field(ownWords, "Goals")).toMatchObject({ values: [] });
  expect(field(ownWords, "Values")).toMatchObject({ values: [" Family,\nshowing up  "] });
});

test("two upcoming MCAT dates are shown together, with what doesn't match", () => {
  const { profile } = page({
    mcatScore: null,
    keyDates: [keyDate(make.mcat(73)), keyDate(make.mcat(45)), keyDate(make.mcat(-200), -200)],
  });
  expect(field(profile, "MCAT date")).toEqual({
    label: "MCAT date",
    values: ["Feb 7, 2027", "Mar 7, 2027"],
    conflict: "These don't match. Only one can be the test date.",
  });
});

test("a retake is not a conflict", () => {
  const { profile } = page({ keyDates: [keyDate(make.mcat(45)), keyDate(make.mcat(-200), -200)] });
  expect(field(profile, "MCAT date")).toEqual({ label: "MCAT date", values: ["Jun 7, 2026", "Feb 7, 2027"] });
});

test("a gap year before graduation shows both values together", () => {
  const { profile } = page({ currentStatus: "gap_year", graduationDate: new Date("2027-05-15") });
  expect(field(profile, "Status and graduation")).toEqual({
    label: "Status and graduation",
    values: ["Gap year", "Graduates May 15, 2027"],
    conflict: "These don't match. A gap year starts after graduation.",
  });
  expect(field(profile, "Status")).toBeUndefined();
});

const formNames = (lines: Line[]) => lines.map((line) => line.form?.name ?? null);

test("open tasks can be changed, finished ones can't", () => {
  const { tasks } = page({ tasks: [task("Late", -12), task("Later", 9), task("Done", -3, -2)] });
  expect(tasks.late[0].form).toMatchObject({ name: "Change date", title: "Late", date: day(-12) });
  expect(formNames([...tasks.upcoming, ...tasks.finished])).toEqual(["Change date", null]);
});

test("booked sessions and other open deadlines can be updated, exams and past dates can't", () => {
  const { dates, history } = page({
    keyDates: [
      keyDate(make.deadline("Main one", 1)),
      keyDate(make.deadline("Other one", 20)),
      keyDate(make.mcat(45)),
      keyDate(make.deadline("Sent", 5), -2),
    ],
    sessions: [
      session(make.booked(3), "booked"),
      session(make.booked(-2), "booked", "draft 2"),
      session(make.held(-9), "held"),
    ],
    contacts: [contact("call", -20)],
  });
  // The main button at the top already opens the first deadline, so its line has no second button.
  expect(formNames(dates.comingUp)).toEqual([null, "Update session", "Update deadline", null]);
  expect(formNames(dates.past)).toEqual([null]);
  expect(formNames(history)).toEqual(["Update session", null, null]);
  expect(history[0].form).toMatchObject({ notes: "draft 2" });
});

test("a session can be booked from the page, unless the main button already does that", () => {
  expect(page().bookSession).toEqual({ name: "Book session", needPrep: [] });
  expect(page({ keyDates: [keyDate(make.interview("OHSU interview", 1))] }).bookSession).toBeNull();
});
