// Says what a saved change did, in plain words. Used for the message after saving and for the history.
import { dateWithYear, easternDay, easternTime, shortDate } from "../dates";
import { statusInWords } from "./formRules";

export type SavedChange = { action: string; before: unknown; after: unknown };

// Dates are text here, because the history is kept as JSON.
type Saved = Record<string, string> & { dates?: { date: string }[] };

const contactWords: Record<string, string> = { call: "a call", email: "an email", text: "a text" };

// Every line starts with a verb, so "Undid:" can go in front of it.
const words: Record<string, (after: Saved, before: Saved) => string> = {
  "mark reviewed": () => "Marked reviewed",
  "log contact": (contact) => `Logged ${contactWords[contact.type]} from ${day(contact.contactedOn)}`,
  "submit deadline": (deadline) => `Marked ${deadline.title} submitted`,
  "move deadline": (deadline, before) => `Moved ${deadline.title} from ${day(before.date)} to ${day(deadline.date)}`,
  "book session": (session) => `Booked a session for ${dayAndTime(session.startsAt)}`,
  "move session": (session, before) =>
    `Moved a session from ${dayAndTime(before.startsAt)} to ${dayAndTime(session.startsAt)}`,
  "cancel session": (session) => `Cancelled the session on ${sessionDay(session)}`,
  "mark held": (session) => `Marked the session on ${sessionDay(session)} held`,
  "mark missed": (session) => `Marked the session on ${sessionDay(session)} missed`,
  "add task": (task) => `Added a task, ${task.title}`,
  "finish task": (task) => `Marked ${task.title} done`,
  "move task": (task, before) => `Moved ${task.title} from ${day(before.dueDate)} to ${day(task.dueDate)}`,
  "fix MCAT date": (mcats) => `Set the MCAT date to ${latestDay(mcats)}`,
  "add MCAT date": (mcats) => `Added the MCAT date, ${latestDay(mcats)}`,
  "add MCAT score": (student) => `Added the MCAT score, ${student.mcatScore}`,
  "fix status": (student, before) => `Changed ${statusChanges(student, before).join(" and ")}`,
};

export function changeInWords({ action, before, after }: SavedChange) {
  const inWords = words[action];
  return inWords ? inWords(after as Saved, before as Saved) : "Changed something";
}

export function lowerFirst(text: string) {
  return text[0].toLowerCase() + text.slice(1);
}

function statusChanges(after: Saved, before: Saved) {
  const changes = [];
  if (after.currentStatus) {
    changes.push(`status from ${inWordsOrBlank(before.currentStatus)} to ${statusInWords(after.currentStatus)}`);
  }
  if (after.graduationDate) {
    changes.push(`graduation from ${fullDay(before.graduationDate)} to ${fullDay(after.graduationDate)}`);
  }
  return changes;
}

function inWordsOrBlank(status: string | null) {
  return status ? statusInWords(status) : "not recorded";
}

function fullDay(date: string | null) {
  return date ? dateWithYear(new Date(date)) : "not recorded";
}

function day(date: string) {
  return shortDate(new Date(date));
}

function sessionDay(session: Saved) {
  return shortDate(easternDay(new Date(session.startsAt)));
}

function dayAndTime(startsAt: string) {
  const moment = new Date(startsAt);
  return `${shortDate(easternDay(moment))} at ${easternTime(moment)}`;
}

// The one they are going to take. Earlier ones are tests they already took.
function latestDay({ dates = [] }: Saved) {
  return day(
    dates
      .map(({ date }) => date)
      .sort()
      .at(-1) ?? "",
  );
}
