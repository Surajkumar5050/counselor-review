"use client";
// Tasks or dates: what it is on the left, the day and how long on the right, and buttons under it if it can change.
import type { List } from "@/lib/student/expectedLine";
import type { Line } from "@/lib/student/types";
import { FixedDateMark } from "../FixedDateMark";
import { lighter, useLines } from "../saving/WaitingSaves";
import { LineButtons } from "./LineButtons";

type Props = { lines: Line[]; list?: List; empty?: string; studentId: number; studentName: string };

export function LineList({ lines: savedLines, list, empty, ...student }: Props) {
  const lines = useLines(student.studentId, savedLines, list);
  if (lines.length === 0) return <p className="py-2 text-quiet">{empty}</p>;

  return (
    <ul>
      {lines.map((line) => (
        <li
          key={line.key}
          id={line.key}
          className={`border-line py-2 not-first:border-t ${line.isWaiting ? lighter : ""}`}
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium">
              {line.isFixedDate && <FixedDateMark />}
              {line.what}
            </span>
            <span className="text-right text-[15px] text-quiet">
              <span className="whitespace-nowrap">{line.day}</span>,{" "}
              <span className={`whitespace-nowrap ${line.isRed ? "font-semibold text-late" : ""}`}>{line.when}</span>
            </span>
          </div>
          {line.note && <p className="text-[15px] whitespace-pre-wrap text-quiet">{line.note}</p>}
          {line.key !== "new" && <LineButtons line={line} {...student} />}
        </li>
      ))}
    </ul>
  );
}
