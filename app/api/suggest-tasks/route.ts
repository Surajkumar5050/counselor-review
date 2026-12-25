// Suggests tasks from one note. This is not in app/actions.ts, because actions wait for each other,
// and a slow answer from the AI would hold up every save.
import { easternDay } from "@/lib/dates";
import { getStudent } from "@/lib/getStudents";
import { checkId } from "@/lib/saving/checkForm";
import { askClaude } from "@/lib/suggestions/askClaude";
import { findNote } from "@/lib/suggestions/findNote";
import { findAnswer, keepAnswer, takeTurn } from "@/lib/suggestions/store";
import { failed, suggestTasks, type SuggestResult } from "@/lib/suggestions/suggestTasks";

export async function POST(request: Request) {
  const asked = await request.json().catch(() => null);
  const address = request.headers.get("x-real-ip") ?? "unknown"; // Vercel sets this one itself.
  return Response.json(await suggest(asked?.studentId, asked?.line, address));
}

async function suggest(studentId: unknown, line: unknown, address: string): Promise<SuggestResult> {
  try {
    const id = checkId(studentId);
    const student = id && (await getStudent(id));
    const found = student && findNote(student, line);
    if (!found) return { message: "That note isn't there any more. Reload the page." };

    const today = easternDay(new Date());
    const openTasks = student.tasks.filter((task) => !task.completedAt).map((task) => task.title);
    const apiKey = process.env.ANTHROPIC_API_KEY;
    return await suggestTasks(
      { ...found, today, openTasks },
      {
        findAnswer,
        keepAnswer,
        takeTurn: () => takeTurn(address, today),
        askAi: apiKey ? (question) => askClaude(question, apiKey) : null,
      },
    );
  } catch {
    // The raw error can include the note or the database address, so it is not logged.
    return failed("could not use the database");
  }
}
