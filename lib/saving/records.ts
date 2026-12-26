// How each kind of record is read, added and changed. Saving and undo both go through here.
import type { Prisma } from "../../generated/prisma/client";
import type { Edit, RecordType } from "./planEdit";

type Transaction = Prisma.TransactionClient;
type Values = Edit["set"];

type RecordKind = {
  fields?: string[]; // What the history keeps. Without it, only the values that changed.
  read: (tx: Transaction, id: number) => Promise<object | null>;
  add?: (tx: Transaction, values: Values) => Promise<{ id: number }>;
  change: (tx: Transaction, id: number, values: Values) => Promise<object | null>;
};

const kinds: Record<RecordType, RecordKind> = {
  contacts: {
    fields: ["type", "contactedOn", "note", "removedAt"],
    read: (tx, id) => tx.contact.findUnique({ where: { id } }),
    add: (tx, values) => tx.contact.create({ data: values as Prisma.ContactUncheckedCreateInput }),
    change: (tx, id, data) => tx.contact.update({ where: { id }, data }),
  },
  key_dates: {
    fields: ["title", "date", "completedAt", "removedAt"],
    read: (tx, id) => tx.keyDate.findUnique({ where: { id } }),
    change: (tx, id, data) => tx.keyDate.update({ where: { id }, data }),
  },
  tasks: {
    fields: ["title", "dueDate", "completedAt", "removedAt"],
    read: (tx, id) => tx.task.findUnique({ where: { id } }),
    add: (tx, values) => tx.task.create({ data: values as Prisma.TaskUncheckedCreateInput }),
    change: (tx, id, data) => tx.task.update({ where: { id }, data }),
  },
  sessions: {
    fields: ["startsAt", "status", "notes", "removedAt"],
    read: (tx, id) => tx.session.findUnique({ where: { id } }),
    add: (tx, values) => tx.session.create({ data: values as Prisma.SessionUncheckedCreateInput }),
    change: (tx, id, data) => tx.session.update({ where: { id }, data }),
  },
  students: {
    read: (tx, id) => tx.student.findUnique({ where: { id } }),
    change: (tx, id, data) => tx.student.update({ where: { id }, data }),
  },
  // All the MCAT dates a student has, as one record. The id is the student's.
  mcat_dates: { read: readMcatDates, change: changeMcatDates },
};

export type SavedEdit = { recordId: number; before: Values | null; after: Values };

// Saves one change and gives back what the history needs. Pass the record as it is now if it was just read.
export async function saveRecord(
  tx: Transaction,
  studentId: number,
  edit: Edit,
  recordNow?: object | null,
): Promise<SavedEdit> {
  const { recordType, recordId, set } = edit;
  const kind = kinds[recordType];
  const fields = kind.fields ?? Object.keys(set);

  if (recordId === null) {
    if (!kind.add) throw new Error(`Can't add to ${recordType}`);
    const added = await kind.add(tx, { ...set, studentId });
    return { recordId: added.id, before: null, after: pick(added, fields) };
  }
  const before = pick(recordNow ?? (await kind.read(tx, recordId)), fields);
  const after = pick(await kind.change(tx, recordId, set), fields);
  return { recordId, before, after };
}

export function readRecord(tx: Transaction, recordType: string, recordId: number) {
  return kinds[recordType as RecordType].read(tx, recordId);
}

function pick(record: object | null, fields: string[]): Values {
  return Object.fromEntries(Object.entries(record ?? {}).filter(([field]) => fields.includes(field)));
}

async function readMcatDates(tx: Transaction, studentId: number) {
  const dates = await tx.keyDate.findMany({
    where: { studentId, type: "mcat", removedAt: null },
    select: { id: true, date: true },
    orderBy: { id: "asc" },
  });
  return { dates };
}

// Shows the dates in the list, hides the rest, and adds the ones without an id.
async function changeMcatDates(tx: Transaction, studentId: number, values: Values) {
  const dates = values.dates as { id?: number; date: Date }[];
  const shown = dates.flatMap(({ id }) => id ?? []);
  const mcats = { studentId, type: "mcat" as const };

  await tx.keyDate.updateMany({ where: { ...mcats, id: { in: shown } }, data: { removedAt: null } });
  await tx.keyDate.updateMany({
    where: { ...mcats, id: { notIn: shown }, removedAt: null },
    data: { removedAt: new Date() },
  });
  await tx.keyDate.createMany({
    data: dates.filter(({ id }) => !id).map(({ date }) => ({ ...mcats, title: "MCAT", date })),
  });
  return readMcatDates(tx, studentId);
}
