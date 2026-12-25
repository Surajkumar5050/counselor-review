// Students who need nothing right now, with what's coming up for each.
import type { ReviewRow } from "@/lib/review/buildReview";
import { FoldingList, ListRow } from "./FoldingList";
import { ReviewedCircle } from "./ReviewedCircle";
import { RowSaveButton } from "./saving/RowSaveButton";
import { StudentLink } from "./StudentLink";

export function OnTrackList({ rows }: { rows: ReviewRow[] }) {
  if (rows.length === 0) return null;
  const [first] = rows;

  return (
    <FoldingList title={`${rows.length} on track`} note={first.next ? `Next: ${first.name}, ${first.next}` : undefined}>
      <p className="px-2.5 pt-2 pb-2.5 text-[15px] text-quiet">
        <span className="pointer-coarse:hidden">Click</span>
        <span className="hidden pointer-coarse:inline">Tap</span> a circle to mark a student reviewed
      </p>
      <ul className="gap-x-5 lg:columns-2">
        {rows.map((row) => (
          <ListRow key={row.id} studentId={row.id}>
            <div>
              <h3 className="font-semibold">
                <StudentLink id={row.id} name={row.name} />
              </h3>
              <p className="text-[15px] text-quiet first-letter:uppercase">{row.next ?? "Nothing coming up"}</p>
            </div>
            <CircleButton studentId={row.id} studentName={row.name} />
          </ListRow>
        ))}
      </ul>
    </FoldingList>
  );
}

function CircleButton({ studentId, studentName }: { studentId: number; studentName: string }) {
  return (
    <RowSaveButton
      does="mark reviewed"
      studentId={studentId}
      aria-label={`Mark reviewed: ${studentName}`}
      title="Mark reviewed"
      className="group/circle grid size-[46px] shrink-0 place-items-center rounded-full hover:bg-soft lg:size-9"
    >
      <ReviewedCircle />
    </RowSaveButton>
  );
}
