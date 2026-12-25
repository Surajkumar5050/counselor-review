// The only place that logs when something fails. The full error can hold names, notes, keys or the
// database address, so only its kind is logged. The visitor sees the same id, to find the line in the log.

// A reason in our own words, so it is safe to log.
export class KnownProblem extends Error {}

export function logProblem(action: string, error: unknown) {
  const id = crypto.randomUUID().slice(0, 6);
  console.error(`Error ${id}: could not ${action}, ${errorType(error)}, ${new Date().toISOString()}`);
  return id;
}

// For pages that can't load. Next logs what a page throws, so this is a new error without anything from the old one.
// Next also passes the digest on to error.tsx.
export function pageProblem(action: string, error: unknown) {
  const id = logProblem(action, error);
  return Object.assign(new Error(`Could not ${action}`), { digest: id });
}

export function withErrorId(message: string, id?: string) {
  return id ? `${message} (Error ${id})` : message;
}

// For example "PrismaClientKnownRequestError P2024".
function errorType(error: unknown) {
  if (error instanceof KnownProblem) return error.message;
  if (!(error instanceof Error)) return "unknown error";
  const { name, code } = error as Error & { code?: unknown };
  return [name, code].filter(isOneWord).join(" ") || "unknown error";
}

// Real names and codes are one short word. Anything else could be private.
function isOneWord(text: unknown) {
  return typeof text === "string" && /^\w{1,50}$/.test(text);
}
