// The buttons on each student's row and on their own page.
import type { FormToOpen } from "@/lib/saving/forms";
import { ReviewedCircle } from "./ReviewedCircle";
import { FormButton } from "./saving/FormButton";
import { RowSaveButton } from "./saving/RowSaveButton";
import type { RowSize } from "./StudentRow";

type Props = { studentId: number; studentName: string; size: RowSize };

const shape = "h-[46px] rounded-full whitespace-nowrap";
const heights = { large: "", medium: "lg:h-10", small: "lg:h-9 lg:text-[15px]" };

// What to do next, like "Book session". Solid for urgent students, outlined for the rest.
type ActionProps = Props & { form: FormToOpen | null };

export function ActionButton({ form, studentId, studentName, size }: ActionProps) {
  if (!form) return null; // Nothing to do, or no form for it yet: a missing degree or application cycle.

  const color =
    size === "large" ? "border-accent bg-accent text-white lg:text-[17px]" : "border-outline bg-white text-accent";
  const className = `flex-1 border-[1.5px] px-1.5 text-base font-semibold lg:w-[166px] lg:flex-none ${shape} ${heights[size]} ${color}`;

  return <FormButton form={form} studentId={studentId} studentName={studentName} className={className} />;
}

// Or a quiet "Reviewed" with a small undo, for a student who stays here because something is still urgent.
type ReviewedProps = Props & { isUrgent: boolean; isReviewed: boolean };

export function MarkReviewedButton({ studentId, studentName, size, isUrgent, isReviewed }: ReviewedProps) {
  if (isReviewed) return <ReviewedLabel studentId={studentId} studentName={studentName} />;

  return (
    <RowSaveButton
      does="mark reviewed"
      studentId={studentId}
      rowStays={isUrgent}
      aria-label={`Mark reviewed: ${studentName}`}
      className={`bg-soft hover:bg-highlight px-2 min-[360px]:px-3.5 text-[15px] font-medium text-quiet group-has-[a:focus]:bg-white group-data-new:bg-white ${shape} ${heights[size]}`}
    >
      Mark reviewed
    </RowSaveButton>
  );
}

function ReviewedLabel({ studentId, studentName }: { studentId: number; studentName: string }) {
  return (
    <div className="flex h-[46px] items-center text-[15px] text-quiet">
      <span className="flex items-center gap-1.5 lg:gap-1">
        <ReviewedCircle isFilled isSmall />
        Reviewed
      </span>
      <RowSaveButton
        does="undo review"
        studentId={studentId}
        rowStays
        aria-label={`Undo reviewed for ${studentName}`}
        className="h-full rounded-full px-2.5 font-semibold text-accent hover:bg-soft lg:-mr-1.5 lg:px-1.5"
      >
        Undo
      </RowSaveButton>
    </div>
  );
}
