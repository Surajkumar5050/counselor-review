// Past sessions and contacts together, newest first. The notes are shown exactly as written.
import type { Line } from "@/lib/student/types";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";

const shownAtFirst = 3;

export function HistorySection({ history }: { history: Line[] }) {
  const older = history.slice(shownAtFirst);

  return (
    <Section title="Sessions and contacts">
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
