import { describe, expect, test } from "vitest";
import { expectedLine } from "./expectedLine";

const today = new Date("2026-12-26");
const day = (date: string) => new Date(date);

describe("what a line says while a save is on its way", () => {
  test("a new task goes in the tasks", () => {
    const typed = { action: "add task", title: "Send transcript", date: "2027-01-05" };
    expect(expectedLine({ name: "Add task" }, typed, today)).toMatchObject({
      list: "next",
      line: { what: "Send transcript", day: "Jan 5", when: "in 10 days", date: "2027-01-05" },
    });
  });

  test("a contact goes in the history with its note", () => {
    const typed = { action: "log contact", type: "email", date: "2026-12-26", note: "Asked about essays" };
    expect(expectedLine({ name: "Log contact" }, typed, today)).toMatchObject({
      list: "history",
      line: { what: "Email", day: "Dec 26", when: "today", note: "Asked about essays" },
    });
  });

  test("a new session goes in the dates, with its time", () => {
    const typed = { action: "book session", date: "2026-12-27", time: "15:30", note: "" };
    expect(expectedLine({ name: "Book session", needPrep: [] }, typed, today)).toMatchObject({
      list: "next",
      line: { what: "Session, 3:30 pm", day: "Dec 27", when: "tomorrow", note: null },
    });
  });

  test("Add can be a task or a session", () => {
    const form = { name: "Add" as const, needPrep: [] };
    const task = { action: "add task", title: "Send transcript", date: "2027-01-05" };
    expect(expectedLine(form, task, today)).toMatchObject({ list: "next", line: { what: "Send transcript" } });
    const session = { action: "book session", date: "2026-12-27", time: "09:00" };
    expect(expectedLine(form, session, today)).toMatchObject({ list: "next", line: { what: "Session, 9 am" } });
  });

  test("a task that moves or is done stays the same line", () => {
    const form = { name: "Change date", id: 5, title: "Essay", date: day("2026-12-20") } as const;
    expect(expectedLine(form, { action: "move task", date: "2026-12-28" }, today)).toMatchObject({
      line: { key: "task-5", what: "Essay", day: "Dec 28", when: "in 2 days" },
    });
    expect(expectedLine(form, { action: "finish task" }, today)).toMatchObject({
      line: { key: "task-5", what: "Essay", day: "Dec 26", when: "finished" },
    });
  });

  test("a deadline can be submitted or moved", () => {
    const form = { name: "Update deadline", id: 7, title: "Mercer secondary", date: day("2026-12-25") } as const;
    expect(expectedLine(form, { action: "submit deadline" }, today)).toMatchObject({
      line: { key: "date-7", what: "Mercer secondary", when: "submitted" },
    });
    expect(expectedLine(form, { action: "move deadline", date: "2026-12-29" }, today)).toMatchObject({
      line: { key: "date-7", what: "Mercer secondary due", day: "Dec 29", when: "in 3 days", isRed: true },
    });
  });

  test("a session can be held, missed, cancelled or moved", () => {
    const startsAt = new Date("2026-12-28T16:00:00Z"); // 11 am in New York.
    const form = { name: "Update session", id: 9, startsAt, notes: "Bring essays", needPrep: [] } as const;
    const whatItSays = (typed: Record<string, string>) => expectedLine({ ...form, needPrep: [] }, typed, today)?.line;
    expect(whatItSays({ action: "mark held", note: "Went well" })).toMatchObject({
      what: "Session",
      note: "Went well",
    });
    expect(whatItSays({ action: "mark missed", note: "" })).toMatchObject({ what: "Missed session", note: null });
    expect(whatItSays({ action: "cancel session" })).toMatchObject({ what: "Cancelled session", note: "Bring essays" });
    expect(whatItSays({ action: "move session", date: "2026-12-30", time: "09:00" })).toMatchObject({
      key: "session-9",
      what: "Session, 9 am",
      day: "Dec 30",
    });
  });

  test("other forms have no line of their own", () => {
    expect(expectedLine({ name: "Add MCAT score" }, { action: "add MCAT score", score: "510" }, today)).toBeNull();
  });
});
