// The small buttons under a task, a deadline, a session or a contact on the student page.
import type { Line } from "@/lib/student/types";
import { FinishTaskButton } from "../saving/FinishTaskButton";
import { FormButton } from "../saving/FormButton";
import { SuggestTasks } from "./SuggestTasks";

export const smallButton = "h-11 shrink-0 rounded-full px-3 font-semibold text-accent hover:bg-soft";

type Props = { line: Line; studentId: number; studentName: string };

export function LineButtons({
  line: { key, form, what, day, note, hasSavedAnswer = false },
  studentId,
  studentName,
}: Props) {
  if (!form && !note) return null;

  const about = `${what}, ${day}`;

  return (
    <div className="-mb-1.5 -ml-3 flex flex-wrap text-[15px]">
      {form?.name === "Change date" && (
        <FinishTaskButton studentId={studentId} taskId={form.id} title={what} className={smallButton} />
      )}
      {form && (
        <FormButton
          form={form}
          studentId={studentId}
          studentName={studentName}
          label={form.name === "Change date" ? "Change date" : "Update"}
          about={about}
          className={smallButton}
        />
      )}
      {note && <SuggestTasks studentId={studentId} line={key} about={about} hasSavedAnswer={hasSavedAnswer} />}
    </div>
  );
}
