// The labeled facts on the student page: profile, goals and their own words.
import { dateWithYear } from "../dates";
import { conflictingMcats, isGapYearTooEarly } from "../ranking/rules";
import type { Field, StudentDetails } from "./types";

export function profileFields(student: StudentDetails, today: Date): Field[] {
  return [
    makeField("School", student.school),
    makeField("Degree", student.degree),
    makeField("GPA", student.gpa?.toFixed(2)),
    ...statusFields(student, today),
    makeField("MCAT score", student.mcatScore),
    mcatDateField(student, today),
    makeField("Clinical hours", student.clinicalHours),
    makeField("Research hours", student.researchHours),
    makeField("Volunteer hours", student.volunteerHours),
    makeField("Experience", student.experienceNotes),
    makeField("Home state", student.homeState),
  ];
}

export function goalFields(student: StudentDetails): Field[] {
  return [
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

function statusFields(student: StudentDetails, today: Date): Field[] {
  const status = student.currentStatus && inWords(student.currentStatus);
  const graduation = student.graduationDate && dateWithYear(student.graduationDate);

  if (status && graduation && isGapYearTooEarly(student, today)) {
    return [
      {
        label: "Status and graduation",
        values: [status, `Graduates ${graduation}`],
        conflict: "These don't match. A gap year starts after graduation.",
      },
    ];
  }
  return [makeField("Status", status), makeField("Graduation", graduation)];
}

function mcatDateField(student: StudentDetails, today: Date): Field {
  const conflicting = conflictingMcats(student, today);
  if (conflicting.length > 0) {
    return {
      label: "MCAT date",
      values: conflicting.map((mcat) => dateWithYear(mcat.date)),
      conflict: "These don't match. Only one can be the test date.",
    };
  }
  const mcats = student.keyDates.filter((keyDate) => keyDate.type === "mcat");
  const inOrder = mcats.sort((a, b) => a.date.getTime() - b.date.getTime());
  return { label: "MCAT date", values: inOrder.map((mcat) => dateWithYear(mcat.date)) };
}

// Blank or missing means not recorded. Zero is a real answer. Text is never changed.
function makeField(label: string, value: string | number | null | undefined): Field {
  if (value === null || value === undefined) return { label, values: [] };
  if (typeof value === "number") return { label, values: [value.toLocaleString("en-US")] };
  return { label, values: value.trim() === "" ? [] : [value] };
}

// "gap_year" becomes "Gap year".
function inWords(status: string) {
  const words = status.replace("_", " ");
  return words[0].toUpperCase() + words.slice(1);
}
