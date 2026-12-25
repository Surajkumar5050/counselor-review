// The buttons on each student's row and on their own page.
import type { FormToOpen } from "@/lib/saving/forms";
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

export function MarkReviewedButton({ studentId, studentName, size }: Props) {
  return (
    <RowSaveButton
      does="mark reviewed"
      studentId={studentId}
      aria-label={`Mark reviewed: ${studentName}`}
      className={`bg-soft hover:bg-highlight px-2 min-[360px]:px-3.5 text-[15px] font-medium text-quiet group-has-[a:focus]:bg-white group-data-new:bg-white ${shape} ${heights[size]}`}
    >
      Mark reviewed
    </RowSaveButton>
  );
}
