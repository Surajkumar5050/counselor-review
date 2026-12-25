// What a form still needs before it can be saved, or null when it's ready.
// Only for forms where a careless click on Save could store something that never happened.
import { isoDay } from "../dates";
import { pickFirst } from "./formRules";
import type { FormToOpen } from "./forms";

type Typed = Record<string, FormDataEntryValue | undefined>;

export function whatIsMissing(form: FormToOpen, typed: Typed, now = new Date()): string | null {
  switch (form.name) {
    case "Log contact":
      return typed.type ? null : pickFirst;

    case "Update deadline":
      if (!typed.action) return pickFirst;
      if (typed.action === "submit deadline") return null;
      if (!typed.date) return "Pick the new date first.";
      return typed.date === isoDay(form.date) ? "That's already the date. Pick a different one." : null;

    case "Update session": {
      const isOver = form.startsAt <= now; // A coming one starts on "Move it", which can't save the same time again.
      return isOver && !typed.action ? pickFirst : null;
    }

    case "Fix MCAT date":
      if (!typed.keep) return "Pick the right date first.";
      return typed.keep === "new" && !typed.date ? "Pick the new date first." : null;

    default:
      return null;
  }
}
