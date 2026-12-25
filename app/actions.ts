"use server";
// What the buttons call to save. Everything that arrives here is checked first, because anyone can send anything.
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { logProblem, withErrorId } from "@/lib/logProblem";
import { checkForm, checkId } from "@/lib/saving/checkForm";
import { saveForm, saveReview, saveUndo, saveUndoReview, type SaveResult } from "@/lib/saving/save";
import { takeSave } from "@/lib/saving/takeSave";

const badId: SaveResult = { ok: false, message: "Reload the page and try again." };
const noSavesLeft: SaveResult = {
  ok: false,
  message: "You've reached today's limit for changes in this demo. You can still look around, and save again tomorrow.",
};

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
    if (!(await takeSave(await headers()))) return noSavesLeft;
    const result = await save();
    refresh(); // Sends the updated page back with the answer.
    return result;
  } catch (error) {
    const id = logProblem(what, error);
    return { ok: false, message: withErrorId("We couldn't save that. Wait a moment, then try again.", id) };
  }
}
