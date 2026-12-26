import { expect, test } from "vitest";
import { splitNotes } from "./splitNotes";
import type { Line } from "./types";

const line = (what: string, note: string | null, form?: Line["form"]): Line => ({
  key: what,
  what,
  date: "2026-12-20",
  day: "Dec 20",
  when: "4 days ago",
  isRed: false,
  note,
  form,
});
const names = ({ shown, earlier }: ReturnType<typeof splitNotes>) =>
  [shown, earlier].map((lines) => lines.map(({ what }) => what));

test("only the newest one is shown", () => {
  expect(names(splitNotes([line("email", "no reply"), line("session", "debrief")]))).toEqual([["email"], ["session"]]);
});

test("a call without a note doesn't hide the last thing that was said", () => {
  const history = [line("call", null), line("session", "debrief"), line("older", "essays")];
  expect(names(splitNotes(history))).toEqual([["call", "session"], ["older"]]);
});

test("a session that still needs held or missed is always shown", () => {
  const update = { name: "Update session", id: 1, startsAt: new Date(), notes: null, needPrep: [] } as const;
  const history = [
    line("call", "fine"),
    line("not marked", null, { ...update, needPrep: [] }),
    line("older", "essays"),
  ];
  expect(names(splitNotes(history))).toEqual([["call", "not marked"], ["older"]]);
});

test("without any note only the newest one is shown", () => {
  expect(names(splitNotes([line("call", null), line("text", null)]))).toEqual([["call"], ["text"]]);
  expect(names(splitNotes([]))).toEqual([[], []]);
});
