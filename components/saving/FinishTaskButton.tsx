"use client";
// Marks a task done in one click. It saves the same way as the forms, there is just nothing to fill in.
import { useState } from "react";
import { submitForm } from "@/app/actions";
import { placesNear } from "@/lib/focus";
import { useSave } from "./useSave";

type Props = { studentId: number; taskId: number; title: string; className: string };

export function FinishTaskButton({ studentId, taskId, title, className }: Props) {
  const { isSaving, save } = useSave();
  const [formId] = useState(() => crypto.randomUUID()); // The server saves each id only once.
  const form = { action: "finish task", studentId, recordId: taskId, formId };

  return (
    <button
      type="button"
      disabled={isSaving}
      aria-label={`Mark done: ${title}`}
      onClick={(event) => save(() => submitForm(form), placesNear(event.currentTarget))}
      className={`cursor-pointer disabled:cursor-default ${className}`}
    >
      {isSaving ? "Saving…" : "Mark done"}
    </button>
  );
}
