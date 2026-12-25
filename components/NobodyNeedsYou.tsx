// Shown when no student needs attention.
export function NobodyNeedsYou() {
  return (
    <section className="rounded-[18px] bg-white px-4 pt-[18px] pb-5 md:px-[26px] md:py-6">
      <h2 className="font-heading text-[21px] font-bold tracking-tight md:text-2xl">Nobody needs you right now.</h2>
      <p className="text-[15px] text-quiet">If something new comes up for a student, they will show here.</p>
    </section>
  );
}
