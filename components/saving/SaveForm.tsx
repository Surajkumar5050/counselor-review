"use client";
// The window every form opens in. It closes when Save is clicked, because the page shows the result at once.
// If saving fails it opens again, with everything still typed in.
import { useId, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { easternDay, isoDay } from "@/lib/dates";
import type { FormToOpen } from "@/lib/saving/forms";
import { whatIsMissing } from "@/lib/saving/whatIsMissing";
import { expectedLine, type Typed } from "@/lib/student/expectedLine";
import { FormFields } from "./FormFields";
import { formTitle } from "./formTitle";
import { useFormSave } from "./useFormSave";

type Props = {
  form: FormToOpen;
  studentId: number;
  studentName: string;
  returnTo: string[];
  onClose: () => void;
  onSaved?: () => void;
};

export function SaveForm({ form, studentId, studentName, returnTo, onClose, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { title, detail } = formTitle(form, studentName);
  const {
    isSaving,
    problem,
    setProblem,
    form: formProps,
  } = useFormSave({
    studentId,
    recordId: "id" in form ? form.id : undefined,
    returnTo,
    whatToExpect: (typed) => whatToExpect(form, typed),
    onSaved: () => {
      onClose();
      onSaved?.();
    },
    onProblem: () => {
      if (!dialog.current?.open) dialog.current?.showModal();
    },
  });

  const [isReady, setIsReady] = useState(() => whatIsMissing(form, {}) === null);
  const missingIn = (fields: HTMLFormElement) => whatIsMissing(form, Object.fromEntries(new FormData(fields)));

  function onChange(fields: HTMLFormElement) {
    formProps.onChange();
    setProblem("");
    setIsReady(missingIn(fields) === null);
  }

  // Pressing Enter in a field comes here too, because the browser then clicks Save itself.
  function onSave(event: MouseEvent<HTMLButtonElement>) {
    const missing = event.currentTarget.form && missingIn(event.currentTarget.form);
    if (!missing) return;
    event.preventDefault();
    setProblem(missing);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    formProps.onSubmit(event);
    dialog.current?.close(); // Also gives the keyboard back to the button that opened it.
  }

  useLayoutEffect(() => {
    const opened = dialog.current;
    opened?.showModal();
    return () => opened?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault(); // Escape. React closes it instead, and not in the middle of saving.
        if (!isSaving) onClose();
      }}
      className="sheet m-auto max-h-dvh w-full overflow-y-auto overscroll-contain rounded-[22px] bg-white p-5 text-ink max-lg:mb-0 max-lg:max-w-full max-lg:rounded-b-none lg:max-w-[440px] lg:p-6"
    >
      <h2 id={titleId} className="font-heading text-xl font-bold tracking-tight">
        {title}
      </h2>
      {detail && <p className="text-quiet">{detail}</p>}
      <form
        onSubmit={onSubmit}
        onChange={(event) => onChange(event.currentTarget)}
        className="mt-4 flex flex-col gap-4"
      >
        <FormFields form={form} />
        <p role="alert" className="font-medium text-late empty:hidden">
          {problem}
        </p>
        <div className="flex gap-2.5">
          <button
            type="submit"
            onClick={onSave}
            aria-disabled={isSaving || !isReady} // Not "disabled", so it can still say what's missing, and keeps the keyboard.
            className={`h-12 flex-1 cursor-pointer rounded-full px-5 font-semibold aria-disabled:cursor-default ${isReady ? "bg-accent text-white" : "bg-track text-quiet"}`}
          >
            {isSaving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="h-12 cursor-pointer rounded-full bg-soft px-6 font-medium text-quiet hover:bg-highlight disabled:cursor-default"
          >
            Close
          </button>
        </div>
      </form>
    </dialog>
  );
}

function whatToExpect(form: FormToOpen, typed: Typed) {
  const today = easternDay(new Date());
  const isContactToday = form.name === "Log contact" && typed.date === isoDay(today);
  return { expected: expectedLine(form, typed, today), note: isContactToday ? "Contacted today" : undefined };
}
