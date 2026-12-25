// Deadlines, MCAT, interviews and booked sessions in date order. Past dates stay closed.
import type { StudentPageData } from "@/lib/student/buildStudentPage";
import { LineList } from "./LineList";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";

export function DateSection({ dates }: { dates: StudentPageData["dates"] }) {
  const pastCount = dates.past.length;

  return (
    <Section title="Coming up">
      {dates.comingUp.length > 0 ? (
        <LineList lines={dates.comingUp} />
      ) : (
        <p className="py-2 text-quiet">Nothing coming up</p>
      )}
      {pastCount > 0 && (
        <SmallFold closedLabel={pastCount === 1 ? "1 past date" : `${pastCount} past dates`}>
          <LineList lines={dates.past} />
        </SmallFold>
      )}
    </Section>
  );
}
