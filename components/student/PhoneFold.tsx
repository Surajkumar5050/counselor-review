"use client";
// A white box that is closed at first on a phone, and always open on a wide screen.
import { useId, useState, type ReactNode } from "react";
import { Arrow } from "../Arrow";

export function PhoneFold({ title, children }: { title: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();

  return (
    <section aria-label={title} className="rounded-[18px] bg-white lg:px-[26px] lg:pt-4 lg:pb-5">
      <h2 className="font-heading text-[19px] font-bold tracking-tight lg:mb-1 lg:text-xl">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen(!isOpen)}
          className="group flex min-h-[54px] w-full cursor-pointer items-center gap-3 rounded-[18px] px-4 hover:bg-highlight aria-expanded:rounded-b-none focus-visible:-outline-offset-3 lg:hidden"
        >
          <Arrow />
          {title}
        </button>
        <span className="flex min-h-8 items-center max-lg:hidden">{title}</span>
      </h2>
      <div id={contentId} className={`px-4 pb-3.5 lg:p-0 ${isOpen ? "" : "max-lg:hidden"}`}>
        {children}
      </div>
    </section>
  );
}
