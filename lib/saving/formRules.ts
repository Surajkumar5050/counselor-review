// What the forms allow. Used by the forms and by the server's check.
export const contactTypes = ["call", "email", "text"] as const;
export const statuses = ["sophomore", "junior", "senior", "gap_year", "graduate_student", "working"] as const;

export const longestNote = 1000;
export const longestTitle = 100;
export const mostPerStudent = 30; // Tasks, contacts and sessions each. Undone ones don't count.
export const lowestScore = 472;
export const highestScore = 528;
export const yearsAhead = 2; // How far away a due date, deadline or session can be.

// "gap_year" becomes "Gap year".
export function statusInWords(status: string) {
  const words = status.replace("_", " ");
  return words[0].toUpperCase() + words.slice(1);
}

// When a form is saved before anything was picked. The form and the server say the same.
export const pickFirst = "Pick what happened first.";
