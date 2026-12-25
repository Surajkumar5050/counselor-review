// A white box that is closed at first. Clicking its top line opens the list inside.
import type { ReactNode } from "react";
import { Arrow } from "./Arrow";

type Props = { title: string; note?: string; children: ReactNode };

export function FoldingList({ title, note, children }: Props) {
  return (
    <details className="group overflow-hidden rounded-[18px] bg-white">
      <summary className="flex min-h-[54px] cursor-pointer list-none items-center gap-3 rounded-[18px] px-4 py-2 group-open:rounded-b-none hover:bg-highlight focus-visible:-outline-offset-3 lg:px-[26px] [&::-webkit-details-marker]:hidden">
        <Arrow />
        <span>
          <strong className="font-semibold">{title}</strong>{" "}
          {note && <span className="block text-[15px] text-quiet lg:inline lg:text-[17px]">{note}</span>}
        </span>
      </summary>
      <div className="px-1.5 pb-3 lg:px-4 lg:pb-[18px]">{children}</div>
    </details>
  );
}

// One student in the list. The strip at the top can jump here.
export function ListRow({ studentId, children }: { studentId: number; children: ReactNode }) {
  return (
    <li
      id={`student-${studentId}`}
      className="student-row break-inside-avoid border-t border-line has-[a:focus]:bg-highlight"
    >
      <div className="flex min-h-14 items-center justify-between gap-3 px-2.5 py-1 lg:min-h-[52px]">{children}</div>
    </li>
  );
}
