// Works out what a form changes, or why it can't. Nothing here touches the database, and the time is passed in.
import { daysUntil, easternDay, easternMoment, isoDay } from "../dates";
import { conflictingMcats } from "../ranking/rules";
import type { KeyDate, StudentToRank } from "../ranking/types";
import type { FormInput } from "./checkForm";
import { mostPerStudent } from "./formRules";

export type RecordType = "contacts" | "key_dates" | "mcat_dates" | "sessions" | "students" | "tasks";

export type Edit = {
  recordType: RecordType;
  recordId: number | null; // Null adds a new record.
  set: Record<string, unknown>; // The new values.
};

export type StudentRecords = Omit<StudentToRank, "tasks" | "sessions"> & {
  tasks: (StudentToRank["tasks"][number] & { id: number })[];
  sessions: (StudentToRank["sessions"][number] & { id: number })[];
};

const changedElsewhere = "This was changed somewhere else. Reload the page to see it.";
const sameDate = "That's already the date. Pick a different one.";

// Gives back what to save, or a message for the counselor.
export function planEdit(input: FormInput, student: StudentRecords, now: Date): Edit | string {
  switch (input.action) {
    case "log contact":
      if (isFull(student.contacts)) return full("contacts");
      return add("contacts", { type: input.type, contactedOn: input.date, note: input.note });

    case "submit deadline":
    case "move deadline": {
      const deadline = student.keyDates.find(({ id, type }) => id === input.recordId && type === "deadline");
      if (!deadline || deadline.completedAt) return changedElsewhere;
      if (input.action === "submit deadline") return change("key_dates", deadline.id, { completedAt: now });
      if (isSameDay(deadline.date, input.date)) return sameDate;
      return change("key_dates", deadline.id, { date: input.date });
    }

    case "add task":
      if (isFull(student.tasks)) return full("tasks");
      return add("tasks", { title: input.title, dueDate: input.date });

    case "finish task":
    case "move task": {
      const task = student.tasks.find(({ id }) => id === input.recordId);
      if (!task || task.completedAt) return changedElsewhere;
      if (input.action === "finish task") return change("tasks", task.id, { completedAt: now });
      if (isSameDay(task.dueDate, input.date)) return sameDate;
      return change("tasks", task.id, { dueDate: input.date });
    }

    case "book session": {
      if (isFull(student.sessions)) return full("sessions");
      const startsAt = easternMoment(isoDay(input.date), input.time);
      if (!startsAt || startsAt <= now) return "Pick a time that hasn't passed yet.";
      return add("sessions", { startsAt, status: "booked", notes: input.note });
    }

    case "move session":
    case "cancel session": {
      const session = findBooked(student, input.recordId);
      if (!session) return changedElsewhere;
      if (session.startsAt <= now) return "This session has already started. Mark it held or missed.";
      if (input.action === "cancel session") return change("sessions", session.id, { status: "cancelled" });

      const startsAt = easternMoment(isoDay(input.date), input.time);
      if (!startsAt || startsAt <= now) return "Pick a time that hasn't passed yet.";
      if (startsAt.getTime() === session.startsAt.getTime()) return "That's already the time. Pick a different one.";
      return change("sessions", session.id, { startsAt });
    }

    case "mark held":
    case "mark missed": {
      const session = findBooked(student, input.recordId);
      if (!session) return changedElsewhere;
      if (session.startsAt > now) return "This session hasn't started yet.";
      const status = input.action === "mark held" ? "held" : "missed";
      return change("sessions", session.id, { status, notes: input.note });
    }

    case "fix MCAT date": {
      const conflicting = conflictingMcats(student, easternDay(now));
      const right = input.keep === "new" ? { date: input.date } : conflicting.find(({ id }) => id === input.keep);
      if (conflicting.length === 0 || !right) return changedElsewhere;
      const alreadyTaken = mcatsOf(student).filter((mcat) => !conflicting.includes(mcat));
      return setMcatDates(input.studentId, [...alreadyTaken, right]);
    }

    case "add MCAT date":
      if (mcatsOf(student).length > 0) return changedElsewhere;
      return setMcatDates(input.studentId, [{ date: input.date }]);

    case "add MCAT score":
      if (student.mcatScore !== null) return changedElsewhere;
      return change("students", input.studentId, { mcatScore: input.score });

    case "fix status": {
      const isNewDate = !student.graduationDate || !isSameDay(student.graduationDate, input.date);
      const set = {
        ...(input.status !== student.currentStatus && { currentStatus: input.status }),
        ...(isNewDate && { graduationDate: input.date }),
      };
      if (Object.keys(set).length === 0) return "Nothing is different yet. Change the status or the date.";
      return change("students", input.studentId, set);
    }
  }
}

// Keeps the public demo from filling up. The student is locked while saving, so two saves at once can't get past it.
function isFull(records: unknown[]) {
  return records.length >= mostPerStudent;
}

function full(what: string) {
  return `This student already has ${mostPerStudent} ${what}, the most this demo allows. Try another student, or come back after tonight's reset.`;
}

function add(recordType: RecordType, set: Edit["set"]): Edit {
  return { recordType, recordId: null, set };
}

function change(recordType: RecordType, recordId: number, set: Edit["set"]): Edit {
  return { recordType, recordId, set };
}

// All of a student's MCAT dates are saved as one record, so fixing them is one change with one undo.
// A date without an id is new. Any date left out of the list gets hidden.
function setMcatDates(studentId: number, dates: { id?: number; date?: Date }[]): Edit {
  return change("mcat_dates", studentId, { dates: dates.map(({ id, date }) => ({ id, date })) });
}

function mcatsOf(student: StudentRecords): KeyDate[] {
  return student.keyDates.filter((keyDate) => keyDate.type === "mcat");
}

function findBooked(student: StudentRecords, id: number) {
  return student.sessions.find((session) => session.id === id && session.status === "booked");
}

function isSameDay(a: Date, b: Date) {
  return daysUntil(a, b) === 0;
}
