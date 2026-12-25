// The history on the student page, in plain words.
import { expect, test } from "vitest";
import { changeInWords } from "../saving/changeInWords";
import { changeLines } from "./changeLines";

const contact = (type: string) => ({
  type,
  contactedOn: "2026-12-24T00:00:00.000Z",
  note: "private words",
  removedAt: null,
});
const base = {
  action: "log contact",
  before: null,
  undoes: null,
  undoneBy: null,
  createdAt: new Date("2026-12-25T20:40:00Z"),
};

test("each change says what happened and when, in Eastern time", () => {
  const lines = changeLines([
    { ...base, id: 3, after: contact("call") },
    { ...base, id: 2, after: contact("email") },
    { ...base, id: 1, action: "mark reviewed", after: {}, createdAt: new Date("2026-12-22T03:00:00Z") },
  ]);
  expect(lines).toEqual([
    { id: 3, what: "Logged a call from Dec 24", when: "Dec 25, 3:40 pm", state: "can undo" },
    { id: 2, what: "Logged an email from Dec 24", when: "Dec 25, 3:40 pm", state: "can undo" },
    { id: 1, what: "Marked reviewed", when: "Dec 21, 10 pm", state: "can undo" },
  ]);
});

test("an undo has its own line, and the change it undid can't be undone again", () => {
  const call = { ...base, id: 1, after: contact("text"), undoneBy: { id: 2 } };
  const undo = { ...base, id: 2, after: contact("text"), undoes: { ...base, after: contact("text") } };
  expect(changeLines([undo, call]).map(({ what, state }) => [what, state])).toEqual([
    ["Undid: logged a text from Dec 24", "is an undo"],
    ["Logged a text from Dec 24", "undone"],
  ]);
});

test("every kind of change has its own words", () => {
  const dec24 = "2026-12-24T00:00:00.000Z";
  const jan5 = "2027-01-05T00:00:00.000Z";
  const threePm = "2026-12-24T20:00:00.000Z";
  const words = (action: string, after: object, before: object | null = null) =>
    changeInWords({ action, after, before });

  expect([
    words("submit deadline", { title: "Burrell secondary" }),
    words("move deadline", { title: "Burrell secondary", date: jan5 }, { date: dec24 }),
    words("book session", { startsAt: threePm }),
    words("move session", { startsAt: "2027-01-05T14:30:00.000Z" }, { startsAt: threePm }),
    words("cancel session", { startsAt: threePm }),
    words("mark held", { startsAt: threePm }),
    words("mark missed", { startsAt: threePm }),
    words("add task", { title: "Essay" }),
    words("finish task", { title: "Essay" }),
    words("move task", { title: "Essay", dueDate: jan5 }, { dueDate: dec24 }),
    words("fix MCAT date", {
      dates: [
        { id: 1, date: dec24 },
        { id: 2, date: jan5 },
      ],
    }),
    words("add MCAT date", { dates: [{ id: 2, date: jan5 }] }),
    words("add MCAT score", { mcatScore: 511 }),
    words("fix status", { currentStatus: "senior" }, { currentStatus: "gap_year" }),
    words("fix status", { graduationDate: "2026-05-15T00:00:00.000Z" }, { graduationDate: "2027-05-15T00:00:00.000Z" }),
  ]).toEqual([
    "Marked Burrell secondary submitted",
    "Moved Burrell secondary from Dec 24 to Jan 5",
    "Booked a session for Dec 24 at 3 pm",
    "Moved a session from Dec 24 at 3 pm to Jan 5 at 9:30 am",
    "Cancelled the session on Dec 24",
    "Marked the session on Dec 24 held",
    "Marked the session on Dec 24 missed",
    "Added a task, Essay",
    "Marked Essay done",
    "Moved Essay from Dec 24 to Jan 5",
    "Set the MCAT date to Jan 5",
    "Added the MCAT date, Jan 5",
    "Added the MCAT score, 511",
    "Changed status from Gap year to Senior",
    "Changed graduation from May 15, 2027 to May 15, 2026",
  ]);
});
