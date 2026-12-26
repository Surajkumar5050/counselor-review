// One student with everything their page needs, and the shapes the page shows.
import type { StudentToRank } from "../ranking/types";
import type { StudentToReview } from "../review/buildReview";
import type { FormToOpen } from "../saving/forms";

export type StudentDetails = Omit<StudentToReview, "tasks" | "sessions" | "contacts"> & {
  tasks: (StudentToRank["tasks"][number] & { id: number })[];
  sessions: (StudentToRank["sessions"][number] & { id: number; notes: string | null })[];
  contacts: { id: number; type: "call" | "email" | "text"; contactedOn: Date; note: string | null }[];
  pronouns: string | null;
  homeState: string | null;
  school: string | null;
  degree: string | null;
  gpa: number | null;
  clinicalHours: number | null;
  researchHours: number | null;
  volunteerHours: number | null;
  experienceNotes: string | null;
  isReapplicant: boolean;
  specialties: string | null;
  targetSchools: string | null;
  goals: string | null;
  values: string | null;
  helpWanted: string | null;
};

// One line in a list: a task, a date, a session or a contact.
export type Line = {
  key: string;
  what: string; // "OHSU interview"
  date: string; // "2026-12-26", to keep lines in order.
  day: string; // "Dec 26"
  when: string; // "tomorrow"
  isRed: boolean; // Late, missed or very close.
  isFixedDate?: boolean; // A deadline, MCAT or interview that is still coming.
  note: string | null;
  form?: FormToOpen; // Set when this line can be changed.
  answer?: { key: string; isSaved: boolean }; // For a line with a note: where the AI's answer is kept, and if it's there.
};

// One labeled fact. No values means it was never recorded.
export type Field = {
  label: string;
  values: string[];
  conflict?: string; // Set when the values can't all be right. Says what doesn't match.
};
