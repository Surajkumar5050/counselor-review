// Which notes already have a saved answer, so their suggestions can show straight away.
import { expect, test } from "vitest";
import { savedNotes } from "./savedNotes";
import { suggestTasks } from "./suggestTasks";

const student = {
  sessions: [{ id: 1, startsAt: new Date("2026-12-14T15:00:00Z"), notes: "sending me the draft" }],
  contacts: [
    { id: 1, contactedOn: new Date("2026-12-18"), note: "will ask Dr. Lee for a letter" },
    { id: 2, contactedOn: new Date("2026-12-19"), note: null },
  ],
  tasks: [
    { title: "Order transcripts", completedAt: null },
    { title: "Old task", completedAt: new Date("2026-12-01") },
  ],
};

// Asks a fake AI about the session note, and keeps the answer in a fake database.
async function answerSessionNote() {
  const kept = new Map<string, string>();
  const question = {
    note: "sending me the draft",
    noteDay: new Date("2026-12-14"),
    today: new Date("2026-12-24"),
    openTasks: ["Order transcripts"],
  };
  await suggestTasks(question, {
    findAnswer: async () => null,
    keepAnswer: async (key, answer) => void kept.set(key, answer),
    takeTurn: async () => true,
    askAi: async () => ({ text: '{"tasks":[]}' }),
  });
  return async (keys: string[]) => keys.filter((key) => kept.has(key));
}

test("only the note that was answered before counts as saved", async () => {
  const findSavedKeys = await answerSessionNote();
  expect(await savedNotes(student, findSavedKeys)).toEqual(["session-1"]);
});

test("a new open task means asking again, so it no longer counts", async () => {
  const findSavedKeys = await answerSessionNote();
  const tasks = [...student.tasks, { title: "New task", completedAt: null }];
  expect(await savedNotes({ ...student, tasks }, findSavedKeys)).toEqual([]);
});
