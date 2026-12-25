// Where a student is in applying, in a few words. For example "Preparing for MCAT, MD".
import { daysUntil, interviewingYear } from "../dates";
import type { StudentToRank } from "../ranking/types";

export function stageOf(student: StudentToRank, today: Date) {
  const degree = student.targetDegree?.replace("_", "/"); // MD_PhD in the database, MD/PhD on the page.
  return [step(student, today), degree].filter(Boolean).join(", ");
}

function step(student: StudentToRank, today: Date) {
  if (!student.entryYear) return "Cycle not set";

  const thisCycle = interviewingYear(today);
  if (student.entryYear <= thisCycle) return "Applied this cycle";
  if (student.entryYear > thisCycle + 1) return "Applying later";
  return stillHasMcat(student, today) ? "Preparing for MCAT" : "Working on essays";
}

// A test is coming up, or they have no score and no test date yet.
function stillHasMcat(student: StudentToRank, today: Date) {
  const mcats = student.keyDates.filter((keyDate) => keyDate.type === "mcat");
  if (mcats.length === 0) return student.mcatScore === null;
  return mcats.some((mcat) => !mcat.completedAt && daysUntil(mcat.date, today) >= 0);
}
