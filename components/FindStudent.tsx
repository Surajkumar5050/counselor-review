"use client";
// The "Find a student" box. Type part of a name, then click a match, or use the arrows and Enter.
import Link from "next/link";
import { useId, useState, type KeyboardEvent } from "react";
import { findStudents, type StudentToFind } from "@/lib/review/findStudents";

const nobody = "No student with that name";

export function FindStudent({ students }: { students: StudentToFind[] }) {
  const [typed, setTyped] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState(0); // The match that Enter opens.
  const listId = useId();
  const matches = findStudents(students, typed);
  const isShowing = isOpen && typed.trim() !== "";

  function search(text: string) {
    setTyped(text);
    setIsOpen(true);
    setCurrent(0);
  }

  function move(step: number) {
    setIsOpen(true);
    if (!isShowing || matches.length === 0) return;
    const next = (current + step + matches.length) % matches.length;
    setCurrent(next);
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") setIsOpen(false);
    if (event.key === "Enter") document.getElementById(`${listId}-${current}`)?.click();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); // Or the cursor jumps inside the box.
      move(event.key === "ArrowDown" ? 1 : -1);
    }
  }

  return (
    <div className="w-[170px] shrink-0 lg:relative lg:w-[230px]">
      <input
        type="text"
        role="combobox"
        aria-label="Find a student"
        aria-autocomplete="list"
        aria-expanded={isShowing && matches.length > 0}
        aria-controls={listId}
        aria-activedescendant={isShowing && matches.length > 0 ? `${listId}-${current}` : undefined}
        placeholder="Find a student"
        autoComplete="off"
        value={typed}
        onChange={(event) => search(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        className="h-11 w-full rounded-full border-[1.5px] border-outline bg-white px-4 text-base placeholder:text-quiet focus-visible:outline-offset-0 lg:h-10"
      />
      <p role="status" className="sr-only">
        {isShowing &&
          (matches.length === 0 ? nobody : `${matches.length} ${matches.length === 1 ? "student" : "students"} found`)}
      </p>
      {isShowing && (
        <div
          onMouseDown={(event) => event.preventDefault()} // Keeps the keyboard in the box, so a click isn't lost.
          className="absolute inset-x-0 top-full z-10 mt-1.5 max-h-[290px] overflow-y-auto overscroll-contain rounded-2xl border border-outline bg-white p-1.5 shadow-lg lg:left-auto lg:w-[360px]"
        >
          {matches.length === 0 && (
            <p aria-hidden="true" className="px-3 py-2.5 text-quiet">
              {nobody}
            </p>
          )}
          <div id={listId} role="listbox" aria-label="Students">
            {matches.map(({ id, name, reason }, index) => (
              <Link
                key={id}
                id={`${listId}-${index}`}
                href={`/students/${id}`}
                prefetch={false} // Typing must not load every match.
                role="option"
                aria-selected={index === current}
                tabIndex={-1}
                onMouseMove={() => setCurrent(index)}
                onClick={() => setTyped("")} // Next keeps this page, so the box is empty when they come back.
                className="block rounded-xl px-3 py-2 aria-selected:bg-highlight"
              >
                <span className="block font-semibold">{name}</span>
                <span className="block text-[15px] text-quiet">{reason}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
