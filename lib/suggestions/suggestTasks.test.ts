// The whole way from a note to suggestions, with a fake AI and a fake database.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { suggestTasks, type Steps } from "./suggestTasks";

const question = {
  note: "needs why-us para, sending me draft by Jan 5",
  noteDay: new Date("2026-12-14"),
  today: new Date("2026-12-24"),
  openTasks: ["Order transcripts"],
};
const goodAnswer = JSON.stringify({
  tasks: [
    {
      title: "Send a why-us paragraph",
      quote: "needs why-us para",
      dueDate: "2027-01-05",
      dateWords: "by Jan 5",
    },
  ],
});
const suggestion = { title: "Send a why-us paragraph", quote: "needs why-us para", dueDate: "2027-01-05" };

// Fake steps that remember answers and allow a few turns.
function fakeSteps({ text = goodAnswer, turns = 5 } = {}) {
  const kept = new Map<string, string>();
  return {
    findAnswer: async (key: string) => kept.get(key) ?? null,
    keepAnswer: vi.fn(async (key: string, answer: string) => void kept.set(key, answer)),
    takeTurn: vi.fn(async () => turns-- > 0),
    askAi: vi.fn<NonNullable<Steps["askAi"]>>(async () => ({ text })),
  };
}

const log = vi.spyOn(console, "error");
beforeEach(() => void log.mockReset().mockImplementation(() => {}));
afterEach(() => expect(JSON.stringify(log.mock.calls)).not.toContain("why-us")); // Never any note text in the log.

test("a good answer becomes suggestions", async () => {
  expect(await suggestTasks(question, fakeSteps())).toEqual({ tasks: [suggestion] });
});

test("nothing to do is an answer too", async () => {
  const steps = fakeSteps({ text: '{"tasks":[]}' });
  expect(await suggestTasks(question, steps)).toEqual({ tasks: [] });
  await suggestTasks(question, steps);
  expect(steps.askAi).toHaveBeenCalledTimes(1);
});

test("the same note again uses the kept answer, with no new AI call or turn", async () => {
  const steps = fakeSteps();
  await suggestTasks(question, steps);
  expect(await suggestTasks(question, steps)).toEqual({ tasks: [suggestion] });
  expect(steps.askAi).toHaveBeenCalledTimes(1);
  expect(steps.takeTurn).toHaveBeenCalledTimes(1);
});

test("a kept answer is still used the next day, but not a date that has passed", async () => {
  const steps = fakeSteps();
  await suggestTasks(question, steps);
  const later = { ...question, today: new Date("2027-01-06") };
  expect(await suggestTasks(later, steps)).toEqual({ tasks: [{ ...suggestion, dueDate: null }] });
  expect(steps.askAi).toHaveBeenCalledTimes(1);
});

test.each([
  ["the note", { note: "needs why-us para, by Jan 5. also transcripts" }],
  ["the note's date", { noteDay: new Date("2026-12-15") }],
  ["the open tasks", { openTasks: [] }],
])("a change to %s asks again", async (_, change) => {
  const steps = fakeSteps();
  await suggestTasks(question, steps);
  await suggestTasks({ ...question, ...change }, steps);
  expect(steps.askAi).toHaveBeenCalledTimes(2);
});

test("a broken answer shows a message and is not kept", async () => {
  const steps = fakeSteps({ text: "Sure! Here are" });
  expect(await suggestTasks(question, steps)).toEqual({ message: expect.stringContaining("Try again") });
  expect(steps.keepAnswer).not.toHaveBeenCalled();
});

test("when every quote is wrong, nothing shows and the answer is not kept", async () => {
  const steps = fakeSteps({ text: goodAnswer.replace("needs why-us para", "needs a why-us paragraph") });
  expect(await suggestTasks(question, steps)).toEqual({ tasks: [] });
  await suggestTasks(question, steps);
  expect(steps.askAi).toHaveBeenCalledTimes(2);
});

test("a slow or failed AI shows a message, and the log says why", async () => {
  const steps = { ...fakeSteps(), askAi: async () => ({ problem: "Claude took too long" }) };
  expect(await suggestTasks(question, steps)).toEqual({ message: expect.stringContaining("Try again") });
  expect(log).toHaveBeenCalledWith(
    expect.stringMatching(/^Error \w{6}: could not suggest tasks, Claude took too long, /),
  );
});

test("when the limit is reached, the AI is not called", async () => {
  const steps = fakeSteps({ turns: 0 });
  expect(await suggestTasks(question, steps)).toEqual({ message: expect.stringContaining("today") });
  expect(steps.askAi).not.toHaveBeenCalled();
});

test("without a key it says so, and takes no turn", async () => {
  const steps = { ...fakeSteps(), askAi: null };
  expect(await suggestTasks(question, steps)).toEqual({ message: expect.stringContaining("aren't turned on") });
  expect(steps.takeTurn).not.toHaveBeenCalled();
});

test("a very long note is never sent", async () => {
  const steps = fakeSteps();
  expect(await suggestTasks({ ...question, note: "a ".repeat(501) }, steps)).toEqual({
    message: expect.stringContaining("too long"),
  });
  expect(steps.askAi).not.toHaveBeenCalled();
});
