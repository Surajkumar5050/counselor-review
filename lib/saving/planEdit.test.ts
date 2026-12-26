// What each form changes, and the reason the ranking gives afterwards.
import { expect, test } from "vitest";
import { deadline, held, booked, day, interview, makeStudent, mcat, reasonsFor, task } from "../ranking/testHelpers";
import type { StudentToRank } from "../ranking/types";
import { checkForm, type FormInput } from "./checkForm";
import { planEdit, type Edit, type StudentRecords } from "./planEdit";

const now = new Date("2026-12-24T17:00:00Z"); // Noon Eastern on the day the test helpers call today.
const formId = "0b0a3b52-6a0e-4c3e-9d0b-6f1f1f1f1f1f";
const onDay = (days: number) => day(days).toISOString().slice(0, 10);

let nextId = 100;

function student(changes: Partial<StudentToRank> = {}): StudentRecords {
  const base = makeStudent(changes);
  return {
    ...base,
    tasks: base.tasks.map((item) => ({ ...item, id: nextId++ })),
    sessions: base.sessions.map((item) => ({ ...item, id: nextId++, notes: null })),
  };
}

// Goes the same way as a real form: the check first, then the plan.
function plan(before: StudentRecords, form: object) {
  const checked = checkForm({ studentId: 1, formId, ...form }, now);
  if (!checked.ok) return checked.message;
  return planEdit(checked.data as FormInput, before, now);
}

// Does to a student what the database would do.
function after(before: StudentRecords, form: object): StudentRecords {
  const edit = plan(before, form);
  if (typeof edit === "string") throw new Error(edit);
  return apply(before, edit);
}

function apply(before: StudentRecords, { recordType, recordId, set }: Edit): StudentRecords {
  if (recordType === "students") return { ...before, ...set };
  if (recordType === "mcat_dates") {
    const { dates } = set as { dates: { id?: number; date: Date }[] };
    const others = before.keyDates.filter((keyDate) => keyDate.type !== "mcat");
    return { ...before, keyDates: [...others, ...dates.map((item) => ({ ...mcat(0), ...item }))] };
  }
  const list = { key_dates: "keyDates", tasks: "tasks", sessions: "sessions", contacts: "contacts" }[
    recordType
  ] as "tasks";
  const records =
    recordId === null
      ? [...before[list], { id: nextId++, completedAt: null, ...set }]
      : before[list].map((item) => (item.id === recordId ? { ...item, ...set } : item));
  return { ...before, [list]: records } as StudentRecords;
}

test("Maya: once her deadline is submitted, no contact is what's left", () => {
  const maya = student({ keyDates: [deadline("Burrell secondary", -1)], sessions: [held(-24)] });
  const form = { recordId: maya.keyDates[0].id };
  expect(reasonsFor(after(maya, { action: "submit deadline", ...form }))).toEqual(["No contact for 24 days"]);
  expect(reasonsFor(after(maya, { action: "move deadline", ...form, date: onDay(3) }))).toEqual([
    "Burrell secondary due in 3 days",
    "No contact for 24 days",
  ]);
});

test("Ana: a session booked before her interview puts her on track, one on the same day or later doesn't", () => {
  const ana = student({ keyDates: [interview("OHSU interview", 1)] });
  const book = (days: number) => after(ana, { action: "book session", date: onDay(days), time: "18:00", note: "" });
  expect(reasonsFor(book(0))).toEqual(["On track"]);
  expect(reasonsFor(book(1))).toEqual(["OHSU interview tomorrow, no prep session booked"]);
  expect(reasonsFor(book(2))).toEqual(["OHSU interview tomorrow, no prep session booked"]);
});

test("Ana: on the day of her interview, booking a session today clears it", () => {
  const ana = student({ keyDates: [interview("OHSU interview", 0)] });
  expect(reasonsFor(ana)).toEqual(["OHSU interview today, no prep session booked"]);
  const booked = after(ana, { action: "book session", date: onDay(0), time: "18:00", note: "" });
  expect(reasonsFor(booked)).toEqual(["On track"]);
});

