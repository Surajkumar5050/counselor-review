// What a line will say when a save is done. The page shows it at once, a little lighter, until the server answers.
// The server still decides. When it's done, the real line takes this one's place.
import { daysUntil, easternDay, easternMoment, easternTime, isoDay } from "../dates";
import { whenIs } from "../ranking/rules";
import type { FormToOpen } from "../saving/forms";
import { contactNames, howLongAgo, isVeryClose, makeLine, sessionNames } from "./lines";
import type { Line } from "./types";

export type List = "tasks" | "dates" | "history";
export type Typed = Record<string, FormDataEntryValue | undefined>;
export type ExpectedLine = { list: List; line: Line }; // It takes the place of the line with the same key, or is new.

const newKey = "new";

// Null when the form changes something that isn't a line, like an MCAT score.
export function expectedLine(form: FormToOpen, typed: Typed, today: Date): ExpectedLine | null {
  const action = String(typed.action);
  const day = typed.date ? new Date(String(typed.date)) : today;
  const note = String(typed.note ?? "").trim() || null;
  const when = whenIs(daysUntil(day, today));

  switch (form.name) {
    case "Log contact": {
      const what = contactNames[typed.type as keyof typeof contactNames];
      return { list: "history", line: makeLine(newKey, what, day, howLongAgo(day, today), false, note) };
    }
    case "Add":
    case "Add task":
    case "Book session":
      if (action === "book session") return { list: "dates", line: sessionLine(newKey, typed, day, when, note) };
      return { list: "tasks", line: makeLine(newKey, String(typed.title).trim(), day, when) };

    case "Change date": {
      const isDone = action === "finish task";
      const line = makeLine(`task-${form.id}`, form.title, isDone ? today : day, isDone ? "finished" : when);
      return { list: "tasks", line };
    }
    case "Update deadline": {
      const key = `date-${form.id}`;
      if (action === "submit deadline") return { list: "dates", line: makeLine(key, form.title, today, "submitted") };
      return { list: "dates", line: makeLine(key, form.title, day, when, isVeryClose(day, today)) };
    }

    case "Update session": {
      const key = `session-${form.id}`;
      if (action === "move session") return { list: "dates", line: sessionLine(key, typed, day, when, form.notes) };

      const status = action === "mark held" ? "held" : action === "mark missed" ? "missed" : "cancelled";
      const oldDay = easternDay(form.startsAt);
      const line = makeLine(
        key,
        sessionNames[status],
        oldDay,
        howLongAgo(oldDay, today),
        false,
        status === "cancelled" ? form.notes : note,
      );
      return { list: "history", line };
    }
    default:
      return null;
  }
}

function sessionLine(key: string, typed: Typed, day: Date, when: string, note: string | null) {
  const startsAt = easternMoment(isoDay(day), String(typed.time));
  return makeLine(key, startsAt ? `Session, ${easternTime(startsAt)}` : "Session", day, when, false, note);
}
