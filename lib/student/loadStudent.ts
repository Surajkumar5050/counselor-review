// Loads one student's page from the database. Null when the id is wrong or nobody has it.
import { easternDay } from "../dates";
import { getChanges, getStudent } from "../getStudents";
import { buildStudentPage } from "./buildStudentPage";
import { changeLines } from "./changeLines";

export async function loadStudent(id: string) {
  // The id comes from the address bar, so it can be anything.
  const isWholeNumber = /^\d{1,9}$/.test(id);
  if (!isWholeNumber) return null;

  const [student, changes] = await Promise.all([getStudent(Number(id)), getChanges(Number(id))]).catch(() => {
    // The raw error can include the database address, so it is not logged or passed on.
    console.error("Student page: could not read from the database");
    throw new Error("Could not load the student");
  });
  if (!student) return null;

  const page = buildStudentPage({ ...student, gpa: student.gpa && student.gpa.toNumber() }, easternDay(new Date()));
  return { ...page, changes: changeLines(changes) };
}
