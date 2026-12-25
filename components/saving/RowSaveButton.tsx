"use client";
// A button that saves something about a student and moves their row out of the list.
// The row slides away at once (see .student-row in globals.css), and comes back if saving fails.
import type { ButtonHTMLAttributes } from "react";
import { markReviewed, undoReview } from "@/app/actions";
import { placesNextTo } from "@/lib/focus";
import { useSave } from "./useSave";

const actions = { "mark reviewed": markReviewed, "undo review": undoReview };

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { does: keyof typeof actions; studentId: number };

export function RowSaveButton({ does, studentId, className = "", ...button }: Props) {
  const { isSaving, save } = useSave();

  return (
    <button
      type="button"
      {...button}
      disabled={isSaving}
      data-leaving={isSaving || undefined}
      onClick={(event) => save(() => actions[does](studentId), placesNextTo(event.currentTarget))}
      className={`cursor-pointer disabled:cursor-default ${className}`}
    />
  );
}
