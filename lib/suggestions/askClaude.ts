// The one call to Claude. Only server code may import this file.
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { answerShape } from "./checkAnswer";
import { instructions, writeQuestion, type Question } from "./prompt";
import type { AiAnswer } from "./suggestTasks";

const model = "claude-haiku-5-5";
const longestAnswer = 2000; // In tokens. Its thinking counts too.
const longestWait = 15_000;

export async function askClaude(question: Question, apiKey: string): Promise<AiAnswer> {
  // It never tries again by itself, so one turn is never more than one paid call. Its own log could show the note.
  const claude = new Anthropic({ apiKey, timeout: longestWait, maxRetries: 0, logLevel: "off" });

  try {
    const answer = await claude.messages.create({
      model,
      max_tokens: longestAnswer,
      system: instructions,
      messages: [{ role: "user", content: writeQuestion(question) }],
      output_config: { effort: "low", format: zodOutputFormat(answerShape) },
    });
    if (answer.stop_reason !== "end_turn") return { problem: `Claude stopped early (${answer.stop_reason})` };
    return { text: answer.content.map((part) => (part.type === "text" ? part.text : "")).join("") };
  } catch (error) {
    return { problem: whatWentWrong(error) };
  }
}

// Only the kind of error. The full message could include the note.
function whatWentWrong(error: unknown) {
  if (error instanceof Anthropic.APIConnectionTimeoutError) return "Claude took too long";
  if (error instanceof Anthropic.APIConnectionError) return "Claude could not be reached";
  if (error instanceof Anthropic.APIError) return `Claude said no (${error.status} ${error.type})`;
  return "the call to Claude did not work";
}
