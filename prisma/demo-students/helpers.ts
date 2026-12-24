// Small helpers that keep the demo students short and easy to read.
// Every "day" counts from today: -3 is three days ago, 0 is today, 5 is in five days.
import type { Prisma } from "../../generated/prisma/client";

export type DemoStudent = Prisma.StudentCreateManyInput & {
  keyDates?: Omit<Prisma.KeyDateCreateManyInput, "studentId">[];
  tasks?: Omit<Prisma.TaskCreateManyInput, "studentId">[];
  sessions?: Omit<Prisma.SessionCreateManyInput, "studentId">[];
  contacts?: Omit<Prisma.ContactCreateManyInput, "studentId">[];
};

// Today's date in US Eastern time, for example "2026-12-24".
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

export function onDay(day: number) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() + day);
  return date;
}

// The hour is winter Eastern time, which is 5 hours behind UTC.
function atHour(day: number, hour: number) {
  const date = onDay(day);
  date.setUTCHours(hour + 5);
  return date;
}

// Students interviewing now start med school in this year.
// From July on, that means next year.
const [year, month] = today.split("-").map(Number);
export const interviewingNow = month >= 7 ? year + 1 : year;
export const applyingNext = interviewingNow + 1;
export const applyingLater = interviewingNow + 2;

// 0 is the coming May graduation (this year's seniors), 1 is a year later, -1 is a year earlier.
export function graduatesIn(years: number) {
  return new Date(Date.UTC(interviewingNow + years, 4, 15));
}

// Leave out "doneDay" if it isn't done yet.
function doneOn(doneDay?: number) {
  return doneDay === undefined ? null : atHour(doneDay, 12);
}

export function deadline(title: string, day: number, doneDay?: number) {
  return { type: "deadline" as const, title, date: onDay(day), completedAt: doneOn(doneDay) };
}

export function mcat(day: number, doneDay?: number) {
  return { type: "mcat" as const, title: "MCAT", date: onDay(day), completedAt: doneOn(doneDay) };
}

export function interview(school: string, day: number, doneDay?: number) {
  return { type: "interview" as const, title: school, date: onDay(day), completedAt: doneOn(doneDay) };
}

export function task(title: string, dueDay: number, doneDay?: number) {
  return { title, dueDate: onDay(dueDay), completedAt: doneOn(doneDay) };
}

export function held(day: number, notes: string) {
  return { startsAt: atHour(day, 14), status: "held" as const, notes };
}

export function missed(day: number, notes: string) {
  return { startsAt: atHour(day, 11), status: "missed" as const, notes };
}

export function booked(day: number, hour: number, notes?: string) {
  return { startsAt: atHour(day, hour), status: "booked" as const, notes };
}

export function call(day: number, note: string) {
  return { type: "call" as const, contactedOn: onDay(day), note };
}

export function email(day: number, note: string) {
  return { type: "email" as const, contactedOn: onDay(day), note };
}

export function text(day: number, note: string) {
  return { type: "text" as const, contactedOn: onDay(day), note };
}
