"use client";
// A button that saves something about a student and moves their row out of the list.
// The row slides away at once (see .student-row in globals.css), and comes back if saving fails.
// An urgent student's row stays, so there it doesn't slide.
import type { ButtonHTMLAttributes, MouseEvent } from "react";
import { markReviewed, undoReview } from "@/app/actions";
import { placeOf, placesNextTo } from "@/lib/focus";
import { useSave } from "./useSave";

const actions = { "mark reviewed": markReviewed, "undo review": undoReview };

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  does: keyof typeof actions;
  studentId: number;
  rowStays?: boolean;
};

export function RowSaveButton({ does, studentId, rowStays = false, className = "", ...button }: Props) {
  const { isSaving, save } = useSave();

  function onClick({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    const returnTo = rowStays ? [placeOf(currentTarget)] : placesNextTo(currentTarget);
    const note = does === "mark reviewed" ? "Reviewed" : undefined;
    save(() => actions[does](studentId), returnTo, { studentId, note });
  }

  return (
    <button
      type="button"
      {...button}
      disabled={isSaving}
      data-leaving={(isSaving && !rowStays) || undefined}
      onClick={onClick}
      className={`cursor-pointer disabled:cursor-default ${rowStays ? "disabled:opacity-60" : ""} ${className}`}
    />
  );
}
