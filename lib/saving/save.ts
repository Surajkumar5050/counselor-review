// Saves what the counselor does. Each change and its history line are saved together, or not at all.
import type { Prisma } from "../../generated/prisma/client";
import { easternDay } from "../dates";
import { db } from "../db";
import { theirRecords } from "../getStudents";
import { reasonsToSave, reviewStudent } from "../review/buildReview";
import type { ContactInput } from "./checkInput";
import { whyNotUndo } from "./undo";

export type SaveResult =
  | { ok: true; message: string; changeId: number | null } // The change to undo, if there is one.
  | { ok: false; message: string };

type Transaction = Prisma.TransactionClient;

const contactNames = { call: "Call", email: "Email", text: "Text" };

export function saveContact({ studentId, type, date, note, formId }: ContactInput) {
  return changeStudent(studentId, async (tx, name) => {
    const message = `${contactNames[type]} logged for ${name}.`;
    const savedBefore = await tx.change.findUnique({ where: { formId, studentId } });
    if (savedBefore) return { ok: true, message, changeId: savedBefore.id };

    const contact = await tx.contact.create({ data: { studentId, type, contactedOn: date, note } });
    const change = await tx.change.create({
      data: { studentId, recordType: "contacts", recordId: contact.id, after: contactFields(contact), formId },
    });
    return { ok: true, message, changeId: change.id };
  });
}

export function saveReview(studentId: number) {
  return changeStudent(studentId, async (tx, name) => {
    const student = await tx.student.findUniqueOrThrow({ where: { id: studentId }, include: theirRecords });
    const today = easternDay(new Date());
    if (reviewStudent(student, today).isReviewed) {
      return { ok: true, message: `${name} was already reviewed.`, changeId: null };
    }

    const reviewed = await tx.student.update({
      where: { id: studentId },
      data: { lastReviewedAt: new Date(), reasonsAtReview: reasonsToSave(student, today) },
    });
    const change = await tx.change.create({
      data: {
        studentId,
        recordType: "students",
        recordId: studentId,
        before: reviewFields(student),
        after: reviewFields(reviewed),
      },
    });
    return { ok: true, message: `${name} is reviewed.`, changeId: change.id };
  });
}

export async function saveUndo(changeId: number): Promise<SaveResult> {
  const found = await db.change.findUnique({ where: { id: changeId } });
  if (!found) return { ok: false, message: "That change isn't there any more. Reload the page." };

  return changeStudent(found.studentId, async (tx) => {
    // Read again now that nobody else can change this student.
    const change = await tx.change.findUniqueOrThrow({ where: { id: changeId }, include: { undoneBy: true } });
    const isContact = change.recordType === "contacts";
    const where = { id: change.recordId };
    const recordNow = isContact ? await tx.contact.findUnique({ where }) : await tx.student.findUnique({ where });

    const problem = whyNotUndo({ ...change, isUndone: change.undoneBy !== null }, recordNow);
    if (problem) return { ok: false, message: problem };

    const after = isContact
      ? contactFields(await tx.contact.update({ where, data: { removedAt: new Date() } }))
      : reviewFields(await tx.student.update({ where, data: change.before as ReviewFields }));
    const undo = {
      studentId: change.studentId,
      recordType: change.recordType,
      recordId: change.recordId,
      before: change.after ?? undefined,
      after,
      undoesId: changeId,
    };
    await tx.change.create({ data: undo });
    return { ok: true, message: "Undone.", changeId: null };
  });
}

// Undoes the latest review, for the Reviewed list.
export async function saveUndoReview(studentId: number): Promise<SaveResult> {
  const latest = await db.change.findFirst({
    where: { studentId, recordType: "students", undoesId: null, undoneBy: null },
    orderBy: { id: "desc" },
  });
  if (!latest) return { ok: false, message: "There is no review to undo." };
  return saveUndo(latest.id);
}

// Runs one change to one student. If anything in it fails, none of it is saved.
function changeStudent(
  studentId: number,
  change: (tx: Transaction, name: string) => Promise<SaveResult>,
): Promise<SaveResult> {
  return db.$transaction(
    async (tx) => {
      // "FOR UPDATE" makes a second save for the same student wait until this one is done, but never more than 5 seconds.
      await tx.$executeRaw`SET LOCAL lock_timeout = '5s'`;
      const [student] = await tx.$queryRaw<{ name: string }[]>`
        SELECT "name" FROM "students" WHERE "id" = ${studentId} FOR UPDATE`;
      if (!student) return { ok: false, message: "That student isn't there any more. Reload the page." };
      return change(tx, student.name);
    },
    { maxWait: 8000, timeout: 10_000 },
  );
}

// The fields kept in the history, and compared before an undo.
function contactFields(contact: { type: string; contactedOn: Date; note: string | null; removedAt: Date | null }) {
  const { type, contactedOn, note, removedAt } = contact;
  return { type, contactedOn, note, removedAt };
}

type ReviewFields = { lastReviewedAt: Date | string | null; reasonsAtReview: string[] };

function reviewFields({ lastReviewedAt, reasonsAtReview }: ReviewFields) {
  return { lastReviewedAt, reasonsAtReview };
}
