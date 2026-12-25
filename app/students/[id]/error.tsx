"use client";
// Shown when one student can't load, for example if the database is down. No technical details here.
import { Message } from "@/components/Message";
import { BackLink } from "@/components/student/BackLink";
import { TryAgainButton } from "@/components/TryAgainButton";
import { withErrorId } from "@/lib/logProblem";

type Props = { error: Error & { digest?: string }; retry: () => void };

export default function ErrorMessage({ error, retry }: Props) {
  return (
    <>
      <BackLink />
      <Message
        isAlert
        title="We couldn't load this student."
        text={withErrorId("Nothing is lost. Wait a moment, then try again.", error.digest)}
      >
        <TryAgainButton onClick={() => retry()} />
      </Message>
    </>
  );
}
