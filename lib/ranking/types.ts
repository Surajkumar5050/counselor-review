// What the ranking needs to know about a student, and what it gives back.
// Rows from the database already have this shape, but nothing here depends on the database.

export type StudentToRank = {
  name: string;
  startedOn: Date;
  currentStatus: string | null;
  graduationDate: Date | null;
  mcatScore: number | null;
  targetDegree: string | null;
  entryYear: number | null;
  keyDates: KeyDate[];
  tasks: { title: string; dueDate: Date; completedAt: Date | null }[];
  sessions: { startsAt: Date; status: "booked" | "held" | "missed" | "cancelled" }[];
  contacts: { contactedOn: Date }[];
};

export type KeyDate = {
  id: number;
  type: "deadline" | "mcat" | "interview";
  title: string;
  date: Date;
  completedAt: Date | null;
};

export type Reason = {
  rule: 1 | 2 | 3 | 4 | 5 | 6; // Which ranking rule matched. 1 goes first.
  text: string; // Plain words for the counselor, like "Essay 12 days late".
  fixedWhen?: string; // What ends it, like "Burrell secondary is fixed". Only for urgent reasons, rule 1.
  timeWords: string | null; // The part of the text that changes each day, like "12 days late".
  nextAction: string;
  button: string | null; // The button for that action. Null when there is nothing to do.
  daysLeft: number | null; // Settles ties. Negative means late, null means no date is involved.
  keyDateId?: number; // Which deadline it's about, so its button opens the right one.
};

export type RankedStudent<Student extends StudentToRank> = {
  position: number; // 1 is who to look at first.
  student: Student;
  mainReason: Reason;
  otherReasons: Reason[];
  nextAction: string;
};
