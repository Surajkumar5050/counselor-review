// Browser only. Swaps what's inside a box, and lets the box grow or shrink to its new height,
// so everything under it slides along and doesn't jump.
import { flushSync } from "react-dom";

const slideTime = 180;

export function changeSmoothly(box: HTMLElement | null, change: () => void) {
  const before = box?.offsetHeight;
  flushSync(change); // Now, so the new height can be measured.
  const after = box?.offsetHeight;
  if (before === after || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const frame = (height?: number) => ({ height: `${height}px`, overflow: "clip" });
  box?.animate([frame(before), frame(after)], { duration: slideTime, easing: "ease-out" });
}
