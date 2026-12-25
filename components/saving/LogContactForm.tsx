"use client";
// The form to log a contact. If saving fails it stays open, with everything still typed in.
import { startTransition, useId, useLayoutEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { submitForm } from "@/app/actions";
import { easternDay } from "@/lib/dates";
import { contactTypes, longestNote } from "@/lib/saving/formRules";
import { useShowMessage } from "./SaveMessages";
import { getResult } from "./useSave";

type Props = { studentId: number; studentName: string; returnTo: string[]; onClose: () => void };

const typeLabels = { call: "Call", email: "Email", text: "Text" };

export function LogContactForm({ studentId, studentName, returnTo, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [formId, setFormId] = useState(() => crypto.randomUUID()); // The server saves each id only once.
  const [problem, setProblem] = useState("");
  const [isSaving, startSaving] = useTransition();
  const showMessage = useShowMessage();
  const id = useId();
  const today = easternDay(new Date()).toISOString().slice(0, 10);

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
      const result = await getResult(() => submitForm({ ...typed, action: "log contact", studentId, formId }));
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
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault(); // Escape. React closes it instead, and not in the middle of saving.
        if (!isSaving) onClose();
      }}
      className="sheet m-auto max-h-dvh w-full overflow-y-auto overscroll-contain rounded-[22px] bg-white p-5 text-ink max-lg:mb-0 max-lg:max-w-full max-lg:rounded-b-none lg:max-w-[440px] lg:p-6"
    >
      <h2 id={`${id}-title`} className="font-heading text-xl font-bold tracking-tight">
        Log contact with {studentName}
      </h2>
      {/* A change makes it a new form, so a second try never keeps the older words. */}
      <form onSubmit={submit} onChange={() => setFormId(crypto.randomUUID())} className="mt-4 flex flex-col gap-4">
        <fieldset className="grid grid-cols-3 gap-2">
          <legend className="sr-only">How</legend>
          {contactTypes.map((type) => (
            <label
              key={type}
              className="grid h-12 cursor-pointer place-items-center rounded-full border-[1.5px] border-outline font-semibold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input type="radio" name="type" value={type} defaultChecked={type === "call"} className="sr-only" />
              {typeLabels[type]}
            </label>
          ))}
        </fieldset>
        <label className="flex flex-col gap-1 font-medium">
          Date
          <input
            type="date"
            name="date"
            required
            max={today}
            defaultValue={today}
            className="h-12 w-full min-w-0 appearance-none rounded-xl border-[1.5px] border-outline bg-white px-3 text-base font-normal"
          />
        </label>
        <label className="flex flex-col gap-1 font-medium">
          <span>
            Note <span className="font-normal text-quiet">(optional)</span>
          </span>
          <textarea
            name="note"
            rows={3}
            maxLength={longestNote}
            className="w-full rounded-xl border-[1.5px] border-outline bg-white px-3 py-2 text-base font-normal"
          />
        </label>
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
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
