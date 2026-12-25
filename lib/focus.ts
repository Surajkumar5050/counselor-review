// Browser only. Keeps the keyboard in a sensible place after something is saved.
// A "place" is the id of a student's row, or of a box on their page.

export function placeOf(button: HTMLElement) {
  return button.closest("[id]")?.id ?? "";
}

// For a row that may leave the list: the next student on screen, then the one before.
export function placesNextTo(button: HTMLElement) {
  const row = button.closest("li");
  if (!row) return [placeOf(button)];
  const rows = [...document.querySelectorAll('li[id^="student-"]')].filter((other) => other.checkVisibility());
  const index = rows.indexOf(row);
  return [rows[index + 1], rows[index - 1]].filter(Boolean).map((other) => other.id);
}

// Goes to the first place that is still on screen.
export function focusFirst(places: string[]) {
  const place = places.map((id) => document.getElementById(id)).find((element) => element?.checkVisibility());
  const inside = place?.querySelector<HTMLElement>("a, summary, button:enabled");
  (inside ?? place)?.focus();
}

export function isFocusIn(places: string[]) {
  return places.some((id) => document.getElementById(id)?.contains(document.activeElement));
}
