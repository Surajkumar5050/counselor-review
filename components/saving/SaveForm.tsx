"use client";
// The window every form opens in. If saving fails it stays open, with everything still typed in.
import { useId, useLayoutEffect, useRef } from "react";
import type { FormToOpen } from "@/lib/saving/forms";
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
      <form {...formProps} className="mt-4 flex flex-col gap-4">
        <FormFields form={form} />
        <p role="alert" className="font-medium text-late empty:hidden">
          {problem}
        </p>
        <div className="flex gap-2.5">
          <button
            type="submit"
            aria-disabled={isSaving} // Not "disabled", so the keyboard is still here if saving fails.
            className="h-12 flex-1 cursor-pointer rounded-full bg-accent px-5 font-semibold text-white aria-disabled:cursor-default"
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
