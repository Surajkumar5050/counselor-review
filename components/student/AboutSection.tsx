// Who they are. A few facts for the call, and everything else behind "More about".
import type { StudentPageData } from "@/lib/student/buildStudentPage";
import { FieldList } from "./FieldList";
import { PhoneFold } from "./PhoneFold";
import { SmallFold } from "./SmallFold";

export function AboutSection({ page }: { page: StudentPageData }) {
  const [firstName] = page.review.name.split(" ");

  return (
    <PhoneFold title={`About ${firstName}`}>
      <FieldList fields={page.about} />
      <SmallFold label={`More about ${firstName}`}>
        <FieldList fields={page.more} />
        <h3 className="border-t border-line pt-3 pb-1 font-semibold">In their own words</h3>
        <FieldList fields={page.ownWords} />
      </SmallFold>
    </PhoneFold>
  );
}
