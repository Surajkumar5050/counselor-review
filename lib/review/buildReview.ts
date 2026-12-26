// Turns students into what the weekly review page shows. The order comes from the ranking.
import { dayName, daysUntil, easternDay, longDate, mondayOf } from "../dates";
import { nextUp, rankStudents } from "../ranking/rankStudents";
import { whenIs } from "../ranking/rules";
import type { RankedStudent, Reason, StudentToRank } from "../ranking/types";
import { formForReason, type FormToOpen } from "../saving/forms";
import { nextSevenDays } from "./nextSevenDays";
import { stageOf } from "./stage";

export type StudentToReview = StudentToRank & {
  id: number;
  lastReviewedAt: Date | null;
  reasonsAtReview: string[];
};

export type ReviewRow = {
  id: number;
  name: string;
  stage: string;
  rule: Reason["rule"]; // Decides the section.
  reason: Reason; // The one shown in bold.
  form: FormToOpen | null; // What the main button opens.
  also: string[];
  newSince: string | null; // "Monday" if something new came up after Monday's review.
  seenBefore: string[]; // Only filled when newSince is.
  isReviewed: boolean;
  contactedToday: boolean; // By a call, email or text. Gone tomorrow.
  next: string | null; // What's coming up, like "session tomorrow".
};

export function buildReview(students: StudentToReview[], today: Date) {
  const rows = rankStudents(students, today).map((ranked) => toRow(ranked, today));
  const waiting = rows.filter((row) => !row.isReviewed);
  const reviewed = rows.filter((row) => row.isReviewed);

  // A review doesn't solve an urgent problem, so those students stay in Urgent, after the ones not reviewed yet.
  const urgent = [...waiting, ...reviewed].filter((row) => row.rule === 1);
  const thisWeek = waiting.filter((row) => row.rule >= 2 && row.rule <= 4);
  const checkInfo = waiting.filter((row) => row.rule === 5);

  return {
    weekOf: longDate(mondayOf(today)),
    total: rows.length,
    needYou: urgent.length + thisWeek.length + checkInfo.length,
    reviewedCount: reviewed.length,
    days: nextSevenDays(students, today),
    toFind: rows.map(({ id, name, reason }) => ({ id, name, reason: reason.text })), // Everyone, for the find box.
    urgent,
    thisWeek,
    checkInfo,
    onTrack: waiting.filter((row) => row.rule === 6),
    reviewed: reviewed.filter((row) => row.rule !== 1),
  };
}

// The same reasons for one student, for their own page.
export function reviewStudent(student: StudentToReview, today: Date): ReviewRow {
  const [ranked] = rankStudents([student], today);
  return toRow(ranked, today);
}

// What to save when a student is marked reviewed. A reason that isn't in this list later is new.
export function reasonsToSave(student: StudentToReview, today: Date) {
  const [{ mainReason, otherReasons }] = rankStudents([student], today);
  return [mainReason, ...otherReasons].filter((reason) => !isOnTrack(reason)).map(reasonName);
}

// The line at the bottom of the page. It counts everyone, so it always agrees with the top.
export function reviewedInWords(count: number, inUrgent: number) {
  if (inUrgent === 0) return `${count} reviewed`;
  return `${count} reviewed, ${inUrgent === count ? "" : `${inUrgent} `}still in Urgent`;
}

// What has to happen before this student leaves Urgent, like "Burrell secondary is fixed". Null when nothing is urgent.
export function urgentUntil(student: StudentToReview, today: Date) {
  const [{ mainReason }] = rankStudents([student], today);
  return mainReason.fixedWhen ?? null;
}

function toRow({ student, mainReason, otherReasons }: RankedStudent<StudentToReview>, today: Date): ReviewRow {
  const reasons = [mainReason, ...otherReasons];
  const reviewedOn = reviewDayThisWeek(student, today);
  const newReasons = reviewedOn ? reasons.filter((reason) => isNew(reason, student)) : [];
  const cameBack = newReasons.length > 0;

  const [reason, ...also] = cameBack ? newReasons : reasons;
  const seenBefore = cameBack ? reasons.filter((other) => !newReasons.includes(other)) : [];
  const next = nextUp(student, today);

  return {
    id: student.id,
    name: student.name,
    stage: stageOf(student, today),
    rule: mainReason.rule,
    reason,
    form: formForReason(reason, student, today),
    also: also.map((other) => other.text),
    newSince: reviewedOn && cameBack ? dayName(reviewedOn, "long") : null,
    seenBefore: seenBefore.map((other) => other.text),
    isReviewed: reviewedOn !== null && !cameBack,
    contactedToday: student.contacts.some((contact) => daysUntil(contact.contactedOn, today) === 0),
    next: next ? `${next.title} ${whenIs(next.daysLeft)}` : null,
  };
}

// A review only counts until the next Monday.
function reviewDayThisWeek(student: StudentToReview, today: Date) {
  if (!student.lastReviewedAt) return null;
  const day = easternDay(student.lastReviewedAt);
  return day >= mondayOf(today) ? day : null;
}

function isNew(reason: Reason, student: StudentToReview) {
  return !isOnTrack(reason) && !student.reasonsAtReview.includes(reasonName(reason));
}

function isOnTrack(reason: Reason) {
  return reason.rule === 6;
}

// The reason without its time words, so "Essay 5 days late" and "Essay 6 days late" are the same reason.
// This is what gets saved in reasonsAtReview.
function reasonName(reason: Reason) {
  return reason.text.replace(reason.timeWords ?? "", "").trim();
}
