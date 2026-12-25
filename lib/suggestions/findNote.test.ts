// Which note a button on the student page stands for.
import { expect, test } from "vitest";
import { findNote } from "./findNote";

const student = {
  sessions: [
    { id: 1, startsAt: new Date("2026-12-15T01:00:00Z"), notes: "session note" },
    { id: 2, startsAt: new Date("2026-12-20T15:00:00Z"), notes: null },
  ],
  contacts: [{ id: 1, contactedOn: new Date("2026-12-18"), note: "call note" }],
};

test("finds a session's note, with its US Eastern day", () => {
  expect(findNote(student, "session-1")).toEqual({ note: "session note", noteDay: new Date("2026-12-14") });
});

test("finds a contact's note", () => {
  expect(findNote(student, "contact-1")).toEqual({ note: "call note", noteDay: new Date("2026-12-18") });
});

test.each(["session-2", "session-9", "task-1", "contact-", "", null, 5, { key: "session-1" }])(
  "finds nothing for %s",
  (line) => {
    expect(findNote(student, line)).toBeNull();
  },
);
