// The main reason. Its time words turn red when something is late or at most 3 days away.
import type { Reason } from "@/lib/ranking/types";

export function ReasonText({ reason }: { reason: Reason }) {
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
