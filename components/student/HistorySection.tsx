// Past sessions and contacts together, newest first. The notes are shown exactly as written.
import type { Line } from "@/lib/student/types";
import { FormButton } from "../saving/FormButton";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";

const shownAtFirst = 3;

// The button is left out when the main button at the top already says Log contact.
type Props = { studentId: number; studentName: string; history: Line[]; hasLogButton: boolean };

export function HistorySection({ studentId, studentName, history, hasLogButton }: Props) {
  const older = history.slice(shownAtFirst);

  return (
    <Section
      title="Sessions and contacts"
      button={
        hasLogButton && (
          <FormButton
            form={{ name: "Log contact" }}
            studentId={studentId}
            studentName={studentName}
            className="-my-1.5 -mr-3 h-11 shrink-0 rounded-full px-3 font-semibold text-accent hover:bg-soft"
          />
        )
      }
    >
      {history.length === 0 && <p className="py-2 text-quiet">No sessions or contacts yet</p>}
      <HistoryList lines={history.slice(0, shownAtFirst)} />
      {older.length > 0 && (
        <SmallFold closedLabel={`Show all ${history.length}`} openLabel="Show fewer">
          <HistoryList lines={older} />
        </SmallFold>
      )}
    </Section>
  );
}

function HistoryList({ lines }: { lines: Line[] }) {
  return (
    <ul>
      {lines.map((line) => (
        <li key={line.key} className="border-line py-2 not-first:border-t">
          <p className="text-[15px] text-quiet">
            <strong className="font-semibold text-ink">{line.what}</strong> {line.day}, {line.when}
          </p>
          {line.note ? (
            <p className="break-words whitespace-pre-wrap">{line.note}</p>
          ) : (
            <p className="text-[15px] text-quiet">No notes</p>
          )}
        </li>
      ))}
    </ul>
  );
}
