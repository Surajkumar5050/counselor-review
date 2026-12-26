// A small line inside a box that opens the rest, like "2 earlier notes".
import type { ReactNode } from "react";
import { Arrow } from "../Arrow";

export function SmallFold({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group border-t border-line">
      <summary className="-mb-1.5 flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md text-[15px] text-quiet underline-offset-3 hover:underline [&::-webkit-details-marker]:hidden">
        <Arrow />
        {label}
      </summary>
      <div className="pt-1.5">{children}</div>
    </details>
  );
}
