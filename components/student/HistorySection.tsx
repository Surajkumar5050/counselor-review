// Past sessions and contacts together, newest first. The notes are shown exactly as written.
import type { Line } from "@/lib/student/types";
import { FormButton } from "../saving/FormButton";
import { LineButtons, smallButton } from "./LineButtons";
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
      {history.length === 0 && <p className="py-2 text-quiet">No sessions or contacts yet</p>}
      <HistoryList lines={history.slice(0, shownAtFirst)} {...student} />
      {older.length > 0 && (
        <SmallFold closedLabel={`Show all ${history.length}`} openLabel="Show fewer">
          <HistoryList lines={older} {...student} />
        </SmallFold>
      )}
    </Section>
  );
}

function HistoryList({ lines, ...student }: Student & { lines: Line[] }) {
  return (
    <ul>
      {lines.map((line) => (
        <li key={line.key} id={line.key} className="border-line py-2 not-first:border-t">
          <p className="text-[15px] text-quiet">
            <strong className="font-semibold text-ink">{line.what}</strong> {line.day}, {line.when}
          </p>
          {line.note ? (
            <p className="break-words whitespace-pre-wrap">{line.note}</p>
          ) : (
            <p className="text-[15px] text-quiet">No notes</p>
          )}
          <LineButtons line={line} {...student} />
        </li>
      ))}
    </ul>
  );
}
