// The title, how many students need the counselor, and how many are reviewed. It stays at the top while the list scrolls.
// Without numbers yet, it is the header of the loading page.
type Props = { needYou?: number; reviewed?: number; total?: number };

export function ReviewHeader({ needYou = 0, reviewed = 0, total = 0 }: Props) {
  const percent = total === 0 ? 0 : (reviewed / total) * 100;

  return (
    <header className="stays sticky top-0 z-10 -mb-2 flex flex-col gap-3 bg-page py-2 lg:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 lg:items-baseline">
        <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight lg:text-[38px]">
          Weekly review
        </h1>
        {total > 0 && (
          // On a phone one above the other, as high as the title. On the narrowest ones on their own line.
          <div className="flex gap-x-5 text-[15px] leading-tight max-lg:min-[360px]:flex-col max-lg:min-[360px]:text-right lg:text-[17px]">
            <p>
              <strong>{needYou}</strong> {needYou === 1 ? "needs you" : "need you"}
            </p>
            <p>
              <strong>
                {reviewed} of {total}
              </strong>{" "}
              reviewed
            </p>
          </div>
        )}
      </div>
      <div
        role="progressbar"
        aria-label="Students reviewed"
        aria-valuenow={reviewed}
        aria-valuemin={0}
        aria-valuemax={total}
        className="h-[5px] overflow-hidden rounded-full bg-track"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </header>
  );
}
