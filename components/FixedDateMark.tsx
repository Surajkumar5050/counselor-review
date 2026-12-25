// The small green mark in front of a date that can't be moved: a deadline, an MCAT or an interview.
// The words already say what it is, so screen readers skip it.
export function FixedDateMark() {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" className="mr-1.5 inline-block size-2 fill-accent align-[0.06em]">
      <path d="M5 0l5 5-5 5-5-5z" />
    </svg>
  );
}
