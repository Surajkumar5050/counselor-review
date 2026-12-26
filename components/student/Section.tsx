// A white box with a title, and maybe a button beside it.
import type { ReactNode } from "react";

type Props = { title: string; button?: ReactNode; children: ReactNode };

export function Section({ title, button, children }: Props) {
  return (
    <section aria-label={title} className="rounded-[18px] bg-white px-4 pt-3 pb-3.5 lg:px-[26px] lg:pt-4 lg:pb-5">
      <div className="mb-1 flex min-h-8 items-center justify-between gap-3">
        <h2 className="font-heading text-[19px] font-bold tracking-tight lg:text-xl">{title}</h2>
        {button}
      </div>
      {children}
    </section>
  );
}
