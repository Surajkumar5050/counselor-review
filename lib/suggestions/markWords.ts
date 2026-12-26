// Splits a note into parts, to highlight the words the suggested tasks came from. The note itself is never changed.
export function markWords(note: string, quotes: string[]) {
  const isMarked = new Array<boolean>(note.length).fill(false);
  for (const quote of quotes) {
    // Spaces and line breaks may differ, like in checkAnswer.ts.
    const words = quote.trim().split(/\s+/).map(asPlainText);
    const found = note.match(new RegExp(words.join("\\s+")));
    if (found?.index !== undefined) isMarked.fill(true, found.index, found.index + found[0].length);
  }

  const parts: { text: string; isMarked: boolean }[] = [];
  for (const [index, letter] of note.split("").entries()) {
    const last = parts.at(-1);
    if (last?.isMarked === isMarked[index]) last.text += letter;
    else parts.push({ text: letter, isMarked: isMarked[index] });
  }
  return parts;
}

// So a "?" or "(" in the note is looked for as it is.
function asPlainText(word: string) {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
