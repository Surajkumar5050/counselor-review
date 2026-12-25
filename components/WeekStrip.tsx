// The next 7 days. Days with nothing on them stay narrow.
// On a phone it scrolls sideways. On a wide screen everything fits, and long lines wrap.
import type { StripDay } from "@/lib/review/nextSevenDays";
import { JumpLink } from "./JumpLink";
import { SidewaysScroll } from "./SidewaysScroll";

export function WeekStrip({ days }: { days: StripDay[] }) {
  return (
    <section aria-label="Next 7 days" className="overflow-hidden rounded-[18px] bg-white">
      <SidewaysScroll>
        <ol className="flex max-lg:shrink-0 lg:min-w-0 lg:grow">
          {days.map((day) => (
            <Day key={day.label} day={day} />
          ))}
        </ol>
      </SidewaysScroll>
    </section>
  );
}

function Day({ day }: { day: StripDay }) {
  const isToday = day.label === "Today";
  const isEmpty = day.events.length === 0;
  const width = isEmpty
    ? "w-[52px] shrink-0 justify-center lg:w-16"
    : "shrink-0 gap-x-3 px-3.5 lg:min-w-0 lg:flex-1 lg:flex-wrap lg:content-start";
  const color = isToday ? "bg-highlight font-semibold" : isEmpty ? "text-quiet" : "";

  return (
    <li className={`flex items-center border-line py-2 not-first:border-l lg:items-start lg:py-2.5 ${width} ${color}`}>
      <p className={`text-sm ${isEmpty ? "text-center" : ""}`}>
        {day.label}
        <span className="block text-[17px] font-semibold">{day.date}</span>
      </p>
      {!isEmpty && (
        <ul className="flex gap-2 lg:block lg:min-w-0 lg:grow lg:basis-[130px] lg:space-y-1">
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
