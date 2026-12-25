"use client";
// The window every form opens in. If saving fails it stays open, with everything still typed in.
import { useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { FormToOpen } from "@/lib/saving/forms";
import { whatIsMissing } from "@/lib/saving/whatIsMissing";
import { FormFields } from "./FormFields";
import { formTitle } from "./formTitle";
import { useFormSave } from "./useFormSave";

type Props = {
  form: FormToOpen;
  studentId: number;
  studentName: string;
  returnTo: string[];
  onClose: () => void;
};

export function SaveForm({ form, studentId, studentName, returnTo, onClose }: Props) {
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
    onSaved: onClose,
    onProblem: () => {
      if (!dialog.current?.open) dialog.current?.showModal(); // Pressing Escape twice closes it even while saving.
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

  useLayoutEffect(() => {
    const opened = dialog.current;
    opened?.showModal();
    return () => opened?.close(); // Also gives the keyboard back to the button that opened it.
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
        onSubmit={formProps.onSubmit}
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
