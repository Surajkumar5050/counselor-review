// Students already reviewed this week. They come back on Monday, or sooner if something new comes up.
import type { ReviewRow } from "@/lib/review/buildReview";
import { FoldingList, ListRow } from "./FoldingList";
import { StudentLink } from "./StudentLink";

export function ReviewedList({ rows }: { rows: ReviewRow[] }) {
  return (
    <FoldingList title={`${rows.length} reviewed`}>
      {rows.length === 0 && (
        <p className="px-2.5 text-[15px] text-quiet">Students you mark as reviewed wait here until Monday.</p>
      )}
      <ul className="gap-x-5 lg:columns-2">
        {rows.map((row) => (
          <ListRow key={row.id} studentId={row.id}>
            <h3 className="font-semibold">
              <StudentLink id={row.id} name={row.name} />
            </h3>
            <button
              type="button"
              disabled
              aria-label={`Undo reviewed for ${row.name}`}
              title="Not ready yet"
              className="h-[46px] rounded-full px-3 font-semibold text-accent disabled:cursor-not-allowed lg:h-9"
            >
              Undo
            </button>
          </ListRow>
        ))}
      </ul>
    </FoldingList>
  );
}
