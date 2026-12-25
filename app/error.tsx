"use client";
// Shown when the page can't load, for example if the database is down. No technical details here.
import { TryAgainButton } from "@/components/TryAgainButton";
import { withErrorId } from "@/lib/logProblem";

type Props = { error: Error & { digest?: string }; retry: () => void };

export default function ErrorMessage({ error, retry }: Props) {
  return (
    <>
      <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight lg:text-[38px]">
        Weekly review
      </h1>
      <section role="alert" className="rounded-[18px] bg-white px-4 py-6 lg:px-[26px]">
        <h2 className="font-heading text-[21px] font-bold tracking-tight lg:text-2xl">
          We couldn&apos;t load your students.
        </h2>
        <p className="mt-1 text-quiet">
          {withErrorId("Nothing is lost. Wait a moment, then try again.", error.digest)}
        </p>
        <TryAgainButton onClick={() => retry()} />
      </section>
    </>
  );
}
