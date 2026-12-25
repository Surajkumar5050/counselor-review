// The small buttons under a task, a deadline or a session on the student page.
import type { Line } from "@/lib/student/types";
import { FinishTaskButton } from "../saving/FinishTaskButton";
import { FormButton } from "../saving/FormButton";

export const smallButton = "h-11 shrink-0 rounded-full px-3 font-semibold text-accent hover:bg-soft";

type Props = { line: Line; studentId: number; studentName: string };

export function LineButtons({ line: { form, what, day }, studentId, studentName }: Props) {
  if (!form) return null;
  const isTask = form.name === "Change date";

  return (
    <div className="-mb-1.5 -ml-3 flex text-[15px]">
      {isTask && <FinishTaskButton studentId={studentId} taskId={form.id} title={what} className={smallButton} />}
      <FormButton
        form={form}
        studentId={studentId}
        studentName={studentName}
        label={isTask ? "Change date" : "Update"}
        about={`${what}, ${day}`}
        className={smallButton}
      />
    </div>
  );
}
