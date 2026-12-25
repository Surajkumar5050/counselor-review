// A student's name on the weekly review. It opens their page. The padding makes it easier to tap on a phone.
import Link from "next/link";

export function StudentLink({ id, name }: { id: number; name: string }) {
  return (
    <Link
      href={`/students/${id}`}
      className="rounded-sm py-2.5 underline-offset-3 hover:text-accent hover:underline lg:py-0"
    >
      {name}
    </Link>
  );
}
