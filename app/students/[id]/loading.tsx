// Shown while one student loads.
import { BackLink } from "@/components/student/BackLink";

export default function Loading() {
  return (
    <>
      <BackLink />
      <p role="status" className="rounded-[18px] bg-white px-4 py-6 text-quiet lg:px-[26px]">
        Loading this student…
      </p>
    </>
  );
}
