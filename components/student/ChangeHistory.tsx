// What was changed for this student and when, closed at first. Each change can be undone once.
import type { ChangeLine } from "@/lib/student/changeLines";
import { Arrow } from "../Arrow";
import { UndoButton } from "../saving/UndoButton";

export function ChangeHistory({ studentId, changes }: { studentId: number; changes: ChangeLine[] }) {
  return (
    <details id={`history-${studentId}`} className="group rounded-[18px] bg-white">
      <summary className="flex min-h-[54px] cursor-pointer list-none items-center gap-3 rounded-[18px] px-4 font-heading group-open:rounded-b-none text-[19px] font-bold tracking-tight hover:bg-highlight focus-visible:-outline-offset-3 lg:px-[26px] lg:text-xl [&::-webkit-details-marker]:hidden">
        <Arrow />
        <h2>History</h2>
      </summary>
      <div className="px-4 pb-3.5 lg:px-[26px] lg:pb-5">
        {changes.length === 0 && <p className="py-2 text-quiet">Nothing changed yet</p>}
        <ul>
          {changes.map((change) => (
            <li
              key={change.id}
              className="flex min-h-[60px] items-center justify-between gap-4 border-line py-1.5 not-first:border-t"
            >
              <div>
                <p className="font-medium">{change.what}</p>
                <p className="text-[15px] text-quiet">{change.when}</p>
              </div>
              {change.state === "can undo" && <UndoButton changeId={change.id} what={change.what} />}
              {change.state === "undone" && <p className="shrink-0 px-3 text-[15px] text-quiet">Undone</p>}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
