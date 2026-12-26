"use client";
// What each form asks for. The server checks all of it again in lib/saving/checkForm.ts.
import { useState } from "react";
import { addYears, isoDay, shortDate } from "@/lib/dates";
import * as rules from "@/lib/saving/formRules";
import type { FormToOpen } from "@/lib/saving/forms";
import { Action, Choice, Field, Labeled, NoteField, oneLine, today } from "./inputs";
import { MoveOrCancelFields, SessionTimeFields } from "./SessionFields";

export function FormFields({ form }: { form: FormToOpen }) {
  switch (form.name) {
    case "Log contact":
      return <ContactFields />;
    case "Update deadline":
      return <DeadlineFields date={form.date} />;
    case "Book session":
      return (
        <>
          <Action does="book session" />
          <SessionTimeFields needPrep={form.needPrep} />
          <NoteField />
        </>
      );
    case "Update session":
      return form.startsAt <= new Date() ? <HeldOrMissedFields notes={form.notes} /> : <MoveOrCancelFields {...form} />;
    case "Add":
      return <TaskOrSessionFields {...form} />;
    case "Add task":
      return (
        <>
          <Action does="add task" />
          <TaskFields title={form.title} date={form.date} />
        </>
      );
    case "Change date":
      return (
        <>
          <Action does="move task" />
          <ComingDateField label="New due date" start={form.date} />
        </>
      );
    case "Fix MCAT date":
      return <McatChoiceFields dates={form.dates} />;
    case "Add MCAT date":
      return (
        <>
          <Action does="add MCAT date" />
          <Field label="MCAT date" type="date" name="date" />
        </>
      );
    case "Add MCAT score":
      return (
        <>
          <Action does="add MCAT score" />
          <Field
            label="MCAT score"
            hint={`${rules.lowestScore} to ${rules.highestScore}`}
            type="number"
            inputMode="numeric"
            name="score"
            min={rules.lowestScore}
            max={rules.highestScore}
          />
        </>
      );
    case "Fix status":
      return <StatusFields status={form.status} graduationDate={form.graduationDate} />;
  }
}

function TaskOrSessionFields({ needPrep }: Extract<FormToOpen, { name: "Add" }>) {
  const [action, setAction] = useState("add task");
  return (
    <>
      <Choice
        name="action"
        label="What to add"
        options={[
          { value: "add task", label: "Task" },
          { value: "book session", label: "Session" },
        ]}
        chosen={action}
        onChoose={setAction}
      />
      {action === "add task" ? (
        <TaskFields />
      ) : (
        <>
          <SessionTimeFields needPrep={needPrep} />
          <NoteField />
        </>
      )}
    </>
  );
}

function TaskFields({ title, date }: { title?: string; date?: Date }) {
  return (
    <>
      <Field label="Task" name="title" maxLength={rules.longestTitle} autoComplete="off" defaultValue={title} />
      <ComingDateField label="Due date" start={date} />
    </>
  );
}

// Today or later. Starts on the date it has now, unless that has passed.
function ComingDateField({ label, start }: { label: string; start?: Date }) {
  const first = today();
  const last = isoDay(addYears(new Date(first), rules.yearsAhead));
  const now = start && isoDay(start) >= first ? isoDay(start) : "";
  return <Field label={label} type="date" name="date" min={first} max={last} defaultValue={now} />;
}

const typeLabels = { call: "Call", email: "Email", text: "Text" };

function ContactFields() {
  return (
    <>
      <Action does="log contact" />
      <Choice
        name="type"
        label="How"
        options={rules.contactTypes.map((type) => ({ value: type, label: typeLabels[type] }))}
      />
      <Field label="Date" type="date" name="date" max={today()} defaultValue={today()} />
      <NoteField />
    </>
  );
}

function DeadlineFields({ date }: { date: Date }) {
  const [action, setAction] = useState(""); // Nothing is picked at first, so a careless Save can't mark it submitted.
  return (
    <>
      <Choice
        name="action"
        label="What happened"
        options={[
          { value: "submit deadline", label: "Submitted" },
          { value: "move deadline", label: "Change date" },
        ]}
        onChoose={setAction}
      />
      {action === "move deadline" && <ComingDateField label="New deadline" start={date} />}
    </>
  );
}

function HeldOrMissedFields({ notes }: { notes: string | null }) {
  return (
    <>
      <Choice
        name="action"
        label="How it went"
        options={[
          { value: "mark held", label: "Held" },
          { value: "mark missed", label: "Missed" },
        ]}
      />
      <NoteField label="Notes" start={notes} />
    </>
  );
}

function McatChoiceFields({ dates }: { dates: { id: number; date: Date }[] }) {
  const [keep, setKeep] = useState("");
  return (
    <>
      <Action does="fix MCAT date" />
      <Choice
        name="keep"
        label="The right date"
        options={[
          ...dates.map(({ id, date }) => ({ value: String(id), label: shortDate(date) })),
          { value: "new", label: "Another" },
        ]}
        onChoose={setKeep}
      />
      {keep === "new" && <Field label="MCAT date" type="date" name="date" />}
    </>
  );
}

function StatusFields({ status, graduationDate }: { status: string | null; graduationDate: Date | null }) {
  return (
    <>
      <Action does="fix status" />
      <Labeled label="Status">
        <select name="status" required defaultValue={status ?? ""} className={oneLine}>
          {!status && <option value="">Choose one</option>}
          {rules.statuses.map((value) => (
            <option key={value} value={value}>
              {rules.statusInWords(value)}
            </option>
          ))}
        </select>
      </Labeled>
      <Field
        label="Graduation date"
        type="date"
        name="date"
        defaultValue={graduationDate ? isoDay(graduationDate) : ""}
      />
    </>
  );
}
