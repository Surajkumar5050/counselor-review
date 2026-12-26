// Suggests tasks from one note. This is not in app/actions.ts, because actions wait for each other,
// and a slow answer from the AI would hold up every save.
import { easternDay } from "@/lib/dates";
import { read } from "@/lib/db";
import { getStudent } from "@/lib/getStudents";
import { checkId } from "@/lib/saving/checkForm";
import { askClaude } from "@/lib/suggestions/askClaude";
import { findNote, openTaskTitles } from "@/lib/suggestions/findNote";
import { findAnswer, keepAnswer, takeTurn } from "@/lib/suggestions/store";
import { failed, suggestTasks, type SuggestResult } from "@/lib/suggestions/suggestTasks";

export async function POST(request: Request) {
  const asked = await request.json().catch(() => null);
  return Response.json(await suggest(asked?.studentId, asked?.line, request.headers));
}

async function suggest(studentId: unknown, line: unknown, headers: Headers): Promise<SuggestResult> {
  try {
    const id = checkId(studentId);
    const student = id && (await read((db) => getStudent(db, id)));
    const found = student && findNote(student, line);
    if (!found) return { message: "That note isn't there any more. Reload the page." };

    const today = easternDay(new Date());
    const apiKey = process.env.ANTHROPIC_API_KEY;
    return await suggestTasks(
      { ...found, today, openTasks: openTaskTitles(student) },
      {
        findAnswer,
        keepAnswer,
        takeTurn: () => takeTurn(headers, today),
        askAi: apiKey ? (question) => askClaude(question, apiKey) : null,
      },
    );
  } catch (error) {
    return failed(error);
  }
}
