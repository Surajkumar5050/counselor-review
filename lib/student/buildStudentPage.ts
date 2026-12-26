// Turns one student into what their page shows. The reasons come from the same code as the weekly review.
import { reviewStudent } from "../review/buildReview";
import { addForm } from "../saving/forms";
import { aboutFields, moreFields, ownWordsFields } from "./fields";
import { historyLines, nextLines } from "./lines";
import type { StudentDetails } from "./types";

export type StudentPageData = ReturnType<typeof buildStudentPage>;

export function buildStudentPage(student: StudentDetails, today: Date) {
  const review = reviewStudent(student, today);
  return {
    pronouns: student.pronouns,
    hasTargetDegree: student.targetDegree !== null, // When it's set, the stage already says it.
    isReapplicant: student.isReapplicant,
    review,
    ...nextLines(student, today, review.form),
    add: addForm(student, today),
    history: historyLines(student, today),
    about: aboutFields(student, today),
    more: moreFields(student),
    ownWords: ownWordsFields(student),
  };
}
