// Who this is: name, pronouns, stage, degree, and whether they applied before.
import type { StudentPageData } from "@/lib/student/buildStudentPage";

export function StudentHeader({ page }: { page: StudentPageData }) {
  const facts = [
    page.pronouns ?? "Pronouns not recorded",
    page.review.stage,
    page.hasTargetDegree ? null : "Target degree not recorded",
    page.isReapplicant ? "Re-applicant" : "First-time applicant",
  ].filter((fact) => fact !== null);

  return (
    <header className="lg:flex lg:items-baseline lg:gap-6">
      <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight lg:text-[38px]">
        {page.review.name}
      </h1>
      {/* Each fact has a dot before it. The first dot on every line sits outside the box, so it's hidden. */}
      <div className="overflow-hidden">
        <ul className="-ml-5 flex flex-wrap text-[15px] text-quiet">
          {facts.map((fact) => (
            <li key={fact} className="before:inline-block before:w-5 before:text-center before:content-['·']">
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
