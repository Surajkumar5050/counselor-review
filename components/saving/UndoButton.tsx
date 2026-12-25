"use client";
// Undoes one change in a student's history.
import { undoChange } from "@/app/actions";
import { placeOf } from "@/lib/focus";
import { useSave } from "./useSave";

export function UndoButton({ changeId, what }: { changeId: number; what: string }) {
  const { isSaving, save } = useSave();

  return (
    <button
      type="button"
      disabled={isSaving}
      aria-label={`Undo: ${what}`}
      onClick={(event) => save(() => undoChange(changeId), [placeOf(event.currentTarget)])}
      className="h-11 shrink-0 cursor-pointer rounded-full px-3 font-semibold text-accent hover:bg-soft disabled:cursor-default"
    >
      {isSaving ? "Undoing…" : "Undo"}
    </button>
  );
}
