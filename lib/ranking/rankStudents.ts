// Puts students in order: who needs the counselor first, why, and what to do next.
import { daysUntil } from "../dates";
import {
  bookedSessionDays,
  conflictingInfoReasons,
  daysSinceContact,
  deadlineReasons,
  lateTaskReasons,
  missingInfoReasons,
  noContactReasons,
  prepReasons,
  urgentPrepReasons,
  whenIs,
} from "./rules";
import type { RankedStudent, Reason, StudentToRank } from "./types";

export function rankStudents<Student extends StudentToRank>(
  students: Student[],
  today: Date,
): RankedStudent<Student>[] {
  return students
    .map((student) => ({
      student,
      reasons: findReasons(student, today),
      daysQuiet: daysSinceContact(student, today),
    }))
    .sort(
      (a, b) =>
        compareReasons(a.reasons[0], b.reasons[0]) ||
        b.daysQuiet - a.daysQuiet ||
        a.student.name.localeCompare(b.student.name),
    )
    .map(({ student, reasons: [mainReason, ...otherReasons] }, index) => ({
      position: index + 1,
      student,
      mainReason,
      otherReasons,
      nextAction: mainReason.nextAction,
    }));
}

// Every reason that applies, most important first. Never empty: with nothing to flag, it says "On track".
function findReasons(student: StudentToRank, today: Date): Reason[] {
  const reasons = [
    ...deadlineReasons(student, today),
    ...urgentPrepReasons(student, today),
    ...lateTaskReasons(student, today),
    ...prepReasons(student, today),
    ...noContactReasons(student, today),
    ...missingInfoReasons(student, today),
    ...conflictingInfoReasons(student, today),
  ];
  return reasons.length > 0 ? reasons.sort(compareReasons) : [onTrackReason(student, today)];
}

// Lower rule first. For the same rule, the earliest date first, which puts the latest work on top.
function compareReasons(a: Reason, b: Reason) {
  if (a.rule !== b.rule) return a.rule - b.rule;
  if (a.daysLeft === b.daysLeft) return 0;
  if (a.daysLeft === null) return 1;
  if (b.daysLeft === null) return -1;
  return a.daysLeft - b.daysLeft;
}

function onTrackReason(student: StudentToRank, today: Date): Reason {
  const next = nextUp(student, today);
  return {
    rule: 6,
    text: "On track",
    timeWords: null,
    nextAction: next ? `Nothing needed now. Next up: ${next.title} ${whenIs(next.daysLeft)}` : "Nothing needed now",
    button: null,
    daysLeft: next ? next.daysLeft : null,
  };
}

// The closest open task, date or session.
export function nextUp(student: StudentToRank, today: Date) {
  const openWork = [
    ...student.tasks.map((task) => ({ title: task.title, day: task.dueDate, completedAt: task.completedAt })),
    ...student.keyDates.map((keyDate) => ({ title: keyDate.title, day: keyDate.date, completedAt: keyDate.completedAt })),
  ]
    .filter((item) => !item.completedAt)
    .map((item) => ({ title: item.title, daysLeft: daysUntil(item.day, today) }));
  const sessions = bookedSessionDays(student, today).map((daysLeft) => ({ title: "session", daysLeft }));

  return [...openWork, ...sessions]
    .filter((item) => item.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)[0];
}
