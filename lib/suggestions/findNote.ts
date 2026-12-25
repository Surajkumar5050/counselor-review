// Finds the note behind a line on the student page, like "session-12" or "contact-3".
import { easternDay } from "../dates";

type StudentNotes = {
  sessions: { id: number; startsAt: Date; notes: string | null }[];
  contacts: { id: number; contactedOn: Date; note: string | null }[];
};

export function findNote({ sessions, contacts }: StudentNotes, line: unknown) {
  const lines = [
    ...sessions.map(({ id, startsAt, notes }) => ({
      key: `session-${id}`,
      note: notes,
      noteDay: easternDay(startsAt),
    })),
    ...contacts.map(({ id, contactedOn, note }) => ({ key: `contact-${id}`, note, noteDay: contactedOn })),
  ];
  const found = lines.find(({ key }) => key === line);
  return found?.note ? { note: found.note, noteDay: found.noteDay } : null;
}
