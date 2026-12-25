// The next 7 days. Days with nothing on them stay narrow. On a phone it scrolls sideways.
import type { StripDay } from "@/lib/review/nextSevenDays";
import { JumpLink } from "./JumpLink";

export function WeekStrip({ days }: { days: StripDay[] }) {
  return (
    <section aria-label="Next 7 days" className="overflow-hidden rounded-[18px] bg-white">
      <ol className="flex overflow-x-auto max-md:[scrollbar-width:none]">
        {days.map((day) => (
          <Day key={day.label} day={day} />
        ))}
      </ol>
    </section>
  );
}

function Day({ day }: { day: StripDay }) {
  const isToday = day.label === "Today";
  const isEmpty = day.events.length === 0;
  const width = isEmpty ? "w-[52px] shrink-0 justify-center md:w-16" : "shrink-0 gap-3 px-3.5 md:grow md:shrink";
  const color = isToday ? "bg-highlight font-semibold" : isEmpty ? "text-quiet" : "";

  return (
    <li className={`flex items-center border-line py-2 not-first:border-l md:items-start md:py-2.5 ${width} ${color}`}>
      <p className={`text-sm ${isEmpty ? "text-center" : ""}`}>
        {day.label}
        <span className="block text-[17px] font-semibold">{day.date}</span>
      </p>
      {!isEmpty && (
        <ul className="flex gap-2 md:block">
          {day.events.map((event) => (
            <li key={`${event.studentId} ${event.what}`}>
              <JumpLink studentId={event.studentId} name={event.name} what={event.what} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
