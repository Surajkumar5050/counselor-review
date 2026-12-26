// One student who needs attention: who they are, why, and the two buttons.
// White means not looked at yet. A reviewed student who is still urgent gets a calm light green row.
// The row you came back to has a green bar on its left edge, so it never looks reviewed.
import type { ReviewRow } from "@/lib/review/buildReview";
import { AlsoLine } from "./AlsoLine";
import { ReasonText } from "./ReasonText";
import { ActionButton, MarkReviewedButton } from "./RowButtons";
import { WaitingNote } from "./saving/WaitingSaves";
import { StillOpen } from "./StillOpen";
import { StudentLink } from "./StudentLink";

export type RowSize = "large" | "medium" | "small";

const sizes = {
  large: { row: "lg:py-[15px]", name: "text-xl lg:text-[23px]", reason: "text-lg font-semibold lg:text-xl" },
  medium: { row: "lg:py-[11px]", name: "text-lg lg:text-[19px]", reason: "text-[17px] font-semibold" },
  small: { row: "lg:py-2", name: "text-lg lg:text-[17px]", reason: "text-[17px] font-semibold lg:text-base" },
};

export function StudentRow({ row, size }: { row: ReviewRow; size: RowSize }) {
  const style = sizes[size];

  return (
    <li
      id={`student-${row.id}`}
      className={`student-row group border-line not-first:border-t has-[a:focus]:shadow-[inset_4px_0_0_var(--color-accent)] ${row.isReviewed ? "bg-new" : ""}`}
    >
      <div
        className={`grid grid-cols-1 items-center gap-x-6 gap-y-px px-4 pt-2.5 pb-2 lg:grid-cols-[200px_1fr_auto] lg:px-[26px] ${style.row}`}
      >
        <div className="flex flex-wrap items-baseline gap-x-2.5 lg:block">
          <h3 className={`font-heading leading-tight font-bold tracking-tight ${style.name}`}>
            <StudentLink id={row.id} name={row.name} />
          </h3>
          <p className="text-[15px] text-quiet">{row.stage}</p>
        </div>
        <div className="text-[15px] text-quiet">
          {row.newSince && <p className="font-semibold text-accent">New since your review on {row.newSince}</p>}
          <p className={`leading-snug text-balance text-ink ${style.reason}`}>
            <ReasonText reason={row.reason} />
          </p>
          <AlsoLine also={row.also} />
          {row.seenBefore.length > 0 && <p>You saw before: {row.seenBefore.join(", ")}</p>}
          {row.contactedToday && <p>Contacted today</p>}
          {row.isReviewed && <StillOpen />}
          <WaitingNote studentId={row.id} />
        </div>
        <div className="mt-[7px] flex gap-2 min-[360px]:gap-2.5 lg:mt-0">
          <ActionButton
            form={row.form}
            studentId={row.id}
            studentName={row.name}
            size={size}
            isReviewed={row.isReviewed}
          />
          <MarkReviewedButton
            studentId={row.id}
            studentName={row.name}
            size={size}
            isUrgent={row.rule === 1}
            isReviewed={row.isReviewed}
          />
        </div>
      </div>
    </li>
  );
}
