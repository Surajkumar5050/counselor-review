// Prints the ranked list in your terminal, to check the rules without the app.
// Run it with: npm run ranking
import "dotenv/config";
import { easternDay } from "../lib/dates";
import { db } from "../lib/db";
import { getStudentsToRank } from "../lib/getStudents";
import { logProblem } from "../lib/logProblem";
import { rankStudents } from "../lib/ranking/rankStudents";

async function main() {
  const ranked = rankStudents(await getStudentsToRank(db), easternDay(new Date()));

  for (const { position, student, mainReason, otherReasons, nextAction } of ranked) {
    console.log(`${position}. ${student.name}: ${mainReason.text}`);
    for (const reason of otherReasons) console.log(`     Also: ${reason.text}`);
    console.log(`     Next: ${nextAction}`);
  }
}

main()
  .catch((error) => {
    logProblem("show the ranking", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
