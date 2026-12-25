// Decides if a change can still be undone. Nothing here touches the database.
import { isDeepStrictEqual } from "node:util";

type SavedChange = {
  after: unknown; // The record's fields right after the change.
  undoesId: number | null; // Set when this change is itself an undo.
  isUndone: boolean;
};

// Null when it's fine to undo. Otherwise a message for the counselor.
export function whyNotUndo(change: SavedChange, recordNow: object | null) {
  if (change.undoesId !== null) return "An undo can't be undone.";
  if (change.isUndone) return "This was already undone.";
  if (!recordNow || !isStillTheSame(change.after, recordNow)) {
    return "This was changed again later, so it wasn't undone.";
  }
  return null;
}

// Only compares the fields that were saved with the change.
function isStillTheSame(after: unknown, recordNow: object) {
  const now = asJson(recordNow);
  return Object.entries(asJson(after)).every(([field, value]) => isDeepStrictEqual(now[field], value));
}

// Dates become text, the same way they are kept in the history.
function asJson(value: unknown): Record<string, unknown> {
  return JSON.parse(JSON.stringify(value ?? {}));
}
