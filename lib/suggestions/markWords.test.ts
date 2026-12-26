import { expect, test } from "vitest";
import { markWords } from "./markWords";

const marked = (note: string, quotes: string[]) =>
  markWords(note, quotes)
    .map(({ text, isMarked }) => (isMarked ? `[${text}]` : text))
    .join("");
const note = "hospice = most meaningful.  send the\nlist (v2) by Friday, call Dr. Lee";

test("marks the exact words, also over a line break", () => {
  expect(marked(note, ["send the list (v2)", "call Dr. Lee"])).toBe(
    "hospice = most meaningful.  [send the\nlist (v2)] by Friday, [call Dr. Lee]",
  );
});

test("words that overlap become one mark", () => {
  expect(marked("send the list by Friday", ["send the list", "list by Friday"])).toBe("[send the list by Friday]");
});

test("nothing to mark leaves the note as it is", () => {
  expect(markWords(note, [])).toEqual([{ text: note, isMarked: false }]);
  expect(marked(note, ["not in here"])).toBe(note);
});
