// Saves what the counselor does. Each change and its history line are saved together, or not at all.
import type { Change, Prisma } from "../../generated/prisma/client";
import { easternDay } from "../dates";
import { db } from "../db";
import { theirRecords } from "../getStudents";
import { reasonsToSave, reviewStudent, urgentUntil } from "../review/buildReview";
import { changeInWords, lowerFirst } from "./changeInWords";
import type { FormInput } from "./checkForm";
import { planEdit, type Edit, type RecordType, type StudentRecords } from "./planEdit";
import { readRecord, saveRecord } from "./records";
import { whyNotUndo } from "./undo";

export type SaveResult =
  | { ok: true; message: string; changeId: number | null } // The change to undo, if there is one.
  | { ok: false; message: string };

type Transaction = Prisma.TransactionClient;

// The one list each form looks at, in planEdit.ts. The others stay in the database, which makes saving quicker.
const listFor: Record<FormInput["action"], keyof typeof theirRecords | null> = {
  "log contact": "contacts",
  "submit deadline": "keyDates",
  "move deadline": "keyDates",
  "add task": "tasks",
  "finish task": "tasks",
  "move task": "tasks",
  "book session": "sessions",
  "move session": "sessions",
  "cancel session": "sessions",
  "mark held": "sessions",
  "mark missed": "sessions",
  "fix MCAT date": "keyDates",
  "add MCAT date": "keyDates",
  "add MCAT score": null,
  "fix status": null,
};

// Every form is saved here. What it changes is decided in planEdit.ts.
export function saveForm(input: FormInput) {
  const { studentId, formId, action } = input;
  return changeStudent(studentId, async (tx, name) => {
    const savedBefore = await tx.change.findUnique({ where: { formId, studentId } });
    if (savedBefore) return saved(name, savedBefore);

    const edit = planEdit(input, await getRecordsFor(tx, input), new Date());
    if (typeof edit === "string") return { ok: false, message: edit };
    return saved(name, await saveWithHistory(tx, { studentId, action, formId }, edit));
  });
}

export function saveReview(studentId: number) {
  return changeStudent(studentId, async (tx, name) => {
    const student = await tx.student.findUniqueOrThrow({ where: { id: studentId }, include: theirRecords });
    const today = easternDay(new Date());
    if (reviewStudent(student, today).isReviewed) {
      return { ok: true, message: `${name} was already reviewed.`, changeId: null };
    }

    const set = { lastReviewedAt: new Date(), reasonsAtReview: reasonsToSave(student, today) };
    const edit: Edit = { recordType: "students", recordId: studentId, set };
    const change = await saveWithHistory(tx, { studentId, action: "mark reviewed" }, edit, student);
    const until = urgentUntil(student, today);
    const message = `${name} marked reviewed.${until ? ` Stays in Urgent until ${until}.` : ""}`;
    return { ok: true, message, changeId: change.id };
  });
}

export async function saveUndo(changeId: number): Promise<SaveResult> {
  const found = await db.change.findUnique({ where: { id: changeId } });
  if (!found) return { ok: false, message: "That change isn't there any more. Reload the page." };

  return changeStudent(found.studentId, async (tx) => {
    // Read again now that nobody else can change this student.
    const change = await tx.change.findUniqueOrThrow({ where: { id: changeId }, include: { undoneBy: true } });
    const { studentId, action, recordId } = change;
    const recordType = change.recordType as RecordType;

    const recordNow = await readRecord(tx, recordType, recordId);
    const problem = whyNotUndo({ ...change, isUndone: change.undoneBy !== null }, recordNow);
    if (problem) return { ok: false, message: problem };

    // Something that was added has nothing before it, so it is hidden instead.
    const set = (change.before as Edit["set"] | null) ?? { removedAt: new Date() };
    await saveWithHistory(tx, { studentId, action, undoesId: changeId }, { recordType, recordId, set }, recordNow);
    return { ok: true, message: "Undone.", changeId: null };
  });
}

// Undoes the latest review, for the Reviewed list.
export async function saveUndoReview(studentId: number): Promise<SaveResult> {
  const latest = await db.change.findFirst({
    where: { studentId, action: "mark reviewed", undoesId: null, undoneBy: null },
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

async function getRecordsFor(tx: Transaction, { studentId, action }: FormInput): Promise<StudentRecords> {
  const list = listFor[action];
  const student = await tx.student.findUniqueOrThrow({
    where: { id: studentId },
    include: list && { [list]: theirRecords[list] },
  });
  return { keyDates: [], tasks: [], sessions: [], contacts: [], ...student };
}

type ChangeInfo = { studentId: number; action: string; formId?: string; undoesId?: number };

async function saveWithHistory(tx: Transaction, info: ChangeInfo, edit: Edit, recordNow?: object | null) {
  const { recordId, before, after } = await saveRecord(tx, info.studentId, edit, recordNow);
  return tx.change.create({
    data: {
      ...info,
      recordType: edit.recordType,
      recordId,
      before: (before as Prisma.InputJsonObject | null) ?? undefined,
      after: after as Prisma.InputJsonObject,
    },
  });
}

function saved(name: string, change: Change): SaveResult {
  return { ok: true, message: `${name}: ${lowerFirst(changeInWords(change))}`, changeId: change.id };
}
