"use client";
// One suggested task on one line. Add opens the normal task form, already filled in. Nothing is saved before that.
import { shortDate } from "@/lib/dates";
import type { Suggestion } from "@/lib/suggestions/checkAnswer";
import { FormButton } from "../saving/FormButton";
import { smallButton } from "./smallButton";

type Props = {
  task: Suggestion & { id: string };
  studentId: number;
  studentName: string;
  onAdded: () => void;
  onIgnore: () => void;
};

export function SuggestedTask({ task, studentId, studentName, onAdded, onIgnore }: Props) {
  const date = task.dueDate ? new Date(task.dueDate) : undefined;

  return (
    <li id={task.id} className="fade-in flex min-h-11 items-center border-line not-first:border-t">
      <p className="grow py-2 pr-2 font-medium">
        {task.title}
        {date && <span className="text-[15px] font-normal whitespace-nowrap text-quiet"> {shortDate(date)}</span>}
      </p>
      <FormButton
        form={{ name: "Add task", title: task.title, date }}
        studentId={studentId}
        studentName={studentName}
        label="Add"
        about={task.title}
        onSaved={onAdded}
        className={`text-[15px] font-semibold text-accent ${smallButton}`}
      />
      <button
        type="button"
        aria-label={`Ignore: ${task.title}`}
        onClick={onIgnore}
        className={`-mr-3 text-[15px] font-medium text-quiet ${smallButton}`}
      >
        Ignore
      </button>
    </li>
  );
}
