// A white box that is closed at first. Clicking its top line opens the list inside.
import type { ReactNode } from "react";

type Props = { title: string; note?: string; children: ReactNode };

export function FoldingList({ title, note, children }: Props) {
  return (
    <details className="group overflow-hidden rounded-[18px] bg-white">
      <summary className="flex min-h-[54px] cursor-pointer list-none items-center gap-3 rounded-[18px] px-4 py-2 hover:bg-highlight focus-visible:-outline-offset-3 md:px-[26px] [&::-webkit-details-marker]:hidden">
        <Arrow />
        <span>
          <strong className="font-semibold">{title}</strong>{" "}
          {note && <span className="block text-[15px] text-quiet md:inline md:text-[17px]">{note}</span>}
        </span>
      </summary>
      <div className="px-1.5 pb-3 md:px-4 md:pb-[18px]">{children}</div>
    </details>
  );
}

// One student in the list. The strip at the top can jump here.
export function ListRow({ studentId, children }: { studentId: number; children: ReactNode }) {
  return (
    <li
      id={`student-${studentId}`}
      className="flex min-h-14 scroll-mt-4 break-inside-avoid items-center justify-between gap-3 border-t border-line px-2.5 py-1 target:bg-highlight md:min-h-[52px]"
    >
      {children}
    </li>
  );
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-3 shrink-0 fill-none stroke-quiet stroke-2 transition-transform group-open:rotate-90 motion-reduce:transition-none"
    >
      <path d="M4 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
