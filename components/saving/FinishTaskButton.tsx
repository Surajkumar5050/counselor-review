"use client";
// Marks a task done in one click. It saves the same way as the forms, there is just nothing to fill in.
import { useState } from "react";
import { submitForm } from "@/app/actions";
import { easternDay } from "@/lib/dates";
import { placesNear } from "@/lib/focus";
import type { FormToOpen } from "@/lib/saving/forms";
import { expectedLine } from "@/lib/student/expectedLine";
import { useSave } from "./useSave";

type Props = { studentId: number; task: Extract<FormToOpen, { name: "Change date" }>; className: string };

export function FinishTaskButton({ studentId, task, className }: Props) {
  const { isSaving, save } = useSave();
  const [formId] = useState(() => crypto.randomUUID()); // The server saves each id only once.
  const form = { action: "finish task", studentId, recordId: task.id, formId };

  function finish(button: HTMLElement) {
    const expected = expectedLine(task, { action: form.action }, easternDay(new Date()));
    save(() => submitForm(form), placesNear(button), { studentId, expected });
  }

  return (
    <button
      type="button"
      disabled={isSaving}
      aria-label={`Mark done: ${task.title}`}
      onClick={(event) => finish(event.currentTarget)}
      className={`cursor-pointer disabled:cursor-default ${className}`}
    >
      {isSaving ? "Saving…" : "Mark done"}
    </button>
  );
}
