// Builds students for the ranking tests. Every "day" counts from the fixed test date.
import { rankStudents } from "./rankStudents";
import type { KeyDate, StudentToRank } from "./types";

export const today = new Date("2026-12-24");

export function day(days: number) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

// Noon in winter Eastern time.
function noon(days: number) {
  const date = day(days);
  date.setUTCHours(17);
  return date;
}

// On track unless a test changes something.
export function makeStudent(changes: Partial<StudentToRank> = {}): StudentToRank {
  return {
    name: "Test Student",
    startedOn: day(-100),
    currentStatus: "junior",
    graduationDate: new Date("2028-05-15"),
    mcatScore: 510,
    targetDegree: "MD",
    entryYear: 2028,
    keyDates: [],
    tasks: [],
    sessions: [held(-10)], // Recent contact, but too long ago to count as prep.
    contacts: [],
    ...changes,
  };
}

let nextId = 1;

export const deadline = (title: string, days: number) => keyDate("deadline", title, days);
export const interview = (title: string, days: number) => keyDate("interview", title, days);
export const mcat = (days: number) => keyDate("mcat", "MCAT", days);

function keyDate(type: KeyDate["type"], title: string, days: number): KeyDate {
  return { id: nextId++, type, title, date: day(days), completedAt: null };
}

export const task = (title: string, days: number) => ({ title, dueDate: day(days), completedAt: null });

export const held = (days: number) => ({ startsAt: noon(days), status: "held" as const });
export const booked = (days: number) => ({ startsAt: noon(days), status: "booked" as const });
export const missed = (days: number) => ({ startsAt: noon(days), status: "missed" as const });

export const contact = (days: number) => ({ contactedOn: day(days) });

// Main reason first, then the others.
export function reasonsFor(student: StudentToRank) {
  const [result] = rankStudents([student], today);
  return [result.mainReason, ...result.otherReasons].map((reason) => reason.text);
}

export function namesInOrder(students: StudentToRank[]) {
  return rankStudents(students, today).map((result) => result.student.name);
}
