// Which sessions and contacts are shown at first, and which wait behind "2 earlier notes".
import type { Line } from "./types";

// The newest one, and the ones before it up to the last thing that was written down.
// A past session that still needs held or missed is always shown, so it can't be forgotten.
export function splitNotes(history: Line[]) {
  const newestWithNote = history.findIndex((line) => line.note);
  const isShown = (line: Line, index: number) => index <= Math.max(newestWithNote, 0) || line.form !== undefined;
  return {
    shown: history.filter(isShown),
    earlier: history.filter((line, index) => !isShown(line, index)),
  };
}
