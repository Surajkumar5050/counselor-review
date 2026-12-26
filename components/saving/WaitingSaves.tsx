"use client";
// Shows the result of a save at once, a little lighter, while the server is still busy with it.
// React takes it away again when the save is over: then the real page has it, or it failed and nothing changed.
import { createContext, useContext, useOptimistic, type ReactNode } from "react";
import type { ExpectedLine, List } from "@/lib/student/expectedLine";
import type { Line } from "@/lib/student/types";

export type WaitingSave = {
  studentId: number;
  expected?: ExpectedLine | null; // The line on the student's page that is new or different.
  note?: string; // What their row will say, like "Contacted today".
};

export const lighter = "opacity-60";

type Waiting = { saves: WaitingSave[]; show: (save: WaitingSave) => void };
const Waiting = createContext<Waiting>({ saves: [], show: () => {} });
const none: WaitingSave[] = [];

export function WaitingSaves({ children }: { children: ReactNode }) {
  const [saves, show] = useOptimistic(none, (now, save: WaitingSave) => [...now, save]);
  return <Waiting value={{ saves, show }}>{children}</Waiting>;
}

// Call it inside the same transition as the save.
export const useShowWaiting = () => useContext(Waiting).show;

// The lines of a list as they will be. A new line goes where its date belongs.
export function useLines(studentId: number, lines: Line[], list?: List): (Line & { isWaiting?: boolean })[] {
  const expected = useContext(Waiting).saves.flatMap((save) =>
    save.studentId === studentId && save.expected ? [save.expected] : [],
  );
  const changed = lines.map((line) => {
    const change = expected.findLast((other) => other.line.key === line.key);
    return change ? { ...change.line, form: line.form, answer: line.answer, isWaiting: true } : line;
  });

  for (const { list: itsList, line } of expected) {
    if (itsList !== list || line.key !== "new") continue;
    const isNewestFirst = list === "history";
    const next = changed.findIndex((other) => (isNewestFirst ? other.date <= line.date : other.date > line.date));
    changed.splice(next === -1 ? changed.length : next, 0, { ...line, isWaiting: true });
  }
  return changed;
}

// The small line on a student's row or in their top box. Without words of its own it says "Saving…",
// but not on their own page when the line that changes shows it already.
export function WaitingNote({ studentId, isOwnPage = false }: { studentId: number; isOwnPage?: boolean }) {
  const save = useContext(Waiting).saves.findLast((other) => other.studentId === studentId);
  if (!save || (!save.note && isOwnPage && save.expected)) return null;
  return <p className={lighter}>{save.note ?? "Saving…"}</p>;
}
