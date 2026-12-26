// One function per rule. Each takes a student and today's date, and returns
// the reasons it found, or an empty list. No rule reads the clock or the database.
import { daysUntil, easternDay, interviewingYear, shortDate } from "../dates";
import * as limits from "./limits";
import type { KeyDate, Reason, StudentToRank } from "./types";

// Rule 1: a school deadline was missed or is close, and nothing was submitted.
export function deadlineReasons(student: StudentToRank, today: Date): Reason[] {
  return student.keyDates
    .filter((keyDate) => keyDate.type === "deadline" && !keyDate.completedAt)
    .map(({ id, title, date }) => ({ id, title, daysLeft: daysUntil(date, today) }))
    .filter(({ daysLeft }) => daysLeft <= limits.deadlineSoonDays)
    .map(({ id, title, daysLeft }) => {
      const isMissed = daysLeft < 0;
      const timeWords = isMissed ? `missed by ${countDays(-daysLeft)}` : whenIs(daysLeft);
      return {
        rule: 1,
        text: isMissed ? `${title} ${timeWords}` : `${title} due ${timeWords}`,
        fixedWhen: isMissed ? `${title} is fixed` : `${title} is submitted`,
        timeWords,
        nextAction: isMissed
          ? "Check if it was sent, then mark it submitted"
          : "Check it's ready, then mark it submitted",
        button: "Update deadline",
        daysLeft,
        keyDateId: id,
      };
    });
}

// Rule 1: an MCAT or interview is only days away and no prep session is booked.
export function urgentPrepReasons(student: StudentToRank, today: Date): Reason[] {
  return eventsWithoutPrep(student, today)
    .filter(({ daysLeft }) => daysLeft <= limits.urgentPrepDays)
    .map(({ title, daysLeft }) => ({
      ...prepReason(1, title, daysLeft),
      fixedWhen: `${title} has a prep session`,
    }));
}

// Rule 2: the student owes the counselor something and it's late.
export function lateTaskReasons(student: StudentToRank, today: Date): Reason[] {
  return student.tasks
    .filter((task) => !task.completedAt)
    .map((task) => ({ title: task.title, daysLeft: daysUntil(task.dueDate, today) }))
    .filter(({ daysLeft }) => daysLeft < 0)
    .map(({ title, daysLeft }) => ({
      rule: 2,
      text: `${title} ${countDays(-daysLeft)} late`,
      timeWords: `${countDays(-daysLeft)} late`,
      nextAction: "Ask for it, or agree on a new date",
      button: "Log contact",
      daysLeft,
    }));
}

// Rule 3: an MCAT or interview is coming up and no prep session is booked.
export function prepReasons(student: StudentToRank, today: Date): Reason[] {
  return eventsWithoutPrep(student, today)
    .filter(({ daysLeft }) => daysLeft > limits.urgentPrepDays && daysLeft <= limits.prepNeededDays)
    .map(({ title, daysLeft }) => prepReason(3, title, daysLeft));
}

// Rule 4: nobody has talked to the student for a while, and no session is coming up soon.
export function noContactReasons(student: StudentToRank, today: Date): Reason[] {
  const daysQuiet = daysSinceContact(student, today);
  const hasSessionSoon = bookedSessionDays(student, today).some((daysLeft) => daysLeft <= limits.sessionSoonDays);
  if (daysQuiet < limits.noContactDays || hasSessionSoon) return [];

  return [
    {
      rule: 4,
      text: `No contact for ${countDays(daysQuiet)}`,
      timeWords: `for ${countDays(daysQuiet)}`,
      nextAction: "Call, email or text them",
      button: "Log contact",
      daysLeft: null,
    },
  ];
}

// Rule 5: something the ranking depends on is missing.
export function missingInfoReasons(student: StudentToRank, today: Date): Reason[] {
  const reasons: Reason[] = [];
  if (!student.entryYear)
    reasons.push(infoReason("Application cycle missing", "Ask when they plan to apply", "Add cycle"));
  if (!student.targetDegree) {
    reasons.push(infoReason("Target degree missing", "Ask if they want MD, DO or MD/PhD", "Add degree"));
  }

  const appliesByNextCycle = student.entryYear !== null && student.entryYear <= interviewingYear(today) + 1;
  if (!appliesByNextCycle || student.mcatScore !== null) return reasons;

  const mcatDays = student.keyDates
    .filter((keyDate) => keyDate.type === "mcat")
    .map((mcat) => daysUntil(mcat.date, today));
  if (mcatDays.length === 0) {
    reasons.push(infoReason("MCAT date missing, can't check prep", "Ask for their MCAT date", "Add MCAT date"));
  } else if (mcatDays.every((daysLeft) => daysLeft <= -limits.mcatScoreExpectedDays)) {
    reasons.push(infoReason("MCAT score not recorded", "Ask for their MCAT score", "Add MCAT score"));
  }
  return reasons;
}

