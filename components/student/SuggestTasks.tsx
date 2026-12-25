"use client";
// Suggests tasks from one note, only when asked. The counselor adds or ignores each one.
// While the AI reads, soft placeholder cards hold the place. A saved answer comes quickly, so it needs none.
import { useRef, useState } from "react";
import { changeSmoothly } from "@/lib/changeSmoothly";
import { focusFirst } from "@/lib/focus";
import type { Suggestion } from "@/lib/suggestions/checkAnswer";
import type { SuggestResult } from "@/lib/suggestions/suggestTasks";
import type { Line } from "@/lib/student/types";
import { PlaceholderCards } from "./PlaceholderCards";
import { ReadingText } from "./ReadingText";
import { SuggestedTask } from "./SuggestedTask";

type Props = {
  studentId: number;
  line: string; // Which note, like "session-12".
  about: string; // The same in words, for screen readers.
  answer: Line["answer"];
};

const longestWait = 30_000;

export function SuggestTasks({ studentId, line, about, answer }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [isLooking, setIsLooking] = useState(false);
  const [message, setMessage] = useState("");
  const [tasks, setTasks] = useState<(Suggestion & { id: string })[]>([]);
  const [placeholders, setPlaceholders] = useState<"none" | "waiting" | "leaving">("none");
  const [answeredKey, setAnsweredKey] = useState<string>(); // Answered just now. A changed note or task list has a new key.
  const isOpen = tasks.length > 0;
  const isSaved = answer !== undefined && (answer.isSaved || answer.key === answeredKey);

  async function look() {
    if (isLooking) return;
    changeSmoothly(box.current, () => {
      setIsLooking(true);
      setMessage("");
      setPlaceholders(isSaved ? "none" : "waiting");
    });
    const result = await getSuggestions(studentId, line);
    changeSmoothly(box.current, () => show(result));
  }

  function show(result: SuggestResult) {
    setIsLooking(false);
    setAnsweredKey("tasks" in result ? answer?.key : undefined);
    if ("tasks" in result && result.tasks.length > 0) {
      setPlaceholders("none");
      setTasks(result.tasks.map((task, index) => ({ ...task, id: `${line}-suggestion-${index + 1}` })));
      return;
    }
    setPlaceholders((now) => (now === "waiting" ? "leaving" : "none"));
    setMessage("message" in result ? result.message : "No clear tasks in this note.");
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
        {isOpen ? "Hide suggestions" : isLooking && placeholders === "none" ? "Looking…" : "Suggest tasks"}
      </button>
      <div ref={box} className="w-full pl-3">
        <p role="status" className="text-quiet not-empty:pb-2">
          {isOpen ? "Suggested by AI. Check before you add." : placeholders === "waiting" ? <ReadingText /> : message}
        </p>
        <div className="flex flex-col gap-2.5 not-empty:pb-3">
          {placeholders !== "none" && (
            <PlaceholderCards
              isLeaving={placeholders === "leaving"}
              onGone={() => changeSmoothly(box.current, () => setPlaceholders("none"))}
            />
          )}
          {tasks.map((task, index) => (
            <SuggestedTask
              key={task.id}
              task={task}
              studentId={studentId}
              returnTo={[line]}
              fadeDelay={index * 60}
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
