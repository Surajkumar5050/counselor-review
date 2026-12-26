// Loads today's review from the database.
import { easternDay } from "../dates";
import { read } from "../db";
import { getStudentsToRank } from "../getStudents";
import { pageProblem } from "../logProblem";
import { buildReview } from "./buildReview";

export async function loadReview() {
  try {
    return buildReview(await read(getStudentsToRank), easternDay(new Date()));
  } catch (error) {
    throw pageProblem("load the weekly review", error);
  }
}
