"use client";
// Scrolls sideways when its content doesn't fit. An arrow at the edge shows there is more.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Arrow } from "./Arrow";

export function SidewaysScroll({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLSpanElement>(null);
  const [hasMore, setHasMore] = useState(false);

  // There is more as long as the end is out of sight.
  useEffect(() => {
    const watcher = new IntersectionObserver(([seen]) => setHasMore(!seen.isIntersecting), { root: box.current });
    if (end.current) watcher.observe(end.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div
      ref={box}
      onFocus={(event) => event.target.scrollIntoView({ block: "nearest", inline: "nearest" })} // Never half hidden.
      className="flex scroll-px-14 overflow-x-auto [scrollbar-width:none]"
    >
      {children}
      <span ref={end} className="w-px shrink-0" />
      {hasMore && (
        <span
          aria-hidden="true"
          className="sticky right-0 -ml-16 flex w-16 shrink-0 items-center justify-end bg-linear-to-l from-white from-45% to-transparent pr-3"
        >
          <Arrow />
        </span>
      )}
    </div>
  );
}
