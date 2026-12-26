// The lists on the student page: what's next, what is finished, and past sessions and contacts.
import { daysUntil, easternDay, easternTime, isoDay, shortDate } from "../dates";
import { countDays, whenIs } from "../ranking/rules";
import { updateDeadline, updateSession, type FormToOpen } from "../saving/forms";
import type { Line, StudentDetails } from "./types";

const veryCloseDays = 3;

// Tasks, dates and booked sessions in one list by date, so what is late or missed comes first.
// On the same day, dates go before tasks.
export function nextLines(student: StudentDetails, today: Date, mainForm: FormToOpen | null) {
  const tasks = taskLines(student, today);
  const dates = dateLines(student, today, mainForm);
  return {
    next: [...dates.comingUp, ...tasks.open].sort((a, b) => a.date.localeCompare(b.date)),
    finished: [...tasks.finished, ...dates.past].sort((a, b) => b.date.localeCompare(a.date)),
  };
}

function taskLines({ tasks }: StudentDetails, today: Date) {
  return {
    open: tasks
      .filter((task) => !task.completedAt)
      .map((task) => {
        const daysLeft = daysUntil(task.dueDate, today);
        return daysLeft < 0
          ? openTaskLine(task, `${countDays(-daysLeft)} late`, true)
          : openTaskLine(task, whenIs(daysLeft));
      }),
    finished: tasks.flatMap(({ id, title, completedAt }) =>
      completedAt ? [makeLine(`task-${id}`, title, easternDay(completedAt), "finished")] : [],
    ),
  };
}

function openTaskLine({ id, title, dueDate }: StudentDetails["tasks"][number], when: string, isRed = false): Line {
  return {
    ...makeLine(`task-${id}`, title, dueDate, when, isRed),
    form: { name: "Change date", id, title, date: dueDate },
  };
}

// Coming up also keeps deadlines that were missed and never sent, so they can't disappear.
// The deadline the main button opens gets no second button here.
function dateLines(student: StudentDetails, today: Date, mainForm: FormToOpen | null) {
  const dates = student.keyDates.map((keyDate) => ({ ...keyDate, daysLeft: daysUntil(keyDate.date, today) }));
  const isComingUp = (date: (typeof dates)[number]) =>
    !date.completedAt && (date.daysLeft >= 0 || date.type === "deadline");

  const isInMainForm = (id: number) => mainForm?.name === "Update deadline" && mainForm.id === id;

  const openDates = dates.filter(isComingUp).map((keyDate) => {
    const { id, type, title, date, daysLeft } = keyDate;
    const when = daysLeft < 0 ? `missed by ${countDays(-daysLeft)}` : whenIs(daysLeft);
    const what = type === "deadline" && daysLeft >= 0 ? `${title} due` : title; // The same words as the weekly page.
    const line = makeLine(`date-${id}`, what, date, when, isVeryClose(date, today));
    const form = type === "deadline" && !isInMainForm(id) ? updateDeadline(keyDate) : undefined;
    return { day: date, startsAt: date, line: { ...line, form, isFixedDate: true } };
  });
  const sessions = student.sessions
    .filter((session) => isUpcomingSession(session, today))
    .map((session) => {
      const { id, startsAt, notes } = session;
      const day = easternDay(startsAt);
      const what = `Session, ${easternTime(startsAt)}`;
      const line = makeLine(`session-${id}`, what, day, whenIs(daysUntil(day, today)), false, notes);
      return { day, startsAt, line: { ...line, form: updateSession(session, student, today) } };
    });

  return {
    comingUp: [...openDates, ...sessions]
      .sort((a, b) => a.day.getTime() - b.day.getTime() || a.startsAt.getTime() - b.startsAt.getTime())
      .map(({ line }) => line),
    past: dates
      .filter((date) => !isComingUp(date))
      .map(({ id, type, title, date, completedAt }) => {
        const isSubmitted = type === "deadline" && completedAt;
        const day = isSubmitted ? easternDay(completedAt) : date;
        return makeLine(`date-${id}`, title, day, isSubmitted ? "submitted" : howLongAgo(day, today));
      }),
  };
}

// Sessions and contacts together, newest first.
export function historyLines(student: StudentDetails, today: Date): Line[] {
  const sessions = student.sessions
    .filter((session) => !isUpcomingSession(session, today))
    .map((session) => ({
      key: `session-${session.id}`,
      what: sessionNames[session.status],
      day: easternDay(session.startsAt),
      note: session.notes,
      form: session.status === "booked" ? updateSession(session, student, today) : undefined,
    }));
  const contacts = student.contacts.map(({ id, type, contactedOn, note }) => ({
    key: `contact-${id}`,
    what: contactNames[type],
    day: contactedOn,
    note,
    form: undefined,
  }));

  return [...sessions, ...contacts]
    .sort((a, b) => b.day.getTime() - a.day.getTime())
    .map(({ key, what, day, note, form }) => ({
      ...makeLine(key, what, day, howLongAgo(day, today), false, note),
      form,
    }));
}

export const sessionNames = {
  held: "Session",
  missed: "Missed session",
  cancelled: "Cancelled session",
  booked: "Session, not marked as held", // Booked for a day that has passed.
};

export const contactNames = { call: "Call", email: "Email", text: "Text" };

function isUpcomingSession({ status, startsAt }: StudentDetails["sessions"][number], today: Date) {
  return status === "booked" && daysUntil(easternDay(startsAt), today) >= 0;
}

// "today", "yesterday" or "5 days ago". A cancelled session can still be in the future.
export function howLongAgo(day: Date, today: Date) {
  const daysAgo = -daysUntil(day, today);
  if (daysAgo <= 0) return whenIs(-daysAgo);
  return daysAgo === 1 ? "yesterday" : `${countDays(daysAgo)} ago`;
}

// A deadline, MCAT or interview that was missed or is at most 3 days away turns red.
export function isVeryClose(day: Date, today: Date) {
  return daysUntil(day, today) <= veryCloseDays;
}

export function makeLine(
  key: string,
  what: string,
  day: Date,
  when: string,
  isRed = false,
  note: string | null = null,
): Line {
  return { key, what, date: isoDay(day), day: shortDate(day), when, isRed, note };
}
