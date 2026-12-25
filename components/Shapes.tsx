// Soft still shapes in the place of a page that is loading. They only show when loading takes
// a moment (see .shapes in globals.css), so a fast page never flashes them.
import type { ReactNode } from "react";

// One bar or button. The class gives its size.
export function Shape({ className }: { className: string }) {
  return <div className={`rounded-full bg-highlight ${className}`} />;
}

export function Shapes({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="shapes flex flex-col gap-3 lg:gap-4">
      {children}
    </div>
  );
}

// A white box with a title and some lines.
export function ShapeBox({ lines, children }: { lines: number; children: ReactNode }) {
  return (
    <div className="rounded-[18px] bg-white px-4 pt-4 pb-3.5 lg:px-[26px] lg:pt-5 lg:pb-5">
      <Shape className="mb-2 h-5 w-28" />
      {Array.from({ length: lines }, (_, line) => (
        <div key={line} className="border-line nth-[n+3]:border-t">
          {children}
        </div>
      ))}
    </div>
  );
}
