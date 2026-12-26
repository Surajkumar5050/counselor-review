// What's next: tasks, dates and sessions in one list by date. Finished and past ones stay closed.
import type { StudentPageData } from "@/lib/student/buildStudentPage";
import { FormButton } from "../saving/FormButton";
import { NextList } from "./NextList";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";
import { smallButton } from "./smallButton";

type Props = { studentId: number; studentName: string } & Pick<StudentPageData, "next" | "finished" | "add">;

export function NextSection({ next, finished, add, ...student }: Props) {
  return (
    <Section
      title="What's next"
      button={
        <FormButton
          form={add}
          {...student}
          about="a task or session"
          className={`-my-1.5 -mr-3 font-semibold text-accent ${smallButton}`}
        />
      }
    >
      <NextList lines={next} list="next" empty="No open tasks or dates" {...student} />
      {finished.length > 0 && (
        <SmallFold label={`${finished.length} finished`}>
          <NextList lines={finished} {...student} />
        </SmallFold>
      )}
    </Section>
  );
}
