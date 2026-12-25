// Shown when no student needs attention.
export function NobodyNeedsYou() {
  return (
    <section className="rounded-[18px] bg-white px-4 pt-[18px] pb-5 lg:px-[26px] lg:py-6">
      <h2 className="font-heading text-[21px] font-bold tracking-tight lg:text-2xl">Nobody needs you right now.</h2>
      <p className="text-[15px] text-quiet">If something new comes up for a student, they will show here.</p>
    </section>
  );
}
