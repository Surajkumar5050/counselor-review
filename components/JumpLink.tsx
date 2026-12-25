"use client";
// A name in the 7 day strip. It jumps to that student further down the page.
import type { MouseEvent } from "react";
import { showStudent } from "@/lib/showStudent";

type Props = { studentId: number; name: string; what: string };

export function JumpLink({ studentId, name, what }: Props) {
  function jump(event: MouseEvent) {
    event.preventDefault();
    showStudent(studentId);
  }

  return (
    <a
      href={`#student-${studentId}`}
      onClick={jump}
      className="group flex min-h-12 flex-col justify-center rounded-md px-0.5 text-[15px] font-normal whitespace-nowrap text-quiet lg:block lg:min-h-0 lg:whitespace-normal"
    >
      <span className="font-semibold text-accent underline-offset-3 group-hover:underline lg:mr-2 lg:inline-block">
        {name}
      </span>
      <span className="lg:inline-block">{what}</span>
    </a>
  );
}
