"use client";
// Suggests tasks from one note, only when asked. The counselor adds or ignores each one.
import { useState } from "react";
import { focusFirst } from "@/lib/focus";
import type { Suggestion } from "@/lib/suggestions/checkAnswer";
import type { SuggestResult } from "@/lib/suggestions/suggestTasks";
import { SuggestedTask } from "./SuggestedTask";

type Props = {
  studentId: number;
  line: string; // Which note, like "session-12".
  about: string; // The same in words, for screen readers.
};

const longestWait = 30_000;

export function SuggestTasks({ studentId, line, about }: Props) {
  const [isLooking, setIsLooking] = useState(false);
  const [message, setMessage] = useState("");
  const [tasks, setTasks] = useState<(Suggestion & { id: string })[]>([]);
  const isOpen = tasks.length > 0;

  async function look() {
    if (isLooking) return;
    setIsLooking(true);
    setMessage("");
    const result = await getSuggestions(studentId, line);
    setIsLooking(false);
    if ("message" in result) return setMessage(result.message);
    if (result.tasks.length === 0) return setMessage("No clear tasks in this note.");
    setTasks(result.tasks.map((task, index) => ({ ...task, id: `${line}-suggestion-${index + 1}` })));
  }

  function remove(id: string) {
    setTasks((now) => now.filter((task) => task.id !== id));
  }

  // The keyboard goes to the next suggestion, or back to this note.
  function ignore(id: string) {
    const next = tasks[tasks.findIndex((task) => task.id === id) + 1];
    focusFirst([next?.id ?? "", line]);
    remove(id);
  }

  return (
    <>
      <button
        type="button"
        aria-label={`${isOpen ? "Hide suggestions" : "Suggest tasks"}: ${about}`}
        aria-disabled={isLooking}
        onClick={() => (isOpen ? setTasks([]) : look())}
        className="h-11 shrink-0 cursor-pointer rounded-full px-3 font-medium text-quiet hover:bg-soft aria-disabled:cursor-default"
      >
        {isLooking ? "Looking…" : isOpen ? "Hide suggestions" : "Suggest tasks"}
      </button>
      <div className="w-full pl-3">
        <p role="status" className="text-quiet not-empty:pb-2">
          {isOpen ? "Suggested by AI. Check before you add." : message}
        </p>
        <div className="flex flex-col gap-2.5 not-empty:pb-3">
          {tasks.map((task) => (
            <SuggestedTask
              key={task.id}
              task={task}
              studentId={studentId}
              returnTo={[line]}
              onAdded={() => remove(task.id)}
              onIgnore={() => ignore(task.id)}
            />
          ))}
        </div>
      </div>
    </>
  );
}

async function getSuggestions(studentId: number, line: string): Promise<SuggestResult> {
  try {
    const answer = await fetch("/api/suggest-tasks", {
      method: "POST",
      body: JSON.stringify({ studentId, line }),
      signal: AbortSignal.timeout(longestWait),
    });
    if (!answer.ok) throw new Error();
    return await answer.json();
  } catch {
    return { message: "We couldn't get suggestions. Check your connection, then try again." };
  }
}
