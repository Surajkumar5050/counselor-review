// Loads one student's page from the database. Null when the id is wrong or nobody has it.
import { easternDay } from "../dates";
import { read, type Db } from "../db";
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
    const found = await read((db) => readStudent(db, Number(id)));
    if (!found) return null;

    const { student, changes, answers } = found;
    const page = buildStudentPage({ ...student, gpa: student.gpa && student.gpa.toNumber() }, easternDay(new Date()));
    const addAnswer = <L extends Line>(line: L) => ({
      ...line,
      answer: answers.find((answer) => answer.line === line.key),
    });
    return {
      ...page,
      dates: { ...page.dates, comingUp: page.dates.comingUp.map(addAnswer) },
      history: page.history.map(addAnswer),
      changes: changeLines(changes),
    };
  } catch (error) {
    throw pageProblem("load a student", error);
  }
}

async function readStudent(db: Db, id: number) {
  const [student, changes] = await Promise.all([getStudent(db, id), getChanges(db, id)]);
  if (!student) return null;
  return { student, changes, answers: await savedNotes(student, (keys) => findSavedKeys(db, keys)) };
}
