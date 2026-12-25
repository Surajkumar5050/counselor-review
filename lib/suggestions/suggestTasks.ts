// From one note to a few suggested tasks. Nothing is added here. The counselor does that with the normal form.
import { createHash } from "node:crypto";
import { isoDay } from "../dates";
import { KnownProblem, logProblem, withErrorId } from "../logProblem";
import { longestNote } from "../saving/formRules";
import { checkAnswer, readTasks, type Suggestion } from "./checkAnswer";
import { instructions, type Question } from "./prompt";

export type SuggestResult = { tasks: Suggestion[] } | { message: string };
export type AiAnswer = { text: string } | { problem: string }; // The problem goes in the log, so no note text in it.

// The parts that need the database or the AI. The tests use fake ones.
export type Steps = {
  findAnswer: (key: string) => Promise<string | null>;
  keepAnswer: (key: string, answer: string) => Promise<void>;
  takeTurn: () => Promise<boolean>; // False when today's limit is reached.
  askAi: ((question: Question) => Promise<AiAnswer>) | null; // Null when there is no key.
};

export async function suggestTasks(question: Question, steps: Steps): Promise<SuggestResult> {
  if (question.note.length > longestNote) return { message: "This note is too long for suggestions." };

  const key = answerKey(question);
  const kept = await steps.findAnswer(key);
  const keptTasks = kept && checkAnswer(kept, question);
  if (keptTasks) return { tasks: keptTasks };

  if (!steps.askAi) return { message: "Suggestions aren't turned on yet." };
  if (!(await steps.takeTurn())) {
    return { message: "That's all the suggestions for today. You can still add tasks yourself." };
  }

  const answer = await steps.askAi(question);
  if ("problem" in answer) return failed(new KnownProblem(answer.problem));
  const tasks = checkAnswer(answer.text, question);
  if (!tasks) return failed(new KnownProblem("the answer was broken"));

  // If it found tasks but none passed the check, the next try may quote the note better.
  const allWereDropped = tasks.length === 0 && readTasks(answer.text)?.length !== 0;
  if (!allWereDropped) await steps.keepAnswer(key, answer.text);
  return { tasks };
}

export function failed(error: unknown): SuggestResult {
  const id = logProblem("suggest tasks", error);
  return { message: withErrorId("We couldn't get suggestions. Try again, or add the task yourself.", id) };
}

// The same for the same note, date and open tasks. Today isn't part of it, because old dates are removed later anyway.
export function answerKey({ note, noteDay, openTasks }: Omit<Question, "today">) {
  const parts = [instructions, note, isoDay(noteDay), [...openTasks].sort()];
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}
