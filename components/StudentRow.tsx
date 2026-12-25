// One student who needs attention: who they are, why, and the two buttons.
import type { Reason } from "@/lib/ranking/types";
import type { ReviewRow } from "@/lib/review/buildReview";
import { ActionButton, MarkReviewedButton } from "./RowButtons";

export type RowSize = "large" | "medium" | "small";

const sizes = {
  large: { row: "lg:py-[15px]", name: "text-xl lg:text-[23px]", reason: "text-lg font-semibold lg:text-xl" },
  medium: { row: "lg:py-[11px]", name: "text-lg lg:text-[19px]", reason: "text-[17px] font-semibold" },
  small: { row: "lg:py-2", name: "text-lg lg:text-[17px]", reason: "text-[17px] font-medium lg:text-base" },
};

export function StudentRow({ row, size }: { row: ReviewRow; size: RowSize }) {
  const style = sizes[size];

  return (
    <li
      id={`student-${row.id}`}
      data-new={row.newSince ? true : undefined}
      className={`group grid scroll-mt-4 grid-cols-1 items-center gap-x-6 gap-y-px border-line px-4 pt-2.5 pb-2 not-first:border-t target:bg-highlight lg:grid-cols-[200px_1fr_auto] lg:px-[26px] data-new:bg-new ${style.row}`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2.5 lg:block">
        <h3 className={`font-heading leading-tight font-bold tracking-tight ${style.name}`}>{row.name}</h3>
        <p className="text-[15px] text-quiet">{row.stage}</p>
      </div>
      <div className="text-[15px] text-quiet">
        {row.newSince && <p className="font-semibold text-accent">New since your review on {row.newSince}</p>}
        <p className={`leading-snug text-balance text-ink ${style.reason}`}>
          <ReasonText reason={row.reason} />
        </p>
        {row.also.length > 0 && <p>Also: {row.also.join(", ")}</p>}
        {row.seenBefore.length > 0 && <p>You saw before: {row.seenBefore.join(", ")}</p>}
      </div>
      <div className="mt-[7px] flex gap-2 min-[360px]:gap-2.5 lg:mt-0">
        <ActionButton label={row.reason.button} studentName={row.name} size={size} />
        <MarkReviewedButton studentName={row.name} size={size} />
      </div>
    </li>
  );
}

// The time words turn red when something is late or at most 3 days away.
function ReasonText({ reason }: { reason: Reason }) {
  if (!reason.timeWords) return reason.text;

  const [before, after] = reason.text.split(reason.timeWords);
  const isVeryClose = reason.daysLeft !== null && reason.daysLeft <= 3;
  return (
    <>
      {before}
      <span className={`whitespace-nowrap ${isVeryClose ? "text-late" : ""}`}>{reason.timeWords}</span>
      {after}
    </>
  );
}
