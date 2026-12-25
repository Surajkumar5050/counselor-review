// A small line inside a box that opens the rest of a list, like "Show all 6".
import type { ReactNode } from "react";
import { Arrow } from "../Arrow";

type Props = { closedLabel: string; openLabel?: string; children: ReactNode };

export function SmallFold({ closedLabel, openLabel = closedLabel, children }: Props) {
  return (
    <details className="group border-t border-line">
      <summary className="-mb-1.5 flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md text-[15px] font-semibold text-accent underline-offset-3 hover:underline lg:min-h-10 [&::-webkit-details-marker]:hidden">
        <Arrow />
        <span className="group-open:hidden">{closedLabel}</span>
        <span className="hidden group-open:inline">{openLabel}</span>
      </summary>
      <div className="pt-1.5">{children}</div>
    </details>
  );
}