test("Zoe: picking the right date puts her on track, and undoing it brings the conflict back", () => {
  const zoe = student({ mcatScore: null, keyDates: [mcat(45), mcat(73)] });
  const conflict = reasonsFor(zoe);
  expect(conflict).toEqual(["More than one MCAT date, Feb 7 and Mar 7"]);

  const fixed = after(zoe, { action: "fix MCAT date", keep: String(zoe.keyDates[1].id) });
  expect(reasonsFor(fixed)).toEqual(["On track"]);
  expect(fixed.keyDates.map((mcat) => mcat.id)).toEqual([zoe.keyDates[1].id]);

  const dates = zoe.keyDates.map(({ id, date }) => ({ id, date })); // What the history keeps as "before".
  expect(reasonsFor(apply(fixed, { recordType: "mcat_dates", recordId: 1, set: { dates } }))).toEqual(conflict);
});

test("Zoe: a new date replaces both, and an MCAT she already took is kept", () => {
  const zoe = student({ mcatScore: null, keyDates: [mcat(-200), mcat(45), mcat(73)] });
  const fixed = after(zoe, { action: "fix MCAT date", keep: "new", date: onDay(60) });
  expect(fixed.keyDates.map((mcat) => mcat.date)).toEqual([day(-200), day(60)]);
  expect(reasonsFor(fixed)).toEqual(["On track"]);
});

test("Noah: with a date he is on track, or needs prep if it's soon", () => {
  const noah = student({ mcatScore: null });
  expect(reasonsFor(noah)).toEqual(["MCAT date missing, can't check prep"]);
  expect(reasonsFor(after(noah, { action: "add MCAT date", date: onDay(90) }))).toEqual(["On track"]);
  expect(reasonsFor(after(noah, { action: "add MCAT date", date: onDay(10) }))).toEqual([
    "MCAT in 10 days, no prep session booked",
  ]);
});

test("Tasha: changing her status or her graduation date puts her on track", () => {
  const tasha = student({ currentStatus: "gap_year", graduationDate: new Date("2027-05-15") });
  expect(reasonsFor(tasha)).toEqual(["Marked as gap year, but graduates May 15"]);
  const fix = (status: string, date: string) => after(tasha, { action: "fix status", status, date });
  expect(reasonsFor(fix("senior", "2027-05-15"))).toEqual(["On track"]);
  expect(reasonsFor(fix("gap_year", "2026-05-15"))).toEqual(["On track"]);
});

test("Fix status only saves what changed", () => {
  const tasha = student({ currentStatus: "gap_year", graduationDate: new Date("2027-05-15") });
  const fix = (status: string, date: string) => plan(tasha, { action: "fix status", status, date });
  expect(fix("senior", "2027-05-15")).toMatchObject({ set: { currentStatus: "senior" } });
  expect(Object.keys((fix("senior", "2027-05-15") as Edit).set)).toEqual(["currentStatus"]);
  expect(fix("gap_year", "2027-05-15")).toBe("Nothing is different yet. Change the status or the date.");
});

test("Devon: once the late task is done or moved, he is on track", () => {
  const devon = student({ tasks: [task("Personal statement draft", -12)] });
  const recordId = devon.tasks[0].id;
  expect(reasonsFor(after(devon, { action: "finish task", recordId }))).toEqual(["On track"]);
  expect(reasonsFor(after(devon, { action: "move task", recordId, date: onDay(7) }))).toEqual(["On track"]);
});

test("a new task is open, and shows as late once its day has passed", () => {
  const added = after(student(), { action: "add task", title: "  Send transcripts ", date: onDay(0) });
  expect(added.tasks).toMatchObject([{ title: "Send transcripts", dueDate: day(0) }]);
  expect(reasonsFor(added)).toEqual(["On track"]);
});

test("an MCAT score clears the missing score", () => {
  const caleb = student({ mcatScore: null, keyDates: [mcat(-100)] });
  expect(reasonsFor(caleb)).toEqual(["MCAT score not recorded"]);
  expect(reasonsFor(after(caleb, { action: "add MCAT score", score: "511" }))).toEqual(["On track"]);
});

test("a past session marked held counts as contact, a missed one doesn't", () => {
  const quiet = student({ sessions: [held(-30), booked(-2)] });
  const form = { recordId: quiet.sessions[1].id, note: "went well" };
  const heldNow = after(quiet, { action: "mark held", ...form });
  expect(heldNow.sessions[1]).toMatchObject({ status: "held", notes: "went well" });
  expect(reasonsFor(heldNow)).toEqual(["On track"]);
  expect(reasonsFor(after(quiet, { action: "mark missed", ...form }))).toEqual(["No contact for 30 days"]);
});

