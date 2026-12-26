"use client";
// Saves a form the counselor filled in. If it fails, the form stays with everything typed in, and "problem" says why.
import { startTransition, useState, useTransition, type FormEvent } from "react";
import { submitForm } from "@/app/actions";
import type { Typed } from "@/lib/student/expectedLine";
import { useShowMessage } from "./SaveMessages";
import { getResult } from "./useSave";
import { useShowWaiting, type WaitingSave } from "./WaitingSaves";

type Options = {
  studentId: number;
  recordId?: number;
  returnTo: string[];
  whatToExpect: (typed: Typed) => Omit<WaitingSave, "studentId">; // Shown until the save is done.
  onSaved: () => void;
  onProblem?: () => void;
};

export function useFormSave({ studentId, recordId, returnTo, whatToExpect, onSaved, onProblem }: Options) {
  const [formId, setFormId] = useState(() => crypto.randomUUID()); // The server saves each id only once.
  const [problem, setProblem] = useState("");
  const [isSaving, startSaving] = useTransition();
  const showMessage = useShowMessage();
  const showWaiting = useShowWaiting();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const typed = Object.fromEntries(new FormData(event.currentTarget));
    setProblem("");
    startSaving(async () => {
      showWaiting({ studentId, ...whatToExpect(typed) });
      const result = await getResult(() => submitForm({ ...typed, studentId, recordId, formId }));
      startTransition(() => {
        if (!result.ok) {
          onProblem?.();
          return setProblem(result.message);
        }
        onSaved();
        showMessage({ ...result, returnTo });
      });
    });
  }

  // A change makes it a new form, so a second try never keeps the older words.
  const onChange = () => setFormId(crypto.randomUUID());

  return { isSaving, problem, setProblem, form: { onSubmit, onChange } };
}
