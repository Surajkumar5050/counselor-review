// Tries something once more when it fails or takes too long. Only for reading: a save could happen twice.
import { KnownProblem, logProblem } from "./logProblem";

export async function tryTwice<T>(first: () => Promise<T>, again: () => Promise<T>, longestWait: number): Promise<T> {
  try {
    return await inTime(first(), longestWait);
  } catch (error) {
    logProblem("read from the database, trying once more", error);
    return inTime(again(), longestWait);
  }
}

// What was asked may still go on, but nobody waits for it any more.
function inTime<T>(answer: Promise<T>, longestWait: number): Promise<T> {
  let timer: NodeJS.Timeout;
  const tooLate = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new KnownProblem("no answer in time")), longestWait);
  });
  return Promise.race([answer, tooLate]).finally(() => clearTimeout(timer));
}
