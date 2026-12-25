// A white box with a title.
import type { ReactNode } from "react";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-[18px] bg-white px-4 pt-3 pb-3.5 lg:px-[26px] lg:pt-4 lg:pb-5">
      <h2 className="mb-1 font-heading text-[19px] font-bold tracking-tight lg:text-xl">{title}</h2>
      {children}
    </section>
  );
}
