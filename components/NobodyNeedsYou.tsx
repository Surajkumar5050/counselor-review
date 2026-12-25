// Shown when no student needs attention. A reviewed student can still have something urgent, so it says that too.
export function NobodyNeedsYou({ stillUrgent }: { stillUrgent: number }) {
  return (
    <section className="rounded-[18px] bg-white px-4 pt-[18px] pb-5 lg:px-[26px] lg:py-6">
      <h2 className="font-heading text-[21px] font-bold tracking-tight lg:text-2xl">Nobody needs you right now.</h2>
      <p className="text-[15px] text-quiet">
        {stillUrgent > 0
          ? `But ${stillUrgent} you reviewed ${stillUrgent === 1 ? "is" : "are"} still urgent. They're in the reviewed list below.`
          : "If something new comes up for a student, they will show here."}
      </p>
    </section>
  );
}
