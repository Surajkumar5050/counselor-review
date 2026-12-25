// Loads one student's page from the database. Null when the id is wrong or nobody has it.
import { easternDay } from "../dates";
import { getChanges, getStudent } from "../getStudents";
import { pageProblem } from "../logProblem";
import { savedNotes } from "../suggestions/savedNotes";
import { findSavedKeys } from "../suggestions/store";
import { buildStudentPage } from "./buildStudentPage";
import { changeLines } from "./changeLines";
import type { Line } from "./types";

export async function loadStudent(id: string) {
  // The id comes from the address bar, so it can be anything.
  const isWholeNumber = /^\d{1,9}$/.test(id);
  if (!isWholeNumber) return null;

  try {
    const [student, changes] = await Promise.all([getStudent(Number(id)), getChanges(Number(id))]);
    if (!student) return null;

    const page = buildStudentPage({ ...student, gpa: student.gpa && student.gpa.toNumber() }, easternDay(new Date()));
    const saved = await savedNotes(student, findSavedKeys);
    const markSaved = <L extends Line>(line: L) => ({ ...line, hasSavedAnswer: saved.includes(line.key) });
    return {
      ...page,
      dates: { ...page.dates, comingUp: page.dates.comingUp.map(markSaved) },
      history: page.history.map(markSaved),
      changes: changeLines(changes),
    };
  } catch (error) {
    throw pageProblem("load a student", error);
  }
}
