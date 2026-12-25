// Deadlines, MCAT, interviews and booked sessions in date order. Past dates stay closed.
import type { StudentPageData } from "@/lib/student/buildStudentPage";
import { FormButton } from "../saving/FormButton";
import { smallButton } from "./LineButtons";
import { LineList } from "./LineList";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";

type Props = { studentId: number; studentName: string } & Pick<StudentPageData, "dates" | "bookSession">;

export function DateSection({ dates, bookSession, ...student }: Props) {
  const pastCount = dates.past.length;

  return (
    <Section
      title="Coming up"
      button={bookSession && <FormButton form={bookSession} {...student} className={`-my-1.5 -mr-3 ${smallButton}`} />}
    >
      {dates.comingUp.length > 0 ? (
        <LineList lines={dates.comingUp} {...student} />
      ) : (
        <p className="py-2 text-quiet">Nothing coming up</p>
      )}
      {pastCount > 0 && (
        <SmallFold closedLabel={pastCount === 1 ? "1 past date" : `${pastCount} past dates`}>
          <LineList lines={dates.past} {...student} />
        </SmallFold>
      )}
    </Section>
  );
}
