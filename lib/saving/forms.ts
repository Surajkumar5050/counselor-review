// Which form each button opens, with what the form needs to show. The name is also the button's label.
import { eventsWithoutPrep, conflictingMcats } from "../ranking/rules";
import type { KeyDate, Reason, StudentToRank } from "../ranking/types";

type Event = { type: KeyDate["type"]; title: string; date: Date }; // An MCAT or interview that still needs prep.

export type FormToOpen =
  | { name: "Log contact" }
  | { name: "Update deadline"; id: number; title: string; date: Date }
  | { name: "Book session"; needPrep: Event[] }
  | { name: "Update session"; id: number; startsAt: Date; notes: string | null; needPrep: Event[] }
  | { name: "Add"; needPrep: Event[] } // A task or a session.
  | { name: "Add task"; title?: string; date?: Date } // Filled in already for a suggested task.
  | { name: "Change date"; id: number; title: string; date: Date }
  | { name: "Fix MCAT date"; dates: { id: number; date: Date }[] }
  | { name: "Add MCAT date" }
  | { name: "Add MCAT score" }
  | { name: "Fix status"; status: string | null; graduationDate: Date | null };

// The form for the button on a reason. Null when there is no form for it.
export function formForReason(reason: Reason, student: StudentToRank, today: Date): FormToOpen | null {
  switch (reason.button) {
    case "Log contact":
    case "Add MCAT date":
    case "Add MCAT score":
      return { name: reason.button };
    case "Update deadline": {
      const deadline = student.keyDates.find(({ id }) => id === reason.keyDateId);
      return deadline ? updateDeadline(deadline) : null;
    }
    case "Book session":
      return bookSession(student, today);
    case "Fix MCAT date":
      return { name: "Fix MCAT date", dates: conflictingMcats(student, today).map(({ id, date }) => ({ id, date })) };
    case "Fix status":
      return { name: "Fix status", status: student.currentStatus, graduationDate: student.graduationDate };
    default:
      return null;
  }
}

export function updateDeadline({ id, title, date }: { id: number; title: string; date: Date }): FormToOpen {
  return { name: "Update deadline", id, title, date };
}

export function addForm(student: StudentToRank, today: Date): FormToOpen {
  return { name: "Add", needPrep: needPrep(student, today) };
}

export function bookSession(student: StudentToRank, today: Date): FormToOpen {
  return { name: "Book session", needPrep: needPrep(student, today) };
}

// Looks at the student as if this session wasn't there, to warn when moving it leaves an exam without prep.
export function updateSession(
  session: StudentToRank["sessions"][number] & { id: number; notes: string | null },
  student: StudentToRank,
  today: Date,
): FormToOpen {
  const { id, startsAt, notes } = session;
  const others = student.sessions.filter((other) => other !== session);
  return { name: "Update session", id, startsAt, notes, needPrep: needPrep({ ...student, sessions: others }, today) };
}

function needPrep(student: StudentToRank, today: Date) {
  return eventsWithoutPrep(student, today).map(({ type, title, date }) => ({ type, title, date }));
}

// What to warn about when a session is on this day. A session only counts as prep on an earlier day,
// except on the day of the exam or interview itself. Then one today counts, if it comes first.
export function prepWarning(day: Date, needPrep: Event[], today: Date) {
  const missed = needPrep.find((event) => day >= event.date);
  if (!missed) return null;
  const isSameDay = day.getTime() === missed.date.getTime();
  if (isSameDay && day.getTime() === today.getTime()) {
    return `Make sure it's before the ${missed.type === "mcat" ? "MCAT" : "interview"}.`;
  }
  const when = isSameDay ? "on the same day as" : "after";
  return `This is ${when} the ${missed.title}, so it won't count as prep. You can still save it.`;
}
