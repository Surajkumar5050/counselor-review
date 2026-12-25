// What the student owes the counselor: late first, then upcoming. Finished ones stay closed.
import type { StudentPageData } from "@/lib/student/buildStudentPage";
import { LineList } from "./LineList";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";

export function TaskSection({ tasks }: { tasks: StudentPageData["tasks"] }) {
  const open = [...tasks.late, ...tasks.upcoming];

  return (
    <Section title="Tasks">
      {open.length > 0 ? <LineList lines={open} /> : <p className="py-2 text-quiet">No open tasks</p>}
      {tasks.finished.length > 0 && (
        <SmallFold closedLabel={`${tasks.finished.length} finished`}>
          <LineList lines={tasks.finished} />
        </SmallFold>
      )}
    </Section>
  );
}
