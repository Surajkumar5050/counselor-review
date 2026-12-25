"use client";
// The day and time of a session, always in US Eastern. Warns when the session is too late to count as prep.
import { useState } from "react";
import { addYears, easternClock, easternDay, isoDay } from "@/lib/dates";
import { yearsAhead } from "@/lib/saving/formRules";
import { prepWarning, type FormToOpen } from "@/lib/saving/forms";
import { Choice, Field, today } from "./inputs";

type UpdateSession = Extract<FormToOpen, { name: "Update session" }>;
type TimeProps = { needPrep: UpdateSession["needPrep"]; startsAt?: Date };

export function SessionTimeFields({ needPrep, startsAt }: TimeProps) {
  const [day, setDay] = useState(startsAt ? isoDay(easternDay(startsAt)) : "");
  const warning = day && prepWarning(new Date(day), needPrep);

  return (
    <>
      <div className="grid gap-3 min-[360px]:grid-cols-2">
        <Field
          label="Date"
          type="date"
          name="date"
          min={today()}
          max={isoDay(addYears(new Date(today()), yearsAhead))}
          defaultValue={day}
          onChange={(event) => setDay(event.target.value)}
        />
        <Field label="Time" type="time" name="time" defaultValue={startsAt && easternClock(startsAt)} />
      </div>
      <p className="-mt-2.5 text-[15px] text-quiet">Time is US Eastern</p>
      <p role="status" className="rounded-xl bg-new px-3 py-2 text-[15px] font-medium empty:hidden">
        {warning && `${warning} You can still save it.`}
      </p>
    </>
  );
}

export function MoveOrCancelFields({ startsAt, needPrep }: UpdateSession) {
  const [action, setAction] = useState("move session");
  return (
    <>
      <Choice
        name="action"
        label="What to do"
        options={[
          { value: "move session", label: "Move it" },
          { value: "cancel session", label: "Cancel it" },
        ]}
        chosen={action}
        onChoose={setAction}
      />
      {action === "move session" && <SessionTimeFields needPrep={needPrep} startsAt={startsAt} />}
    </>
  );
}
