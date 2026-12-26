// Students already reviewed this week. They come back on Monday, or sooner if something new comes up.
// A reviewed student with an urgent problem isn't here but still in Urgent, and the top line says so.
import { reviewedInWords, type ReviewRow } from "@/lib/review/buildReview";
import { FoldingList, ListRow } from "./FoldingList";
import { ReviewedCircle } from "./ReviewedCircle";
import { RowSaveButton } from "./saving/RowSaveButton";
import { StudentLink } from "./StudentLink";

export function ReviewedList({ rows, inUrgent }: { rows: ReviewRow[]; inUrgent: number }) {
  const count = rows.length + inUrgent;
  if (count === 0) return null;

  return (
    <FoldingList title={reviewedInWords(count, inUrgent)}>
      {rows.length === 0 && (
        <p className="px-2.5 text-[15px] text-quiet">They stay in Urgent until the problem is fixed.</p>
      )}
      <ul className="gap-x-5 lg:columns-2">
        {rows.map((row) => (
          <ListRow key={row.id} studentId={row.id}>
            <div className="flex items-center gap-2.5">
              <ReviewedCircle isFilled />
              <h3 className="font-semibold">
                <StudentLink id={row.id} name={row.name} />
              </h3>
            </div>
            <RowSaveButton
              does="undo review"
              studentId={row.id}
              aria-label={`Undo reviewed for ${row.name}`}
              className="h-[46px] rounded-full px-3 font-semibold text-accent hover:bg-soft lg:h-9"
            >
              Undo
            </RowSaveButton>
          </ListRow>
        ))}
      </ul>
    </FoldingList>
  );
}
