// Turns one student into what their page shows. The reasons come from the same code as the weekly review.
import { reviewStudent } from "../review/buildReview";
import { bookSession } from "../saving/forms";
import { goalFields, ownWordsFields, profileFields } from "./fields";
import { dateLines, historyLines, taskLines } from "./lines";
import type { StudentDetails } from "./types";

export type StudentPageData = ReturnType<typeof buildStudentPage>;

export function buildStudentPage(student: StudentDetails, today: Date) {
  const review = reviewStudent(student, today);
  return {
    pronouns: student.pronouns,
    hasTargetDegree: student.targetDegree !== null, // When it's set, the stage already says it.
    isReapplicant: student.isReapplicant,
    review,
    tasks: taskLines(student, today),
    dates: dateLines(student, today, review.form),
    bookSession: review.reason.button === "Book session" ? null : bookSession(student, today),
    history: historyLines(student, today),
    profile: profileFields(student, today),
    goals: goalFields(student),
    ownWords: ownWordsFields(student),
  };
}
