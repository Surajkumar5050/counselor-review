// The labeled facts on the student page. A few are always shown, the rest opens with "More about".
import { dateWithYear, shortDate } from "../dates";
import { conflictingMcats, isGapYearTooEarly } from "../ranking/rules";
import { statusInWords } from "../saving/formRules";
import type { Field, StudentDetails } from "./types";

// What a counselor needs before a call.
export function aboutFields(student: StudentDetails, today: Date): Field[] {
  return [
    makeField("School", student.school),
    makeField("GPA", student.gpa?.toFixed(2)),
    makeField("MCAT", mcatInWords(student, today)),
    makeField("Status", statusOf(student, today)),
    makeField("Target degree", student.targetDegree?.replace("_", "-")),
  ];
}

export function moreFields(student: StudentDetails): Field[] {
  return [
    makeField("Degree", student.degree),
    makeField("Graduation", student.graduationDate && dateWithYear(student.graduationDate)),
    { label: "MCAT date", values: mcatsInOrder(student).map(({ date }) => dateWithYear(date)) },
    makeField("Clinical hours", student.clinicalHours),
    makeField("Research hours", student.researchHours),
    makeField("Volunteer hours", student.volunteerHours),
    makeField("Experience", student.experienceNotes),
    makeField("Home state", student.homeState),
    makeField("Target schools", student.targetSchools),
    makeField("Specialties", student.specialties),
    makeField("Cycle", student.entryYear && `Starting med school in ${student.entryYear}`),
  ];
}

export function ownWordsFields(student: StudentDetails): Field[] {
  return [
    makeField("Goals", student.goals),
    makeField("Values", student.values),
    makeField("Help they want", student.helpWanted),
  ];
}

// The score, or when the test is. Two dates that can't both be right are both shown.
function mcatInWords(student: StudentDetails, today: Date) {
  const conflicting = conflictingMcats(student, today);
  const coming = mcatsInOrder(student).find(({ date }) => date >= today);
  const lastTaken = mcatsInOrder(student).findLast(({ date }) => date < today);
  const when =
    conflicting.length > 0
      ? conflicting.map(({ date }) => shortDate(date)).join(" or ")
      : coming && shortDate(coming.date);

  if (student.mcatScore !== null) return when ? `${student.mcatScore}, again on ${when}` : String(student.mcatScore);
  if (when) return conflicting.length > 0 ? when : `Test on ${when}`;
  return lastTaken && `Taken ${dateWithYear(lastTaken.date)}, score not recorded`;
}

function mcatsInOrder({ keyDates }: StudentDetails) {
  return keyDates.filter(({ type }) => type === "mcat").sort((a, b) => a.date.getTime() - b.date.getTime());
}

// A gap year starts after graduation, so when it doesn't, both are shown.
function statusOf(student: StudentDetails, today: Date) {
  const status = student.currentStatus && statusInWords(student.currentStatus);
  if (!student.graduationDate || !isGapYearTooEarly(student, today)) return status;
  return `${status}, but graduates ${dateWithYear(student.graduationDate)}`;
}

// Blank or missing means not recorded. Zero is a real answer. Text is never changed.
function makeField(label: string, value: string | number | null | undefined): Field {
  if (value === null || value === undefined) return { label, values: [] };
  if (typeof value === "number") return { label, values: [value.toLocaleString("en-US")] };
  return { label, values: value.trim() === "" ? [] : [value] };
}
