"use client";
// One note, exactly as written, with a button that suggests tasks from it. The AI only reads it when asked.
// While it reads, soft lines hold the place. A saved answer comes quickly, so it needs none.
import { useRef, useState, type ReactNode } from "react";
import { changeSmoothly } from "@/lib/changeSmoothly";
import { focusFirst } from "@/lib/focus";
import type { Suggestion } from "@/lib/suggestions/checkAnswer";
import { markWords } from "@/lib/suggestions/markWords";
import type { SuggestResult } from "@/lib/suggestions/suggestTasks";
import type { Line } from "@/lib/student/types";
import { PlaceholderLines } from "./PlaceholderLines";
import { ReadingText } from "./ReadingText";
import { smallButton } from "./smallButton";
import { SuggestedTask } from "./SuggestedTask";

type Props = {
  studentId: number;
  studentName: string;
  line: string; // Which note, like "session-12".
  note: string;
  about: string; // The same in words, for screen readers.
  answer: Line["answer"];
  children?: ReactNode; // Other buttons for this line, in front of Suggest tasks.
};

const longestWait = 30_000;

export function Note({ studentId, studentName, line, note, about, answer, children }: Props) {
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
      <NoteText note={note} quotes={tasks.map((task) => task.quote)} />
      <div ref={box} className="-mb-3">
        <div className="-ml-3 flex flex-wrap items-center">
          {children}
          <button
            type="button"
            aria-label={`${isOpen ? "Hide suggestions" : "Suggest tasks"}: ${about}`}
            aria-disabled={isLooking}
            onClick={() => (isOpen ? setTasks([]) : look())}
            className={`text-[15px] font-medium text-quiet aria-disabled:cursor-default ${smallButton}`}
          >
            {isOpen ? "Hide suggestions" : isLooking && placeholders === "none" ? "Looking…" : "Suggest tasks"}
          </button>
          <p role="status" className="px-3 text-[15px] text-quiet">
            {isOpen ? "Suggested by AI" : placeholders === "waiting" ? <ReadingText /> : message}
          </p>
        </div>
        {placeholders !== "none" && (
          <PlaceholderLines
            isLeaving={placeholders === "leaving"}
            onGone={() => changeSmoothly(box.current, () => setPlaceholders("none"))}
          />
        )}
        <ul>
          {tasks.map((task) => (
            <SuggestedTask
              key={task.id}
              task={task}
              studentId={studentId}
              studentName={studentName}
              onAdded={() => remove(task.id)}
              onIgnore={() => ignore(task.id)}
            />
          ))}
        </ul>
      </div>
    </>
  );
}

// The words a suggestion came from are highlighted.
function NoteText({ note, quotes }: { note: string; quotes: string[] }) {
  return (
    <p className="break-words whitespace-pre-wrap">
      {markWords(note, quotes).map(({ text, isMarked }, index) =>
        isMarked ? (
          <mark key={index} className="rounded-sm bg-highlight box-decoration-clone text-ink">
            {text}
          </mark>
        ) : (
          text
        ),
      )}
    </p>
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
