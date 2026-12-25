// A short message in place of a page, like when a student can't be found.
import type { ReactNode } from "react";
import { Announce } from "./Announce";

type Props = { title: string; text: string; isAlert?: boolean; children?: ReactNode };

export function Message({ title, text, isAlert = false, children }: Props) {
  return (
    <section role={isAlert ? "alert" : undefined} className="rounded-[18px] bg-white px-4 py-6 lg:px-[26px]">
      {!isAlert && <Announce text={title} />}
      <h1 className="font-heading text-[21px] font-bold tracking-tight lg:text-2xl">{title}</h1>
      <p className="mt-1 text-quiet">{text}</p>
      {children}
    </section>
  );
}
