"use client";
// Sessions and contacts with their notes, in the order they are given.
import type { List } from "@/lib/student/expectedLine";
import type { Line } from "@/lib/student/types";
import { FormButton } from "../saving/FormButton";
import { lighter, useLines } from "../saving/WaitingSaves";
import { Note } from "./Note";
import { smallButton } from "./smallButton";

type Student = { studentId: number; studentName: string };
type Props = Student & { lines: Line[]; list?: List; empty?: string };

export function NoteList({ lines: savedLines, list, empty, ...student }: Props) {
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
          <NoteOrNothing line={line} {...student} />
        </li>
      ))}
    </ul>
  );
}

function NoteOrNothing({ line, ...student }: Student & { line: Line }) {
  const about = `${line.what}, ${line.day}`;
  const updateButton = line.form && (
    <FormButton
      form={line.form}
      {...student}
      label="Update"
      about={about}
      className={`text-[15px] font-semibold text-accent ${smallButton}`}
    />
  );
  if (!line.note) return updateButton ? <div className="-mb-3 -ml-3">{updateButton}</div> : null;
  if (line.key === "new") return <p className="break-words whitespace-pre-wrap">{line.note}</p>;

  return (
    <Note {...student} line={line.key} note={line.note} about={about} answer={line.answer}>
      {updateButton}
    </Note>
  );
}
