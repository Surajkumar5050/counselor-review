"use server";
// What the buttons call to save. Everything that arrives here is checked first, because anyone can send anything.
import { refresh } from "next/cache";
import { checkForm, checkId } from "@/lib/saving/checkForm";
import { saveForm, saveReview, saveUndo, saveUndoReview, type SaveResult } from "@/lib/saving/save";

const badId: SaveResult = { ok: false, message: "Reload the page and try again." };

// Every form ends up here. Its action says what to do, like "log contact" or "move task".
export async function submitForm(input: unknown): Promise<SaveResult> {
  const form = checkForm(input);
  if (!form.ok) return form;
  return trySaving(form.data.action, () => saveForm(form.data));
}

export async function markReviewed(studentId: unknown): Promise<SaveResult> {
  const id = checkId(studentId);
  return id ? trySaving("mark a student reviewed", () => saveReview(id)) : badId;
}

export async function undoChange(changeId: unknown): Promise<SaveResult> {
  const id = checkId(changeId);
  return id ? trySaving("undo a change", () => saveUndo(id)) : badId;
}

export async function undoReview(studentId: unknown): Promise<SaveResult> {
  const id = checkId(studentId);
  return id ? trySaving("undo a review", () => saveUndoReview(id)) : badId;
}

async function trySaving(what: string, save: () => Promise<SaveResult>): Promise<SaveResult> {
  try {
    const result = await save();
    refresh(); // Sends the updated page back with the answer.
    return result;
  } catch {
    // The raw error can include names, notes or the database address, so it is not logged.
    console.error(`Saving failed: could not ${what}`);
    return { ok: false, message: "We couldn't save that. Wait a moment, then try again." };
  }
}
