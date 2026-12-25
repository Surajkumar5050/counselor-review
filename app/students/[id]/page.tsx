// One student: why they need you, what's open, what was said, who they are, and what was changed here.
import { cache } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Announce } from "@/components/Announce";
import { BackLink } from "@/components/student/BackLink";
import { ChangeHistory } from "@/components/student/ChangeHistory";
import { DateSection } from "@/components/student/DateSection";
import { FieldList } from "@/components/student/FieldList";
import { HistorySection } from "@/components/student/HistorySection";
import { PhoneFold } from "@/components/student/PhoneFold";
import { StudentHeader } from "@/components/student/StudentHeader";
import { TaskSection } from "@/components/student/TaskSection";
import { WhyTheyNeedYou } from "@/components/student/WhyTheyNeedYou";
import { loadStudent } from "@/lib/student/loadStudent";

const column = "flex min-w-0 flex-col gap-3 lg:gap-4";

const load = cache(loadStudent); // The tab title and the page share one load.

export async function generateMetadata({ params }: PageProps<"/students/[id]">): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const page = await load(id).catch(() => null); // The page itself shows and logs what went wrong.
  return { title: page ? `${page.review.name}, weekly review` : "Student" };
}

export default async function StudentPage({ params }: PageProps<"/students/[id]">) {
  await connection(); // Load on every visit, not once at build time.
  const { id } = await params;
  const page = await load(id);
  if (!page) notFound();
  const student = { studentId: page.review.id, studentName: page.review.name };

  return (
    <>
      <Announce text={`${page.review.name} is ready`} />
      <BackLink studentId={page.review.id} />
      <StudentHeader page={page} />
      <WhyTheyNeedYou review={page.review} />
      {/* The order here is the phone's order. On a wide screen the side part sits beside the other two. */}
      <div className="grid gap-3 lg:grid-cols-[1fr_360px] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-4">
        <div className={column}>
          <TaskSection {...student} tasks={page.tasks} />
          <DateSection {...student} dates={page.dates} bookSession={page.bookSession} />
          <HistorySection
            {...student}
            history={page.history}
            hasLogButton={page.review.reason.button !== "Log contact"}
          />
        </div>
        <div className={`${column} lg:col-start-2 lg:row-span-2 lg:row-start-1`}>
          <PhoneFold title="Profile">
            <FieldList fields={page.profile} />
          </PhoneFold>
          <PhoneFold title="Goals">
            <FieldList fields={page.goals} />
          </PhoneFold>
        </div>
        <div className={column}>
          <PhoneFold title="In their own words">
            <FieldList fields={page.ownWords} labels="above" />
          </PhoneFold>
          <ChangeHistory studentId={page.review.id} changes={page.changes} />
        </div>
      </div>
    </>
  );
}
