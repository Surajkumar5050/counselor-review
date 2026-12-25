// The notes behind the lines on the student page, like "session-12" or "contact-3".
import { easternDay } from "../dates";

export type StudentNotes = {
  sessions: { id: number; startsAt: Date; notes: string | null }[];
  contacts: { id: number; contactedOn: Date; note: string | null }[];
  tasks: { title: string; completedAt: Date | null }[];
};

export function findNote(student: Omit<StudentNotes, "tasks">, line: unknown) {
  const found = notesOf(student).find((note) => note.line === line);
  return found ? { note: found.note, noteDay: found.noteDay } : null;
}

// Every session and contact that has a note.
export function notesOf({ sessions, contacts }: Omit<StudentNotes, "tasks">) {
  return [
    ...sessions.map(({ id, startsAt, notes }) => ({
      line: `session-${id}`,
      note: notes,
      noteDay: easternDay(startsAt),
    })),
    ...contacts.map(({ id, contactedOn, note }) => ({ line: `contact-${id}`, note, noteDay: contactedOn })),
  ].flatMap(({ note, ...line }) => (note ? [{ ...line, note }] : []));
}

export function openTaskTitles({ tasks }: Pick<StudentNotes, "tasks">) {
  return tasks.filter((task) => !task.completedAt).map((task) => task.title);
}
