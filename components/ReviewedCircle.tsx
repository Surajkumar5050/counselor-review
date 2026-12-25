// The circle for "reviewed". Empty on the button that marks a student reviewed, and filled with a tick once it's clicked.
// The Reviewed list always shows it filled. The shape changes too, so it doesn't depend on color.
type Props = { isFilled?: boolean; isSmall?: boolean };

export function ReviewedCircle({ isFilled = false, isSmall = false }: Props) {
  const circle = isFilled
    ? "fill-accent stroke-accent"
    : "fill-white stroke-accent/70 group-hover/circle:stroke-accent group-data-leaving/circle:fill-accent group-data-leaving/circle:stroke-accent";
  const tick = isFilled ? "" : "opacity-0 group-data-leaving/circle:opacity-100";

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 fill-none ${isSmall ? "size-4 lg:size-3.5" : "size-6 lg:size-[22px]"}`}
    >
      <circle cx="12" cy="12" r="10.5" className={`stroke-[1.8] ${circle}`} />
      <path
        d="M7.5 12.4l3 3 6-6.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`stroke-white stroke-[2.2] ${tick}`}
      />
    </svg>
  );
}
