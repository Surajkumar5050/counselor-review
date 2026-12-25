// Checks everything the browser sends before anything is saved.
import { z } from "zod";
import { easternDay } from "../dates";

export const contactTypes = ["call", "email", "text"] as const;
export const longestNote = 1000;

const idRule = z.int().positive().max(2_147_483_647); // The biggest number an id column can hold.
const oneYear = 366 * 24 * 60 * 60 * 1000;

export type ContactInput = Extract<ReturnType<typeof checkContact>, { ok: true }>["data"];

// Gives back the contact, ready to save, or a message for the counselor.
export function checkContact(input: unknown, today = easternDay(new Date())) {
  const result = contactRules(today).safeParse(input);
  if (result.success) return { ok: true as const, data: result.data };
  return { ok: false as const, message: result.error.issues[0].message };
}

// The id, or null if it can't be one.
export function checkId(input: unknown) {
  return idRule.safeParse(input).data ?? null;
}

function contactRules(today: Date) {
  return z.object(
    {
      studentId: z.custom<number>((id) => idRule.safeParse(id).success, "Reload the page and try again."),
      type: z.enum(contactTypes, "Choose call, email or text."),
      date: z.iso
        .date("Pick a date.")
        .transform((date) => new Date(date))
        .refine((date) => date <= today, "The date can't be in the future.")
        .refine((date) => today.getTime() - date.getTime() <= oneYear, "Pick a date in the last year."),
      note: z
        .string("Write the note as text.")
        .max(longestNote, "Keep the note under 1,000 characters.")
        .refine((note) => !note.includes("\0"), "The note has a character that can't be saved.")
        .nullish()
        .transform((note) => (note?.trim() ? note : null)), // Kept exactly as typed, unless it's blank.
      formId: z.uuid("Reload the page and try again."),
    },
    "Reload the page and try again.",
  );
}
