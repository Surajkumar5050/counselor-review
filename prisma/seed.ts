// Resets the demo data by hand. Safe to run as often as you like.
// Run it with: npm run db:seed
//
// To change a student, edit their file in prisma/demo-students.
// Records with bad info are in messy.ts, each with a MESSY comment.
import { db } from "../lib/db";
import { resetDemoData } from "../lib/demo/resetDemoData";
import { logProblem } from "../lib/logProblem";

async function main() {
  console.log(`Reset done. Added ${await resetDemoData()} demo students.`);
}

main()
  .catch((error) => {
    logProblem("reset the demo data", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
