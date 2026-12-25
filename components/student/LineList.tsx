// Tasks or dates: what it is on the left, the day and how long on the right.
import type { Line } from "@/lib/student/types";

export function LineList({ lines }: { lines: Line[] }) {
  return (
    <ul>
      {lines.map((line) => (
        <li key={line.key} className="border-line py-2 not-first:border-t">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium">{line.what}</span>
            <span className="text-right text-[15px] text-quiet">
              <span className="whitespace-nowrap">{line.day}</span>,{" "}
              <span className={`whitespace-nowrap ${line.isRed ? "font-semibold text-late" : ""}`}>{line.when}</span>
            </span>
          </div>
          {line.note && <p className="text-[15px] whitespace-pre-wrap text-quiet">{line.note}</p>}
        </li>
      ))}
    </ul>
  );
}