// Rule 5: two pieces of information can't both be true.
export function conflictingInfoReasons(student: StudentToRank, today: Date): Reason[] {
  const reasons: Reason[] = [];

  const mcats = conflictingMcats(student, today);
  if (mcats.length > 0) {
    const dates = mcats.map((mcat) => shortDate(mcat.date)).join(" and ");
    reasons.push({
      ...infoReason(`More than one MCAT date, ${dates}`, "Ask which MCAT date is right", "Fix MCAT date"),
      daysLeft: daysUntil(mcats[0].date, today),
    });
  }

  if (student.graduationDate && isGapYearTooEarly(student, today)) {
    const text = `Marked as gap year, but graduates ${shortDate(student.graduationDate)}`;
    reasons.push(infoReason(text, "Ask if they have graduated yet", "Fix status"));
  }
  return reasons;
}

// Two or more upcoming MCAT dates, when only one can be right. Empty if there is no conflict.
export function conflictingMcats(student: StudentToRank, today: Date) {
  const mcats = upcomingMcats(student, today);
  return mcats.length > 1 ? mcats : [];
}

// Marked as gap year, but they haven't graduated yet.
export function isGapYearTooEarly({ currentStatus, graduationDate }: StudentToRank, today: Date) {
  return currentStatus === "gap_year" && graduationDate !== null && daysUntil(graduationDate, today) > 0;
}

// How long since a held session or a logged call, email or text.
// A student with no contact yet counts from the day they started.
export function daysSinceContact(student: StudentToRank, today: Date) {
  const contactDays = [
    student.startedOn,
    ...student.sessions.filter((session) => session.status === "held").map((session) => easternDay(session.startsAt)),
    ...student.contacts.map((contact) => contact.contactedOn),
  ];
  return Math.min(...contactDays.map((day) => -daysUntil(day, today)));
}

// Days until each booked session, leaving out any in the past.
export function bookedSessionDays(student: StudentToRank, today: Date) {
  return student.sessions
    .filter((session) => session.status === "booked")
    .map((session) => daysUntil(easternDay(session.startsAt), today))
    .filter((daysLeft) => daysLeft >= 0);
}

// Days since each held session.
function heldSessionDays(student: StudentToRank, today: Date) {
  return student.sessions
    .filter((session) => session.status === "held")
    .map((session) => -daysUntil(easternDay(session.startsAt), today));
}

// "today", "tomorrow" or "in 5 days".
export function whenIs(daysLeft: number) {
  if (daysLeft === 0) return "today";
  if (daysLeft === 1) return "tomorrow";
  return `in ${countDays(daysLeft)}`;
}

export function countDays(days: number) {
  return days === 1 ? "1 day" : `${days} days`;
}

// Upcoming interviews, plus the next MCAT, with no prep.
// Prep is a session held in the last few days, or one booked on an earlier day than the event.
// If the event is today, nothing earlier is possible any more, so a session today counts.
export function eventsWithoutPrep(student: StudentToRank, today: Date) {
  const hadPrepRecently = heldSessionDays(student, today).some((daysAgo) => daysAgo <= limits.recentPrepDays);
  if (hadPrepRecently) return [];

  const interviews = student.keyDates.filter((keyDate) => keyDate.type === "interview" && isUpcoming(keyDate, today));
  const nextMcat = upcomingMcats(student, today).slice(0, 1);
  const sessionDays = bookedSessionDays(student, today);

  return [...interviews, ...nextMcat]
    .map(({ type, title, date }) => ({ type, title, date, daysLeft: daysUntil(date, today) }))
    .filter(({ daysLeft }) => !sessionDays.some((sessionDay) => countsAsPrep(sessionDay, daysLeft)));
}

function countsAsPrep(sessionDay: number, daysLeft: number) {
  const areBothToday = sessionDay === 0 && daysLeft === 0;
  return sessionDay < daysLeft || areBothToday;
}

// Earliest first.
function upcomingMcats(student: StudentToRank, today: Date) {
  return student.keyDates
    .filter((keyDate) => keyDate.type === "mcat" && isUpcoming(keyDate, today))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

function isUpcoming(keyDate: KeyDate, today: Date) {
  return !keyDate.completedAt && daysUntil(keyDate.date, today) >= 0;
}

function prepReason(rule: 1 | 3, title: string, daysLeft: number): Reason {
  return {
    rule,
    text: `${title} ${whenIs(daysLeft)}, no prep session booked`,
    timeWords: whenIs(daysLeft),
    nextAction: "Book a prep session before it",
    button: "Book session",
    daysLeft,
  };
}

function infoReason(text: string, nextAction: string, button: string): Reason {
  return { rule: 5, text, timeWords: null, nextAction, button, daysLeft: null };
}
