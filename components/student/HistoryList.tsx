"use client";
// Past sessions and contacts with their notes, in the order they are given.
import type { List } from "@/lib/student/expectedLine";
import type { Line } from "@/lib/student/types";
import { lighter, useLines } from "../saving/WaitingSaves";
import { LineButtons } from "./LineButtons";

type Props = { lines: Line[]; list?: List; empty?: string; studentId: number; studentName: string };

export function HistoryList({ lines: savedLines, list, empty, ...student }: Props) {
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
          <p className="text-[15px] text-quiet">
            <strong className="font-semibold text-ink">{line.what}</strong> {line.day}, {line.when}
          </p>
          {line.note ? (
            <p className="break-words whitespace-pre-wrap">{line.note}</p>
          ) : (
            <p className="text-[15px] text-quiet">No notes</p>
          )}
          {line.key !== "new" && <LineButtons line={line} {...student} />}
        </li>
      ))}
    </ul>
  );
}
