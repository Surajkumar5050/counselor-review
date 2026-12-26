"use client";
// One task, date or session: what it is on the left, when on the right.
// If it can change, the whole line is a button that shows how.
import { useId, useState } from "react";
import type { Line } from "@/lib/student/types";
import { Arrow } from "../Arrow";
import { FixedDateMark } from "../FixedDateMark";
import { FinishTaskButton } from "../saving/FinishTaskButton";
import { FormButton } from "../saving/FormButton";
import { Note } from "./Note";
import { smallButton } from "./smallButton";

type Props = { line: Line; studentId: number; studentName: string };

const row = "flex min-h-11 w-full items-center gap-2 py-2 text-left";

export function NextLine({ line, ...student }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = useId();
  if (!line.form) {
    return (
      <div className={row}>
        <span className="w-3 shrink-0 pl-0.5">{line.isFixedDate && <FixedDateMark />}</span>
        <LineWords line={line} />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={detailsId}
        onClick={() => setIsOpen(!isOpen)}
        className={`group cursor-pointer rounded-md ${row}`}
      >
        <Arrow />
        <LineWords line={line} />
      </button>
      <div id={detailsId} hidden={!isOpen} className="-mt-1.5 pb-3 pl-5">
        <LineDetails line={line} {...student} />
      </div>
    </>
  );
}

// On a phone a task only says how long. Its date is in the details.
function LineWords({ line }: { line: Line }) {
  return (
    <>
      <span className="grow font-medium [overflow-wrap:break-word] group-hover:text-accent">
        {line.form && line.isFixedDate && <FixedDateMark />}
        {line.what}
      </span>
      <span className="pl-2 text-right text-[15px] text-quiet *:whitespace-nowrap max-[359px]:shrink-[99] min-[360px]:shrink-0">
        <span className={isTask(line) ? "max-sm:hidden" : ""}>{line.day},</span>{" "}
        <span className={line.isRed ? "font-semibold text-late" : ""}>{line.when}</span>
      </span>
    </>
  );
}

function LineDetails({ line, studentId, studentName }: Props) {
  const { key, form, what, day, note, answer } = line;
  if (!form) return null;
  const about = `${what}, ${day}`;
  const button = `text-[15px] font-semibold text-accent ${smallButton}`;

  const buttons = (
    <>
      {form.name === "Change date" && <FinishTaskButton studentId={studentId} task={form} className={button} />}
      <FormButton
        form={form}
        studentId={studentId}
        studentName={studentName}
        label={form.name === "Change date" ? "Change date" : "Update"}
        about={about}
        className={button}
      />
    </>
  );

  return (
    <>
      {isTask(line) && <p className="text-[15px] text-quiet sm:hidden">Due {day}</p>}
      {note ? (
        <Note studentId={studentId} studentName={studentName} line={key} note={note} about={about} answer={answer}>
          {buttons}
        </Note>
      ) : (
        <div className="-mb-3 -ml-3 flex flex-wrap">{buttons}</div>
      )}
    </>
  );
}

function isTask({ form }: Line) {
  return form?.name === "Change date";
}
