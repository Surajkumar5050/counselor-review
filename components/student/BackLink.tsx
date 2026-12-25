// Back to the weekly review, at the same student in the list. It stays at the top while the page scrolls,
// and moves down on a phone while a save message is showing.
import Link from "next/link";

export function BackLink({ studentId }: { studentId?: number }) {
  return (
    <div className="stays sticky top-0 z-10 -mb-2 bg-page py-2 max-lg:in-[body:has([data-save-message])]:pt-[calc(var(--message-height)+10px)] lg:-mt-2.5">
      <Link
        href={studentId ? `/#student-${studentId}` : "/"}
        className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-accent underline-offset-3 hover:underline"
      >
        <span aria-hidden="true">←</span> Weekly review
      </Link>
    </div>
  );
}
