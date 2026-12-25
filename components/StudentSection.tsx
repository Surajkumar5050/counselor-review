// One group of students who need attention, like "Urgent 3". It isn't shown when empty.
import type { ReviewRow } from "@/lib/review/buildReview";
import { StudentRow, type RowSize } from "./StudentRow";

type Props = { title: string; rows: ReviewRow[]; size: RowSize };

const titleSizes = { large: "text-[19px] lg:text-[23px]", medium: "text-[19px] lg:text-xl", small: "text-lg" };

export function StudentSection({ title, rows, size }: Props) {
  if (rows.length === 0) return null;

  return (
    <section aria-label={title} className="overflow-hidden rounded-[18px] bg-white">
      <h2
        className={`px-4 pt-3 font-heading font-bold tracking-tight lg:px-[26px] lg:pt-4 lg:pb-1.5 ${titleSizes[size]}`}
      >
        {title} <span className="ml-0.5 font-sans text-[0.8em] font-medium text-quiet">{rows.length}</span>
      </h2>
      <ol>
        {rows.map((row) => (
          <StudentRow key={row.id} row={row} size={size} />
        ))}
      </ol>
    </section>
  );
}
