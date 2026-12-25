// What is sent to the AI, and nothing more.
import { expect, test } from "vitest";
import { writeQuestion } from "./prompt";

const question = {
  note: 'needs "why us" para',
  noteDay: new Date("2026-12-14"),
  today: new Date("2026-12-24"),
  openTasks: ["Order transcripts"],
};

test("only the note, its date, today's date and the open task titles are sent", () => {
  const extra = { ...question, name: "Ana", school: "Emory", mcatScore: 511 };
  expect(JSON.parse(writeQuestion(extra))).toEqual({
    note: 'needs "why us" para',
    noteDate: "Monday, 2026-12-14",
    today: "Thursday, 2026-12-24",
    openTasks: ["Order transcripts"],
  });
});

test("a long list of open tasks is cut short", () => {
  const openTasks = Array.from({ length: 80 }, (_, number) => `Task ${number}`);
  expect(JSON.parse(writeQuestion({ ...question, openTasks })).openTasks).toHaveLength(30);
});
