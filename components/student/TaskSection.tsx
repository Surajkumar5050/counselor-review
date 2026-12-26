// What the student owes the counselor: late first, then upcoming. Finished ones stay closed.
import type { StudentPageData } from "@/lib/student/buildStudentPage";
import { FormButton } from "../saving/FormButton";
import { smallButton } from "./LineButtons";
import { LineList } from "./LineList";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";

type Props = { studentId: number; studentName: string; tasks: StudentPageData["tasks"] };

export function TaskSection({ tasks, ...student }: Props) {
  const open = [...tasks.late, ...tasks.upcoming];

  return (
    <Section
      title="Tasks"
      button={<FormButton form={{ name: "Add task" }} {...student} className={`-my-1.5 -mr-3 ${smallButton}`} />}
    >
      <LineList lines={open} list="tasks" empty="No open tasks" {...student} />
      {tasks.finished.length > 0 && (
        <SmallFold closedLabel={`${tasks.finished.length} finished`}>
          <LineList lines={tasks.finished} {...student} />
        </SmallFold>
      )}
    </Section>
  );
}
