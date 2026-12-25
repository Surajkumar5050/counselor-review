// The buttons on each student's row. They are switched off until the steps that make them work.
import type { RowSize } from "./StudentRow";

type Props = { studentName: string; size: RowSize };

const shape = "h-[46px] rounded-full whitespace-nowrap disabled:cursor-not-allowed";
const heights = { large: "", medium: "md:h-10", small: "md:h-9 md:text-[15px]" };

// What to do next, like "Book session". Solid for urgent students, outlined for the rest.
export function ActionButton({ label, studentName, size }: Props & { label: string | null }) {
  const color =
    size === "large" ? "border-accent bg-accent text-white md:text-[17px]" : "border-outline bg-white text-accent";
  return (
    <button
      type="button"
      disabled
      aria-label={`${label} for ${studentName}`}
      title="Not ready yet"
      className={`flex-1 border-[1.5px] px-2.5 text-base font-semibold md:w-[166px] md:flex-none ${shape} ${heights[size]} ${color}`}
    >
      {label}
    </button>
  );
}

export function MarkReviewedButton({ studentName, size }: Props) {
  return (
    <button
      type="button"
      disabled
      aria-label={`Mark reviewed: ${studentName}`}
      title="Not ready yet"
      className={`bg-soft px-3.5 text-[15px] font-medium text-quiet ${shape} ${heights[size]}`}
    >
      Mark reviewed
    </button>
  );
}
