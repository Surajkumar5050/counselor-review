// Shown when the id in the address is wrong, or that student isn't here.
import { Message } from "@/components/Message";
import { BackLink } from "@/components/student/BackLink";

export default function StudentNotFound() {
  return (
    <>
      <BackLink />
      <Message
        title="We couldn't find that student."
        text="The link may be old or have a typo. Pick them from the weekly review."
      />
    </>
  );
}
