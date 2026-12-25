"use client";
// One suggested task, with the words it came from. Add saves it like any other new task.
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
  const { isSaving, problem, form: formProps } = useFormSave({ studentId, returnTo, onSaved: onAdded });
  const date = task.dueDate ? new Date(task.dueDate) : undefined;

  return (
    <form
      id={task.id}
      aria-label={`Suggested task: ${task.title}`}
      className="fade-in flex flex-col gap-3 rounded-2xl bg-new p-3.5"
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
          type="submit"
          aria-disabled={isSaving} // Not "disabled", so the keyboard is still here if saving fails.
          className="h-11 cursor-pointer rounded-full bg-accent px-6 font-semibold text-white aria-disabled:cursor-default"
        >
          {isSaving ? "Adding…" : "Add"}
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={onIgnore}
          className="h-11 cursor-pointer rounded-full bg-white px-5 font-medium text-quiet hover:bg-highlight disabled:cursor-default"
        >
          Ignore
        </button>
      </div>
    </form>
  );
}
