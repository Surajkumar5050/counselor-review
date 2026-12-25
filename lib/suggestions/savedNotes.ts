// The key each note's answer is saved under, and if it's there already. Saved ones show at once, with no placeholders.
import { notesOf, openTaskTitles, type StudentNotes } from "./findNote";
import { answerKey } from "./suggestTasks";

type FindSavedKeys = (keys: string[]) => Promise<string[]>; // From the database. The tests use a fake one.

export async function savedNotes(student: StudentNotes, findSavedKeys: FindSavedKeys) {
  const openTasks = openTaskTitles(student);
  const notes = notesOf(student).map((found) => ({ line: found.line, key: answerKey({ ...found, openTasks }) }));
  const saved = await findSavedKeys(notes.map(({ key }) => key));
  return notes.map((note) => ({ ...note, isSaved: saved.includes(note.key) }));
}
