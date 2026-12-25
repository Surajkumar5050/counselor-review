// Back to the weekly review, at the same student in the list.
import Link from "next/link";

export function BackLink({ studentId }: { studentId?: number }) {
  return (
    <Link
      href={studentId ? `/#student-${studentId}` : "/"}
      className="inline-flex min-h-11 items-center gap-2 self-start rounded-md font-semibold text-accent underline-offset-3 hover:underline lg:min-h-0"
    >
      <span aria-hidden="true">←</span> Weekly review
    </Link>
  );
}
