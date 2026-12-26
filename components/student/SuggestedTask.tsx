"use client";
// One suggested task, with the words it came from. Add saves it like any other new task.
import { useEffect, useRef } from "react";
import { easternDay } from "@/lib/dates";
import { expectedLine } from "@/lib/student/expectedLine";
import type { Suggestion } from "@/lib/suggestions/checkAnswer";
import { FormFields } from "../saving/FormFields";
import { useFormSave } from "../saving/useFormSave";

type Props = {
  task: Suggestion & { id: string };
  studentId: number;
  returnTo: string[];
  fadeDelay: number; // So the cards come in one just after the other.
  onAdded: () => void;
  onIgnore: () => void;
};

export function SuggestedTask({ task, studentId, returnTo, fadeDelay, onAdded, onIgnore }: Props) {
  const {
    isSaving,
    problem,
    form: formProps,
  } = useFormSave({
    studentId,
    returnTo,
    whatToExpect: (typed) => ({ expected: expectedLine({ name: "Add task" }, typed, easternDay(new Date())) }),
    onSaved: onAdded,
  });
  const addButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (problem) addButton.current?.focus(); // The keyboard was lost while this was hidden.
  }, [problem]);
  const date = task.dueDate ? new Date(task.dueDate) : undefined;

  return (
    <form
      id={task.id}
      hidden={isSaving} // The task is in the list by now. If saving fails, this comes back as it was.
      aria-label={`Suggested task: ${task.title}`}
      className="fade-in flex flex-col gap-3 rounded-2xl bg-new p-3.5 [[hidden]]:hidden"
      style={{ animationDelay: `${fadeDelay}ms` }}
      {...formProps}
    >
      <p className="break-words text-quiet">From the note: “{task.quote}”</p>
      <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
        <FormFields form={{ name: "Add task", title: task.title, date }} />
      </div>
      <p role="alert" className="font-medium text-late empty:hidden">
        {problem}
      </p>
      <div className="flex gap-2.5">
        <button
          ref={addButton}
          type="submit"
          className="h-11 cursor-pointer rounded-full bg-accent px-6 font-semibold text-white"
        >
          Add
        </button>
        <button
          type="button"
          onClick={onIgnore}
          className="h-11 cursor-pointer rounded-full bg-white px-5 font-medium text-quiet hover:bg-highlight"
        >
          Ignore
        </button>
      </div>
    </form>
  );
}
