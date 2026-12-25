// Shown while the students load.
export default function Loading() {
  return (
    <>
      <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight lg:text-[38px]">
        Weekly review
      </h1>
      <p role="status" className="rounded-[18px] bg-white px-4 py-6 text-quiet lg:px-[26px]">
        Loading your students…
      </p>
    </>
  );
}
