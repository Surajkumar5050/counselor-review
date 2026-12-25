"use client";
// A name in the 7 day strip. It jumps to that student further down the page.

type Props = { studentId: number; name: string; what: string };

export function JumpLink({ studentId, name, what }: Props) {
  // The student may be inside a closed list, so open it before the browser jumps.
  function openTheirList() {
    const list = document.getElementById(`student-${studentId}`)?.closest("details");
    if (list) list.open = true;
  }

  return (
    <a
      href={`#student-${studentId}`}
      onClick={openTheirList}
      className="group flex min-h-12 flex-col justify-center rounded-md px-0.5 text-[15px] font-normal whitespace-nowrap text-quiet md:block md:min-h-0"
    >
      <span className="font-semibold text-accent underline-offset-3 group-hover:underline md:mr-2">{name}</span>
      {what}
    </a>
  );
}