test("an upcoming session can be moved or cancelled, but not marked held yet", () => {
  const ana = student({ keyDates: [interview("OHSU interview", 5)], sessions: [held(-10), booked(3)] });
  const recordId = ana.sessions[1].id;
  const needsPrep = ["OHSU interview in 5 days, no prep session booked"];
  expect(reasonsFor(ana)).toEqual(["On track"]);
  expect(reasonsFor(after(ana, { action: "cancel session", recordId }))).toEqual(needsPrep);
  expect(reasonsFor(after(ana, { action: "move session", recordId, date: onDay(6), time: "09:00" }))).toEqual(
    needsPrep,
  );
  expect(plan(ana, { action: "mark held", recordId, note: "" })).toBe("This session hasn't started yet.");
});

test("a session from earlier today can be marked, but no longer moved or cancelled", () => {
  const thisMorning = { startsAt: new Date("2026-12-24T14:00:00Z"), status: "booked" as const };
  const sam = student({ sessions: [thisMorning] });
  const recordId = sam.sessions[0].id;
  expect(plan(sam, { action: "mark held", recordId, note: "" })).toMatchObject({ set: { status: "held" } });
  const started = "This session has already started. Mark it held or missed.";
  expect(plan(sam, { action: "cancel session", recordId })).toBe(started);
  expect(plan(sam, { action: "move session", recordId, date: onDay(2), time: "09:00" })).toBe(started);
});

test("a session can't be booked in the past, even earlier today", () => {
  const book = (time: string) => plan(student(), { action: "book session", date: onDay(0), time, note: "" });
  expect(book("11:59")).toBe("Pick a time that hasn't passed yet.");
  expect(book("12:01")).toMatchObject({ set: { startsAt: new Date("2026-12-24T17:01:00Z"), status: "booked" } });
});

test("a record that isn't this student's, or was already dealt with, is left alone", () => {
  const gone = "This was changed somewhere else. Reload the page to see it.";
  const done = student({ tasks: [{ ...task("Essay", -1), completedAt: day(-1) }], keyDates: [mcat(45), mcat(73)] });
  expect(plan(done, { action: "finish task", recordId: done.tasks[0].id })).toBe(gone);
  expect(plan(done, { action: "finish task", recordId: 999999 })).toBe(gone);
  expect(plan(done, { action: "submit deadline", recordId: done.keyDates[0].id })).toBe(gone);
  expect(plan(done, { action: "fix MCAT date", keep: "999999" })).toBe(gone);
  expect(plan(done, { action: "add MCAT date", date: onDay(90) })).toBe(gone);
  expect(plan(done, { action: "cancel session", recordId: done.sessions[0].id })).toBe(gone);
  expect(plan(student({ mcatScore: 511 }), { action: "add MCAT score", score: "500" })).toBe(gone);
});

test("saving the date it already has changes nothing", () => {
  const devon = student({ tasks: [task("Essay", 5)] });
  const form = { action: "move task", recordId: devon.tasks[0].id, date: onDay(5) };
  expect(plan(devon, form)).toBe("That's already the date. Pick a different one.");
});

test("a student can have 30 tasks, contacts and sessions, and not one more", () => {
  const many = (count: number) => ({
    tasks: Array.from({ length: count }, () => task("Essay", 5)),
    contacts: Array.from({ length: count }, () => ({ contactedOn: day(-3) })),
    sessions: Array.from({ length: count }, () => held(-10)),
  });
  const forms = [
    { action: "add task", title: "Send transcripts", date: onDay(3) },
    { action: "log contact", type: "call", date: onDay(-1), note: "" },
    { action: "book session", date: onDay(3), time: "10:00", note: "" },
  ];
  const [tasks, contacts, sessions] = forms.map((form) => plan(student(many(30)), form));
  expect(forms.map((form) => typeof plan(student(many(29)), form))).toEqual(["object", "object", "object"]);
  expect(tasks).toBe(
    "This student already has 30 tasks, the most this demo allows. Try another student, or come back after tonight's reset.",
  );
  expect(contacts).toContain("already has 30 contacts");
  expect(sessions).toContain("already has 30 sessions");
});

test("a full student can still be changed", () => {
  const full = student({ tasks: Array.from({ length: 30 }, () => task("Essay", 5)) });
  expect(plan(full, { action: "finish task", recordId: full.tasks[0].id })).toMatchObject({ recordType: "tasks" });
});
