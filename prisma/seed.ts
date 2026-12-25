// Resets the demo data by hand. Safe to run as often as you like.
// On your computer: npm run db:seed
// On the live site: npm run live:reset
//
// To change a student, edit their file in prisma/demo-students.
// Records with bad info are in messy.ts, each with a MESSY comment.
import { db } from "../lib/db";
import { checkTarget } from "../lib/demo/checkTarget";
import { resetDemoData } from "../lib/demo/resetDemoData";
import { logProblem } from "../lib/logProblem";

async function main() {
  const place = process.argv.includes("--live") ? "live site" : "your computer";
  const problem = checkTarget(place, process.env.DATABASE_URL);
  if (problem) return stop(problem);
  console.log(
    `Reset done on ${place === "live site" ? "the live site" : place}. Added ${await resetDemoData()} demo students.`,
  );
}

function stop(problem: string) {
  console.error(problem);
  process.exitCode = 1;
}

main()
  .catch((error) => {
    logProblem("reset the demo data", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
