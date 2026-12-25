// Loads students with their dates, tasks, sessions and contacts. Anything the counselor removed is left out.
import { db } from "./db";

export const theirRecords = {
  keyDates: { where: { removedAt: null } },
  tasks: { where: { removedAt: null } },
  sessions: { where: { removedAt: null } },
  contacts: { where: { removedAt: null } },
};

export function getStudentsToRank() {
  return db.student.findMany({ include: theirRecords });
}

// Null when there is no student with this id.
export function getStudent(id: number) {
  return db.student.findUnique({ where: { id }, include: theirRecords });
}

// Everything that was changed for one student, newest first.
export function getChanges(studentId: number) {
  return db.change.findMany({
    where: { studentId },
    include: { undoes: true, undoneBy: { select: { id: true } } },
    orderBy: { id: "desc" },
  });
}
