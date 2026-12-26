// Two soft lines in the shape of SuggestedTask, shown while the AI reads a note.
type Props = { isLeaving: boolean; onGone: () => void };

export function PlaceholderLines({ isLeaving, onGone }: Props) {
  return (
    <div
      aria-hidden="true"
      onAnimationEnd={() => isLeaving && onGone()}
      className={`shimmer ${isLeaving ? "fade-out" : "fade-in"}`}
    >
      <PlaceholderLine className="w-3/5" />
      <PlaceholderLine className="w-2/5" />
    </div>
  );
}

function PlaceholderLine({ className }: { className: string }) {
  return (
    <div className="flex h-11 items-center">
      <div className={`h-3.5 rounded-full bg-highlight ${className}`} />
    </div>
  );
}
