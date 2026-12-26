// Why this student needs attention, with the same buttons as the weekly review. Or that they're on track, and what's next.
import type { ReviewRow } from "@/lib/review/buildReview";
import { AlsoLine } from "../AlsoLine";
import { ReasonText } from "../ReasonText";
import { ActionButton, MarkReviewedButton } from "../RowButtons";
import { WaitingNote } from "../saving/WaitingSaves";
import { StillOpen } from "../StillOpen";

export function WhyTheyNeedYou({ review }: { review: ReviewRow }) {
  const isOnTrack = review.rule === 6;
  const isUrgent = review.rule === 1;
  const size = isUrgent ? "large" : "medium";

  return (
    <section
      id={`buttons-${review.id}`}
      tabIndex={-1} // So the keyboard can come back here after a save.
      aria-label={isOnTrack ? "On track" : "Why they need you"}
      className="flex flex-col gap-3 rounded-[18px] bg-white px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-[26px] lg:py-5"
    >
      <div className="text-quiet">
        {review.newSince && (
          <p className="text-[15px] font-semibold text-accent">New since your review on {review.newSince}</p>
        )}
        <p className="text-xl leading-snug font-semibold text-balance text-ink lg:text-[23px]">
          <ReasonText reason={review.reason} />
        </p>
        {isOnTrack && <p>{review.next ? `Next: ${review.next}` : "Nothing coming up"}</p>}
        <AlsoLine also={review.also} />
        {review.seenBefore.length > 0 && <p>You saw before: {review.seenBefore.join(", ")}</p>}
        {review.contactedToday && <p>Contacted today</p>}
        {review.isReviewed && !isUrgent && <p>Reviewed this week</p>}
        {review.isReviewed && isUrgent && <StillOpen until={review.reason.fixedWhen} />}
        <WaitingNote studentId={review.id} isOwnPage />
      </div>
      <div className="flex gap-2 min-[360px]:gap-2.5">
        <ActionButton
          form={review.form}
          studentId={review.id}
          studentName={review.name}
          size={size}
          isReviewed={review.isReviewed}
        />
        {(isUrgent || !review.isReviewed) && (
          <MarkReviewedButton
            studentId={review.id}
            studentName={review.name}
            size={size}
            isUrgent={isUrgent}
            isReviewed={review.isReviewed}
          />
        )}
      </div>
    </section>
  );
}
