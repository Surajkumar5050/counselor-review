// What we keep from the AI's answer, using made-up answers.
import { expect, test } from "vitest";
import { checkAnswer } from "./checkAnswer";

const today = new Date("2026-12-24");
const note = "Mercer = top choice now. needs why-us para, sending me draft by Jan 5.\nask about  orgo grade";
const good = {
  title: "Send a why-us paragraph for Mercer",
  quote: "needs why-us para, sending me draft by Jan 5",
  dueDate: "2027-01-05",
  dateWords: "by Jan 5",
};

function check(tasks: unknown[], openTasks: string[] = []) {
  return checkAnswer(JSON.stringify({ tasks }), { note, openTasks, today });
}

test("a good answer is kept, with its quote and date", () => {
  expect(check([good])).toEqual([{ title: good.title, quote: good.quote, dueDate: "2027-01-05" }]);
});

test("an empty answer means no tasks", () => {
  expect(check([])).toEqual([]);
});

test.each(["", "Here are the tasks", "{}", '{"tasks":"none"}', '{"tasks":[{"title":"Send a'])(
  "a broken answer is not used: %s",
  (answer) => {
    expect(checkAnswer(answer, { note, openTasks: [], today })).toBeNull();
  },
);

test("one bad task doesn't lose the good one", () => {
  expect(check([{ title: 5 }, good])).toHaveLength(1);
});

test.each(["needs two letters by Friday", "Needs why-us para", "", " ", "para"])(
  "a quote that isn't in the note, or is too short to check, is dropped: '%s'",
  (quote) => {
    expect(check([{ ...good, quote }])).toEqual([]);
  },
);

test("a line break or double space in the note doesn't matter for the quote", () => {
  expect(check([{ ...good, quote: "by Jan 5. ask about orgo grade" }])).toHaveLength(1);
});

test("a task that is already open is dropped, whatever its capitals and punctuation", () => {
  expect(check([good], ["send a why us paragraph, for Mercer."])).toEqual([]);
});

test("the same task twice is shown once", () => {
  expect(check([good, { ...good, title: good.title.toUpperCase() }])).toHaveLength(1);
});

test("never more than 3 tasks", () => {
  const titles = ["Send draft one", "Send draft two", "Send draft three", "Send draft four"];
  expect(check(titles.map((title) => ({ ...good, title })))).toHaveLength(3);
});

test.each(["", "x".repeat(101)])("a title that can't be saved is dropped", (title) => {
  expect(check([{ ...good, title }])).toEqual([]);
});

test.each([
  ["no date", null, null],
  ["not a real date", "2027-02-30", "by Jan 5"],
  ["in the past", "2026-12-23", "by Jan 5"],
  ["too far away", "2029-01-05", "by Jan 5"],
  ["from words that aren't in the note", "2027-01-05", "next Tuesday"],
  ["with no words for it", "2027-01-05", null],
])("the task stays but the date is left empty when it is %s", (_, dueDate, dateWords) => {
  expect(check([{ ...good, dueDate, dateWords }])).toEqual([{ title: good.title, quote: good.quote, dueDate: null }]);
});
