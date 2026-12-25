// Students already reviewed this week. They come back on Monday, or sooner if something new comes up.
// A review doesn't solve a missed deadline, so those students stay on top here, with their reason and button.
import type { ReviewRow } from "@/lib/review/buildReview";
import { FoldingList, ListRow } from "./FoldingList";
import { ReasonText } from "./ReasonText";
import { ReviewedCircle } from "./ReviewedCircle";
import { ActionButton } from "./RowButtons";
import { RowSaveButton } from "./saving/RowSaveButton";
import { StudentLink } from "./StudentLink";

export function ReviewedList({ rows }: { rows: ReviewRow[] }) {
  const stillUrgent = rows.filter((row) => row.rule === 1);
  const others = rows.filter((row) => row.rule !== 1);
  const urgentWords = stillUrgent.length > 0 ? `, ${stillUrgent.length} still urgent` : "";

  return (
    <FoldingList title={`${rows.length} reviewed${urgentWords}`}>
      {rows.length === 0 && (
        <p className="px-2.5 text-[15px] text-quiet">Students you mark as reviewed wait here until Monday.</p>
      )}
      <ul>
        {stillUrgent.map((row) => (
          <ListRow key={row.id} studentId={row.id}>
            <div className="flex grow flex-col gap-2 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
              <div>
                <NameWithTick row={row} />
                <p className="pl-[34px] font-medium lg:pl-8">
                  <ReasonText reason={row.reason} />
                </p>
              </div>
              <div className="flex gap-2">
                <ActionButton form={row.form} studentId={row.id} studentName={row.name} size="medium" />
                <UndoReview row={row} />
              </div>
            </div>
          </ListRow>
        ))}
      </ul>
      <ul className="gap-x-5 lg:columns-2">
        {others.map((row) => (
          <ListRow key={row.id} studentId={row.id}>
            <NameWithTick row={row} />
            <UndoReview row={row} />
          </ListRow>
        ))}
      </ul>
    </FoldingList>
  );
}

function NameWithTick({ row }: { row: ReviewRow }) {
  return (
    <div className="flex items-center gap-2.5">
      <ReviewedCircle isFilled />
      <h3 className="font-semibold">
        <StudentLink id={row.id} name={row.name} />
      </h3>
    </div>
  );
}

function UndoReview({ row }: { row: ReviewRow }) {
  return (
    <RowSaveButton
      does="undo review"
      studentId={row.id}
      aria-label={`Undo reviewed for ${row.name}`}
      className="h-[46px] rounded-full px-3 font-semibold text-accent hover:bg-soft lg:h-9"
    >
      Undo
    </RowSaveButton>
  );
}
