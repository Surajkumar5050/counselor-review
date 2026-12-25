// Checks the AI's answer before anyone sees it. Only tasks we can find in the note get through.
import { z } from "zod";
import { addYears, isoDay } from "../dates";
import { longestTitle, yearsAhead } from "../saving/formRules";

const mostTasks = 3;

export type Suggestion = { title: string; quote: string; dueDate: string | null }; // The date is like "2027-01-05".

const taskShape = z.object({
  title: z.string(),
  quote: z.string(),
  dueDate: z.string().nullable(),
  dateWords: z.string().nullable(), // The words in the note that give the date.
});

export const answerShape = z.object({ tasks: z.array(taskShape) });

type Asked = { note: string; openTasks: string[]; today: Date };

// Null when the answer is broken. An empty list means there is nothing to do.
export function checkAnswer(answer: string, { note, openTasks, today }: Asked): Suggestion[] | null {
  const tasks = readTasks(answer);
  if (!tasks) return null;

  const alreadyThere = new Set(openTasks.map(plainWords));
  const good: Suggestion[] = [];
  for (const task of tasks) {
    const title = task.title.trim();
    const quote = task.quote.trim();
    if (!title || title.length > longestTitle) continue;
    if (!isInNote(quote, note) || alreadyThere.has(plainWords(title))) continue;

    alreadyThere.add(plainWords(title));
    const hasDate = canBeDueDate(task.dueDate, today) && isInNote(task.dateWords ?? "", note);
    good.push({ title, quote, dueDate: hasDate ? task.dueDate : null });
  }
  return good.slice(0, mostTasks);
}

// Tasks with the wrong shape are left out one by one, so they don't take the good ones with them.
export function readTasks(answer: string) {
  try {
    const { tasks } = z.object({ tasks: z.array(z.unknown()) }).parse(JSON.parse(answer));
    return tasks.flatMap((task) => taskShape.safeParse(task).data ?? []);
  } catch {
    return null;
  }
}

// The exact words, at least two of them. Only spaces and line breaks may differ.
function isInNote(words: string, note: string) {
  const wanted = oneSpace(words);
  return wanted.includes(" ") && oneSpace(note).includes(wanted);
}

function oneSpace(text: string) {
  return text.trim().replace(/\s+/g, " ");
}

// The same days the Add task form allows.
function canBeDueDate(date: string | null, today: Date) {
  if (!z.iso.date().safeParse(date).success) return false;
  return date! >= isoDay(today) && date! <= isoDay(addYears(today, yearsAhead));
}

// "Send a why-us draft." and "send a why us draft" are the same task.
function plainWords(title: string) {
  return oneSpace(title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " "));
}
