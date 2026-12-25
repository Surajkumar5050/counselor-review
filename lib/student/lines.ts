// The lists on the student page: tasks, dates, and past sessions and contacts.
import { daysUntil, easternDay, easternTime, shortDate } from "../dates";
import { countDays, whenIs } from "../ranking/rules";
import type { Line, StudentDetails } from "./types";

const veryCloseDays = 3;

export function taskLines({ tasks }: StudentDetails, today: Date) {
  const open = tasks
    .filter((task) => !task.completedAt)
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
    .map((task) => ({ task, daysLeft: daysUntil(task.dueDate, today) }));

  return {
    late: open
      .filter(({ daysLeft }) => daysLeft < 0)
      .map(({ task, daysLeft }) => makeLine(task.id, task.title, task.dueDate, `${countDays(-daysLeft)} late`, true)),
    upcoming: open
      .filter(({ daysLeft }) => daysLeft >= 0)
      .map(({ task, daysLeft }) => makeLine(task.id, task.title, task.dueDate, whenIs(daysLeft))),
    finished: tasks
      .flatMap((task) => (task.completedAt ? [{ ...task, day: easternDay(task.completedAt) }] : []))
      .sort((a, b) => b.day.getTime() - a.day.getTime())
      .map((task) => makeLine(task.id, task.title, task.day, "finished")),
  };
}

// Coming up also keeps deadlines that were missed and never sent, so they can't disappear.
export function dateLines(student: StudentDetails, today: Date) {
  const dates = student.keyDates.map((keyDate) => ({ ...keyDate, daysLeft: daysUntil(keyDate.date, today) }));
  const isComingUp = (date: (typeof dates)[number]) =>
    !date.completedAt && (date.daysLeft >= 0 || date.type === "deadline");

  const openDates = dates.filter(isComingUp).map(({ id, title, date, daysLeft }) => ({
    day: date,
    startsAt: date,
    line: makeLine(
      `date ${id}`,
      title,
      date,
      daysLeft < 0 ? `missed by ${countDays(-daysLeft)}` : whenIs(daysLeft),
      daysLeft <= veryCloseDays,
    ),
  }));
  const sessions = student.sessions
    .filter((session) => isUpcomingSession(session, today))
    .map(({ id, startsAt, notes }) => {
      const day = easternDay(startsAt);
      const what = `Session, ${easternTime(startsAt)}`;
      return { day, startsAt, line: makeLine(`session ${id}`, what, day, whenIs(daysUntil(day, today)), false, notes) };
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
        return { day, line: makeLine(id, title, day, isSubmitted ? "submitted" : howLongAgo(day, today)) };
      })
      .sort((a, b) => b.day.getTime() - a.day.getTime())
      .map(({ line }) => line),
  };
}

// Sessions and contacts together, newest first.
export function historyLines(student: StudentDetails, today: Date): Line[] {
  const sessions = student.sessions
    .filter((session) => !isUpcomingSession(session, today))
    .map(({ id, startsAt, status, notes }) => ({
      key: `session ${id}`,
      what: sessionNames[status],
      day: easternDay(startsAt),
      note: notes,
    }));
  const contacts = student.contacts.map(({ id, type, contactedOn, note }) => ({
    key: `contact ${id}`,
    what: contactNames[type],
    day: contactedOn,
    note,
  }));

  return [...sessions, ...contacts]
    .sort((a, b) => b.day.getTime() - a.day.getTime())
    .map(({ key, what, day, note }) => makeLine(key, what, day, howLongAgo(day, today), false, note));
}

const sessionNames = {
  held: "Session",
  missed: "Missed session",
  cancelled: "Cancelled session",
  booked: "Session, not marked as held", // Booked for a day that has passed.
};

const contactNames = { call: "Call", email: "Email", text: "Text" };

function isUpcomingSession({ status, startsAt }: StudentDetails["sessions"][number], today: Date) {
  return status === "booked" && daysUntil(easternDay(startsAt), today) >= 0;
}

// "today", "yesterday" or "5 days ago". A cancelled session can still be in the future.
function howLongAgo(day: Date, today: Date) {
  const daysAgo = -daysUntil(day, today);
  if (daysAgo <= 0) return whenIs(-daysAgo);
  return daysAgo === 1 ? "yesterday" : `${countDays(daysAgo)} ago`;
}

function makeLine(
  key: string | number,
  what: string,
  day: Date,
  when: string,
  isRed = false,
  note: string | null = null,
): Line {
  return { key: String(key), what, day: shortDate(day), when, isRed, note };
}
