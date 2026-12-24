// Loads every student with what the ranking needs. Anything the counselor removed is left out.
import { db } from "./db";

export function getStudentsToRank() {
  return db.student.findMany({
    include: {
      keyDates: true,
      tasks: { where: { removedAt: null } },
      sessions: { where: { removedAt: null } },
      contacts: { where: { removedAt: null } },
    },
  });
}
