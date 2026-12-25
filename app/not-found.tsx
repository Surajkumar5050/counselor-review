// Shown for any address that isn't a page, like /students with no id.
import { Message } from "@/components/Message";
import { BackLink } from "@/components/student/BackLink";

export default function NotFound() {
  return (
    <>
      <BackLink />
      <Message title="We couldn't find that page." text="All your students are in the weekly review." />
    </>
  );
}
