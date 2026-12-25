// Checks everything the browser sends before anything is saved.
import { z } from "zod";
import { addYears, easternDay } from "../dates";
import * as rules from "./formRules";

const reload = "Reload the page and try again.";
const idRule = z.int().positive().max(2_147_483_647); // The biggest number an id column can hold.

export type FormInput = Extract<ReturnType<typeof checkForm>, { ok: true }>["data"];

// Gives back the form, ready to save, or a message for the counselor.
export function checkForm(input: unknown, now = new Date()) {
  const result = formRules(easternDay(now)).safeParse(input);
  if (result.success) return { ok: true as const, data: result.data };
  return { ok: false as const, message: result.error.issues[0].message };
}

// The id, or null if it can't be one.
export function checkId(input: unknown) {
  return idRule.safeParse(input).data ?? null;
}

// One entry for each thing a form can do. The same action names are kept in the history.
function formRules(today: Date) {
  const form = { studentId: id(), formId: z.uuid(reload) };
  const change = { ...form, recordId: id() };

  const pastDay = day(addYears(today, -1), today, "Pick a date in the last year.", "The date can't be in the future.");
  const comingDay = day(
    today,
    addYears(today, rules.yearsAhead),
    "Pick today or a later date.",
    `Pick a date in the next ${rules.yearsAhead} years.`,
  );
  const mcatDay = day(
    addYears(today, -3),
    addYears(today, 3),
    "Pick a date in the last 3 years.",
    "Pick a date in the next 3 years.",
  );
  const graduationDay = day(addYears(today, -60), addYears(today, 10), "Check the year.", "Check the year.");

  return z.discriminatedUnion(
    "action",
    [
      z.object({
        action: z.literal("log contact"),
        ...form,
        type: z.enum(rules.contactTypes, {
          error: ({ input }) => (input ? "Choose call, email or text." : rules.pickFirst),
        }),
        date: pastDay,
        note,
      }),
      z.object({ action: z.literal("submit deadline"), ...change }),
      z.object({ action: z.literal("move deadline"), ...change, date: comingDay }),
      z.object({ action: z.literal("book session"), ...form, date: comingDay, time, note }),
      z.object({ action: z.literal("move session"), ...change, date: comingDay, time }),
      z.object({ action: z.literal("cancel session"), ...change }),
      z.object({ action: z.literal(["mark held", "mark missed"]), ...change, note }),
      z.object({ action: z.literal("add task"), ...form, title, date: comingDay }),
      z.object({ action: z.literal("finish task"), ...change }),
      z.object({ action: z.literal("move task"), ...change, date: comingDay }),
      z
        .object({ action: z.literal("fix MCAT date"), ...form, keep: dateChoice, date: mcatDay.optional() })
        .refine(({ keep, date }) => keep !== "new" || date, "Pick a date."),
      z.object({ action: z.literal("add MCAT date"), ...form, date: mcatDay }),
      z.object({ action: z.literal("add MCAT score"), ...form, score }),
      z.object({
        action: z.literal("fix status"),
        ...form,
        status: z.enum(rules.statuses, "Choose a status."),
        date: graduationDay,
      }),
    ],
    { error: ({ input }) => ((input as { action?: unknown } | null)?.action ? reload : rules.pickFirst) },
  );
}

function id() {
  return z.custom<number>((value) => idRule.safeParse(value).success, reload);
}

function day(first: Date, last: Date, tooEarly: string, tooLate: string) {
  return z.iso
    .date("Pick a date.")
    .transform((date) => new Date(date))
    .refine((date) => date >= first, tooEarly)
    .refine((date) => date <= last, tooLate);
}

const time = z.string("Pick a time.").regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pick a time.");

const title = text("Write what the task is.")
  .trim()
  .min(1, "Write what the task is.")
  .max(rules.longestTitle, `Keep the task under ${rules.longestTitle} characters.`);

// Kept exactly as typed, unless it's blank.
const note = text("Write the note as text.")
  .max(rules.longestNote, "Keep the note under 1,000 characters.")
  .nullish()
  .transform((words) => (words?.trim() ? words : null));

const scoreMessage = `Enter a score from ${rules.lowestScore} to ${rules.highestScore}.`;
const score = z
  .string(scoreMessage)
  .regex(/^\d{3}$/, scoreMessage)
  .transform(Number)
  .refine((points) => points >= rules.lowestScore && points <= rules.highestScore, scoreMessage);

// The id of the MCAT date to keep, or "new".
const dateChoice = z
  .string("Choose a date.")
  .regex(/^(new|\d{1,9})$/, "Choose a date.")
  .transform((choice) => (choice === "new" ? choice : Number(choice)));

function text(message: string) {
  return z.string(message).refine((words) => !words.includes("\0"), "There is a character that can't be saved.");
}
