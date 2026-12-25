// The small arrow beside anything that opens. It points down while its group is open.
export function Arrow() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-3 shrink-0 fill-none stroke-quiet stroke-2 transition-transform group-open:rotate-90 group-aria-expanded:rotate-90 motion-reduce:transition-none"
    >
      <path d="M4 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
