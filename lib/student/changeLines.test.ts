// The history on the student page, in plain words.
import { expect, test } from "vitest";
import { changeLines } from "./changeLines";

const contact = (type: string) => ({
  type,
  contactedOn: "2026-12-24T00:00:00.000Z",
  note: "private words",
  removedAt: null,
});
const base = { recordType: "contacts", undoes: null, undoneBy: null, createdAt: new Date("2026-12-25T20:40:00Z") };

test("each change says what happened and when, in Eastern time", () => {
  const lines = changeLines([
    { ...base, id: 3, after: contact("call") },
    { ...base, id: 2, after: contact("email") },
    {
      ...base,
      id: 1,
      recordType: "students",
      after: { lastReviewedAt: "2026-12-22T03:00:00.000Z", reasonsAtReview: [] },
      createdAt: new Date("2026-12-22T03:00:00Z"),
    },
  ]);
  expect(lines).toEqual([
    { id: 3, what: "Logged a call from Dec 24", when: "Dec 25, 3:40 pm", state: "can undo" },
    { id: 2, what: "Logged an email from Dec 24", when: "Dec 25, 3:40 pm", state: "can undo" },
    { id: 1, what: "Marked reviewed", when: "Dec 21, 10 pm", state: "can undo" },
  ]);
});

test("an undo has its own line, and the change it undid can't be undone again", () => {
  const call = { ...base, id: 1, after: contact("text"), undoneBy: { id: 2 } };
  const undo = {
    ...base,
    id: 2,
    after: { ...contact("text"), removedAt: "2026-12-25T21:00:00.000Z" },
    undoes: { recordType: "contacts", after: contact("text") },
  };
  expect(changeLines([undo, call]).map(({ what, state }) => [what, state])).toEqual([
    ["Undid: logged a text from Dec 24", "is an undo"],
    ["Logged a text from Dec 24", "undone"],
  ]);
});
