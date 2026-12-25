// The title, the week, and how many students are reviewed.
type Props = { weekOf: string; reviewed: number; total: number };

export function ReviewHeader({ weekOf, reviewed, total }: Props) {
  const percent = total === 0 ? 0 : (reviewed / total) * 100;

  return (
    <header className="flex flex-col gap-3 md:gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <div className="md:flex md:items-baseline md:gap-6">
          <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight md:text-[38px]">
            Weekly review
          </h1>
          <p className="text-[15px] text-quiet">Week of {weekOf}</p>
        </div>
        <p className="text-base md:text-[17px]">
          <strong>
            {reviewed} of {total}
          </strong>{" "}
          reviewed
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Students reviewed"
        aria-valuenow={reviewed}
        aria-valuemin={0}
        aria-valuemax={total}
        className="h-[5px] overflow-hidden rounded-full bg-track"
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
      </div>
    </header>
  );
}
