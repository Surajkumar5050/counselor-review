// The "Find a student" box. It searches the students the page already has.
export type StudentToFind = { id: number; name: string; reason: string };

export function findStudents(students: StudentToFind[], typed: string) {
  const part = lettersOnly(typed);
  if (part === "") return [];
  return students.filter((student) => lettersOnly(student.name).includes(part));
}

// "Zoë O'Brien" becomes "zoeobrien", so capital letters, accents, spaces and marks don't matter.
// NFD splits "ë" into "e" and its dots, and then only letters and numbers stay.
function lettersOnly(text: string) {
  return text
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();
}
