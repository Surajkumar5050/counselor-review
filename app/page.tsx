// The weekly review: who needs you first, why, and what to do next.
import { connection } from "next/server";
import { Announce } from "@/components/Announce";
import { FindStudent } from "@/components/FindStudent";
import { NobodyNeedsYou } from "@/components/NobodyNeedsYou";
import { OnTrackList } from "@/components/OnTrackList";
import { ReturnToStudent } from "@/components/ReturnToStudent";
import { ReviewHeader } from "@/components/ReviewHeader";
import { ReviewedList } from "@/components/ReviewedList";
import { StudentSection } from "@/components/StudentSection";
import { WeekStrip } from "@/components/WeekStrip";
import { loadReview } from "@/lib/review/loadReview";

export default async function WeeklyReviewPage() {
  await connection(); // Load on every visit, not once at build time.
  const review = await loadReview();

  return (
    <>
      <Announce text="Your students are ready" />
      <ReviewHeader needYou={review.needYou} reviewed={review.reviewedCount} total={review.total} />
      {/* On a phone it steps down for a very long save message, so the box is never covered. */}
      <div className="relative flex items-center justify-between gap-3 max-lg:in-[body:has([data-save-message])]:mt-[max(0px,calc(var(--message-height)-75px))]">
        <p className="text-[15px] text-quiet">Week of {review.weekOf}</p>
        <FindStudent students={review.toFind} />
      </div>
      <WeekStrip days={review.days} />
      {review.needYou === 0 && <NobodyNeedsYou />}
      <StudentSection title="Urgent" rows={review.urgent} size="large" />
      <StudentSection title="This week" rows={review.thisWeek} size="medium" />
      <StudentSection title="Check their info" rows={review.checkInfo} size="small" />
      <OnTrackList rows={review.onTrack} />
      <ReviewedList rows={review.reviewed} moreInUrgent={review.reviewedCount - review.reviewed.length} />
      <ReturnToStudent />
      <p className="px-4 text-[15px] text-quiet lg:px-[26px]">Demo with fictional students. Resets every night.</p>
    </>
  );
}
