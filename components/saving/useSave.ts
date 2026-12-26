"use client";
// Runs one save and shows its message. "isSaving" stays true until the page is up to date, so nothing can be clicked twice.
import { startTransition, useTransition } from "react";
import type { SaveResult } from "@/lib/saving/save";
import { useShowMessage } from "./SaveMessages";
import { useShowWaiting, type WaitingSave } from "./WaitingSaves";

const noAnswer: SaveResult = { ok: false, message: "We couldn't save that. Check your connection, then try again." };

// Runs the save. If the server can't be reached, that is an answer too, not a crash.
export async function getResult(action: () => Promise<SaveResult>) {
  return action().catch(() => noAnswer);
}

export function useSave() {
  const showMessage = useShowMessage();
  const showWaiting = useShowWaiting();
  const [isSaving, startSaving] = useTransition();

  function save(action: () => Promise<SaveResult>, returnTo: string[], waiting?: WaitingSave) {
    startSaving(async () => {
      if (waiting) showWaiting(waiting);
      const result = await getResult(action);
      startTransition(() => showMessage({ ...result, returnTo })); // Together with the updated list, not before it.
    });
  }

  return { isSaving, save };
}
