// One student: why they need you, what's next, what was said last, who they are, and what was changed here.
import { cache } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Announce } from "@/components/Announce";
import { AboutSection } from "@/components/student/AboutSection";
import { BackLink } from "@/components/student/BackLink";
import { ChangeHistory } from "@/components/student/ChangeHistory";
import { NextSection } from "@/components/student/NextSection";
import { NotesSection } from "@/components/student/NotesSection";
import { StudentHeader } from "@/components/student/StudentHeader";
import { WhyTheyNeedYou } from "@/components/student/WhyTheyNeedYou";
import { loadStudent } from "@/lib/student/loadStudent";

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
      {/* The order here is the phone's order. On a wide screen "About" sits beside the other two. */}
      <div className="grid gap-3 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-4">
        <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
          <NextSection {...student} next={page.next} finished={page.finished} add={page.add} />
          <NotesSection
            {...student}
            history={page.history}
            hasLogButton={page.review.reason.button !== "Log contact"}
          />
        </div>
        <AboutSection page={page} />
      </div>
      <ChangeHistory studentId={page.review.id} changes={page.changes} />
    </>
  );
}
