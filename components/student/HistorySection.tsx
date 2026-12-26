// Past sessions and contacts together, newest first. The notes are shown exactly as written.
import type { Line } from "@/lib/student/types";
import { FormButton } from "../saving/FormButton";
import { HistoryList } from "./HistoryList";
import { smallButton } from "./LineButtons";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";

const shownAtFirst = 3;

// The button is left out when the main button at the top already says Log contact.
type Student = { studentId: number; studentName: string };
type Props = Student & { history: Line[]; hasLogButton: boolean };

export function HistorySection({ history, hasLogButton, ...student }: Props) {
  const older = history.slice(shownAtFirst);

  return (
    <Section
      title="Sessions and contacts"
      button={
        hasLogButton && (
          <FormButton form={{ name: "Log contact" }} {...student} className={`-my-1.5 -mr-3 ${smallButton}`} />
        )
      }
    >
      <HistoryList
        lines={history.slice(0, shownAtFirst)}
        list="history"
        empty="No sessions or contacts yet"
        {...student}
      />
      {older.length > 0 && (
        <SmallFold closedLabel={`Show all ${history.length}`} openLabel="Show fewer">
          <HistoryList lines={older} {...student} />
        </SmallFold>
      )}
    </Section>
  );
}
