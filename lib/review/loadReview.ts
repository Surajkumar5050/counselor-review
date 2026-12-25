// Loads today's review from the database.
import { easternDay } from "../dates";
import { getStudentsToRank } from "../getStudentsToRank";
import { buildReview } from "./buildReview";

export async function loadReview() {
  const students = await getStudentsToRank().catch(() => {
    // The raw error can include the database address, so it is not logged or passed on.
    console.error("Weekly review: could not read from the database");
    throw new Error("Could not load the students");
  });
  return buildReview(students, easternDay(new Date()));
}
