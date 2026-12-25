// Two soft cards in the shape of SuggestedTask, shown while the AI reads a note.
type Props = { isLeaving: boolean; onGone: () => void };

export function PlaceholderCards({ isLeaving, onGone }: Props) {
  return (
    <div
      aria-hidden="true"
      onAnimationEnd={() => isLeaving && onGone()}
      className={`flex flex-col gap-2.5 ${isLeaving ? "fade-out" : "fade-in"}`}
    >
      <PlaceholderCard />
      <PlaceholderCard />
    </div>
  );
}

function PlaceholderCard() {
  return (
    <div className="shimmer flex flex-col gap-3 rounded-2xl bg-new p-3.5">
      <div className="my-[3px] h-3.5 w-3/5 rounded-full bg-highlight" />
      <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
        <PlaceholderField />
        <PlaceholderField />
      </div>
      <div className="flex gap-2.5">
        <div className="h-11 w-20 rounded-full bg-highlight" />
        <div className="h-11 w-24 rounded-full bg-highlight" />
      </div>
    </div>
  );
}

function PlaceholderField() {
  return (
    <div>
      <div className="my-[3px] h-3.5 w-16 rounded-full bg-highlight" />
      <div className="mt-[7px] h-12 rounded-xl bg-highlight" />
    </div>
  );
}
