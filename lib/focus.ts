// Browser only. Keeps the keyboard in a sensible place after something is saved.
// A "place" is the id of a student's row, or of a box on their page.

export function placeOf(button: HTMLElement) {
  return button.closest("[id]")?.id ?? "";
}

// For a row that may leave the list: the next row on screen, then the one before.
export function placesNextTo(button: HTMLElement) {
  const row = button.closest("li");
  if (!row) return [placeOf(button)];
  const rows = [...document.querySelectorAll("li[id]")].filter((other) => other.checkVisibility());
  const index = rows.indexOf(row);
  return [rows[index + 1], rows[index - 1]].filter(Boolean).map((other) => other.id);
}

// For a row that may stay or go: itself, the rows beside it, then the main box on a student's page.
export function placesNear(button: HTMLElement) {
  const mainBox = [...document.querySelectorAll('[id^="buttons-"]')].find((box) => box.checkVisibility());
  return [placeOf(button), ...placesNextTo(button), mainBox?.id ?? ""];
}

// Goes to the first place that is still on screen and has something to focus.
export function focusFirst(places: string[]) {
  for (const id of places) {
    const place = document.getElementById(id);
    if (!place?.checkVisibility()) continue;
    const inside = [...place.querySelectorAll<HTMLElement>("a, summary, button:enabled")];
    (inside.find((element) => element.checkVisibility()) ?? place).focus();
    if (place.contains(document.activeElement)) return;
  }
}

export function isFocusIn(places: string[]) {
  return places.some((id) => document.getElementById(id)?.contains(document.activeElement));
}
