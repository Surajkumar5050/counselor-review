// Browser only. Goes to a student on the weekly review, and opens their list first if it's closed.
// Their name gets the focus, which highlights the row and lets the keyboard carry on from there.
export function showStudent(id: number) {
  const row = document.getElementById(`student-${id}`);
  const list = row?.closest("details");
  if (list) list.open = true;
  row?.scrollIntoView({ block: "center" });
  row?.querySelector("a")?.focus({ preventScroll: true });
}
