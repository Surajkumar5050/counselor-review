"use server";
// What the buttons call to save. Everything that arrives here is checked first, because anyone can send anything.
import { refresh } from "next/cache";
import { checkContact, checkId } from "@/lib/saving/checkInput";
import { saveContact, saveReview, saveUndo, saveUndoReview, type SaveResult } from "@/lib/saving/save";

const badId: SaveResult = { ok: false, message: "Reload the page and try again." };

export async function logContact(input: unknown): Promise<SaveResult> {
  const contact = checkContact(input);
  if (!contact.ok) return contact;
  return trySaving("log a contact", () => saveContact(contact.data));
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
