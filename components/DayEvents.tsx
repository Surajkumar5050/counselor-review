"use client";
// What's on one day in the 7 day strip. A busy day opens and closes with a button like "+2 more".
import { useState, type MouseEvent } from "react";
import { splitBusyDay, type StripDay } from "@/lib/review/nextSevenDays";
import { JumpLink } from "./JumpLink";

export function DayEvents({ day }: { day: StripDay }) {
  const [isOpen, setIsOpen] = useState(false);
  const { first, rest } = splitBusyDay(day.events);

  function toggle({ currentTarget: button }: MouseEvent<HTMLButtonElement>) {
    setIsOpen(!isOpen);
    // The button moves when the day changes size. Bring it back into view, except after a tap that opens the day:
    // the new names are already where the finger is.
    if (isOpen || button.matches(":focus-visible")) {
      requestAnimationFrame(() => button.scrollIntoView({ block: "nearest", inline: "nearest" }));
    }
  }

  return (
    <div className="flex gap-2 lg:block lg:min-w-0 lg:grow lg:basis-[130px]">
      <ul className="flex gap-2 lg:block lg:space-y-1">
        {(isOpen ? day.events : first).map((event) => (
          <li key={`${event.studentId} ${event.what}`}>
            <JumpLink studentId={event.studentId} name={event.name} what={event.what} />
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`Show ${isOpen ? "less" : `${rest.length} more`} ${day.inWords}`}
          onClick={toggle}
          className="min-h-12 cursor-pointer rounded-md px-3 text-[15px] font-semibold whitespace-nowrap text-accent underline underline-offset-3 lg:mt-0.5 lg:min-h-6 lg:px-0.5"
        >
          {isOpen ? "Show less" : `+${rest.length} more`}
        </button>
      )}
    </div>
  );
}
