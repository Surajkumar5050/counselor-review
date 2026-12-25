// Students who need nothing right now, with what's coming up for each.
import type { ReviewRow } from "@/lib/review/buildReview";
import { FoldingList, ListRow } from "./FoldingList";
import { RowSaveButton } from "./saving/RowSaveButton";
import { StudentLink } from "./StudentLink";

export function OnTrackList({ rows }: { rows: ReviewRow[] }) {
  if (rows.length === 0) return null;
  const [first] = rows;

  return (
    <FoldingList title={`${rows.length} on track`} note={first.next ? `Next: ${first.name}, ${first.next}` : undefined}>
      <ul className="gap-x-5 lg:columns-2">
        {rows.map((row) => (
          <ListRow key={row.id} studentId={row.id}>
            <div>
              <h3 className="font-semibold">
                <StudentLink id={row.id} name={row.name} />
              </h3>
              <p className="text-[15px] text-quiet first-letter:uppercase">{row.next ?? "Nothing coming up"}</p>
            </div>
            <CheckButton studentId={row.id} studentName={row.name} />
          </ListRow>
        ))}
      </ul>
    </FoldingList>
  );
}

function CheckButton({ studentId, studentName }: { studentId: number; studentName: string }) {
  return (
    <RowSaveButton
      does="mark reviewed"
      studentId={studentId}
      aria-label={`Mark reviewed: ${studentName}`}
      title="Mark reviewed"
      className="grid size-[46px] shrink-0 place-items-center rounded-full text-quiet hover:bg-soft hover:text-accent lg:size-9"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-[17px] fill-none stroke-current stroke-2">
        <path d="M3 8.5l3.2 3.2L13 4.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </RowSaveButton>
  );
}
