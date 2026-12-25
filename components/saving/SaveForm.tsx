"use client";
// The window every form opens in. If saving fails it stays open, with everything still typed in.
import { startTransition, useId, useLayoutEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { submitForm } from "@/app/actions";
import type { FormToOpen } from "@/lib/saving/forms";
import { FormFields } from "./FormFields";
import { formTitle } from "./formTitle";
import { useShowMessage } from "./SaveMessages";
import { getResult } from "./useSave";

type Props = {
  form: FormToOpen;
  studentId: number;
  studentName: string;
  returnTo: string[];
  onClose: () => void;
};

export function SaveForm({ form, studentId, studentName, returnTo, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [formId, setFormId] = useState(() => crypto.randomUUID()); // The server saves each id only once.
  const [problem, setProblem] = useState("");
  const [isSaving, startSaving] = useTransition();
  const showMessage = useShowMessage();
  const titleId = useId();
  const { title, detail } = formTitle(form, studentName);
  const recordId = "id" in form ? form.id : undefined;

  useLayoutEffect(() => {
    const opened = dialog.current;
    opened?.showModal();
    return () => opened?.close(); // Also gives the keyboard back to the button that opened it.
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const typed = Object.fromEntries(new FormData(event.currentTarget));
    setProblem("");
    startSaving(async () => {
      const result = await getResult(() => submitForm({ ...typed, studentId, recordId, formId }));
      startTransition(() => {
        if (!result.ok) {
          if (!dialog.current?.open) dialog.current?.showModal(); // Pressing Escape twice closes it even while saving.
          return setProblem(result.message);
        }
        onClose();
        showMessage({ ...result, returnTo });
      });
    });
  }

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
      {/* A change makes it a new form, so a second try never keeps the older words. */}
      <form onSubmit={submit} onChange={() => setFormId(crypto.randomUUID())} className="mt-4 flex flex-col gap-4">
        <FormFields form={form} />
        <p role="alert" className="font-medium text-late empty:hidden">
          {problem}
        </p>
        <div className="flex gap-2.5">
          <button
            type="submit"
            disabled={isSaving}
            className="h-12 flex-1 cursor-pointer rounded-full bg-accent px-5 font-semibold text-white disabled:cursor-default"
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
