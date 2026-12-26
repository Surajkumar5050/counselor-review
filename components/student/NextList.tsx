"use client";
// Tasks and dates, one line each. A save that is on its way already shows here, a little lighter.
import type { List } from "@/lib/student/expectedLine";
import type { Line } from "@/lib/student/types";
import { lighter, useLines } from "../saving/WaitingSaves";
import { NextLine } from "./NextLine";

type Props = { lines: Line[]; list?: List; empty?: string; studentId: number; studentName: string };

export function NextList({ lines: savedLines, list, empty, ...student }: Props) {
  const lines = useLines(student.studentId, savedLines, list);
  if (lines.length === 0) return <p className="py-2.5 text-quiet">{empty}</p>;

  return (
    <ul>
      {lines.map((line) => (
        <li key={line.key} id={line.key} className={`border-line not-first:border-t ${line.isWaiting ? lighter : ""}`}>
          <NextLine line={line} {...student} />
        </li>
      ))}
    </ul>
  );
}
