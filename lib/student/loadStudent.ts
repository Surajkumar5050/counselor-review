// Loads one student's page from the database. Null when the id is wrong or nobody has it.
import { easternDay } from "../dates";
import { getStudent } from "../getStudents";
import { buildStudentPage } from "./buildStudentPage";

export async function loadStudent(id: string) {
  // The id comes from the address bar, so it can be anything.
  const isWholeNumber = /^\d{1,9}$/.test(id);
  if (!isWholeNumber) return null;

  const student = await getStudent(Number(id)).catch(() => {
    // The raw error can include the database address, so it is not logged or passed on.
    console.error("Student page: could not read from the database");
    throw new Error("Could not load the student");
  });
  if (!student) return null;

  return buildStudentPage({ ...student, gpa: student.gpa && student.gpa.toNumber() }, easternDay(new Date()));
}
