// The buttons on each student's row and on their own page.
import type { FormToOpen } from "@/lib/saving/forms";
import { FormButton } from "./saving/FormButton";
import { RowSaveButton } from "./saving/RowSaveButton";
import type { RowSize } from "./StudentRow";

type Props = { studentId: number; studentName: string; size: RowSize };

const shape = "h-[46px] rounded-full whitespace-nowrap";
const heights = { large: "", medium: "lg:h-10", small: "lg:h-9 lg:text-[15px]" };

// What to do next, like "Book session". Solid for urgent students not reviewed yet, outlined for the rest.
type ActionProps = Props & { form: FormToOpen | null; isReviewed: boolean };

export function ActionButton({ form, studentId, studentName, size, isReviewed }: ActionProps) {
  if (!form) return null; // Nothing to do, or no form for it yet: a missing degree or application cycle.

  const isSolid = size === "large" && !isReviewed;
  const color = isSolid ? "border-accent bg-accent text-white lg:text-[17px]" : "border-outline bg-white text-accent";
  const className = `flex-1 border-[1.5px] px-1.5 text-base font-semibold lg:w-[166px] lg:flex-none ${shape} ${heights[size]} ${color}`;

  return <FormButton form={form} studentId={studentId} studentName={studentName} className={className} />;
}

// Or a quiet undo, for a reviewed student who stays here because something is still urgent.
type ReviewedProps = Props & { isUrgent: boolean; isReviewed: boolean };

export function MarkReviewedButton({ studentId, studentName, size, isUrgent, isReviewed }: ReviewedProps) {
  const text = `text-[15px] ${shape} ${heights[size]}`;

  if (isReviewed) {
    return (
      <RowSaveButton
        does="undo review"
        studentId={studentId}
        rowStays
        aria-label={`Undo review for ${studentName}`}
        className={`px-2 min-[360px]:min-w-[126px] font-semibold text-accent hover:bg-highlight ${text}`}
      >
        Undo review
      </RowSaveButton>
    );
  }

  return (
    <RowSaveButton
      does="mark reviewed"
      studentId={studentId}
      rowStays={isUrgent}
      aria-label={`Mark reviewed: ${studentName}`}
      className={`bg-soft px-2 font-medium text-quiet hover:bg-highlight min-[360px]:px-3.5 ${text}`}
    >
      Mark reviewed
    </RowSaveButton>
  );
}
