// Turns saved changes into history lines a counselor can read.
import { easternDay, easternTime, shortDate } from "../dates";

type Saved = { recordType: string; after: unknown };

export type ChangeToShow = Saved & {
  id: number;
  createdAt: Date;
  undoes: Saved | null; // Set when this change is an undo.
  undoneBy: { id: number } | null;
};

export type ChangeLine = {
  id: number;
  what: string; // "Logged a call from Dec 24"
  when: string; // "Dec 25, 3:40 pm"
  state: "can undo" | "undone" | "is an undo";
};

export function changeLines(changes: ChangeToShow[]): ChangeLine[] {
  return changes.map((change) => ({
    id: change.id,
    what: change.undoes ? `Undid: ${lowerFirst(inWords(change.undoes))}` : inWords(change),
    when: `${shortDate(easternDay(change.createdAt))}, ${easternTime(change.createdAt)}`,
    state: change.undoes ? "is an undo" : change.undoneBy ? "undone" : "can undo",
  }));
}

const contactWords = { call: "a call", email: "an email", text: "a text" };

function inWords({ recordType, after }: Saved) {
  if (recordType !== "contacts") return "Marked reviewed";
  const { type, contactedOn } = after as { type: keyof typeof contactWords; contactedOn: string };
  return `Logged ${contactWords[type]} from ${shortDate(new Date(contactedOn))}`;
}

function lowerFirst(text: string) {
  return text[0].toLowerCase() + text.slice(1);
}
