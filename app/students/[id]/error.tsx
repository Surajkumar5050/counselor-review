"use client";
// Shown when one student can't load, for example if the database is down. No technical details here.
import { Message } from "@/components/Message";
import { BackLink } from "@/components/student/BackLink";
import { TryAgainButton } from "@/components/TryAgainButton";

export default function ErrorMessage({ retry }: { retry: () => void }) {
  return (
    <>
      <BackLink />
      <Message isAlert title="We couldn't load this student." text="Nothing is lost. Wait a moment, then try again.">
        <TryAgainButton onClick={() => retry()} />
      </Message>
    </>
  );
}
