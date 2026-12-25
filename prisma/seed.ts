// Clears the demo data and adds a fresh set. Safe to run as often as you like.
// Run it with: npm run db:seed
//
// To change a student, edit their file in prisma/demo-students.
// Records with bad info are in messy.ts, each with a MESSY comment.
import { db } from "../lib/db";
import type { DemoStudent } from "./demo-students/helpers";
import { messy } from "./demo-students/messy";
import { needsAttention } from "./demo-students/needs-attention";
import { preparingToApply } from "./demo-students/preparing-to-apply";
import { studyingForMcat } from "./demo-students/studying-for-mcat";
import { waitingOnInterviews } from "./demo-students/waiting-on-interviews";

const demoStudents = [
  ...needsAttention,
  ...messy,
  ...waitingOnInterviews,
  ...studyingForMcat,
  ...preparingToApply,
];

// Everything happens in one transaction, so visitors never see a half-empty list.
async function resetDemoData() {
  await db.$transaction(
    async (tx) => {
      // Also empties every table linked to students, and starts ids at 1 again so links keep working.
      await tx.$executeRaw`TRUNCATE TABLE "students" RESTART IDENTITY CASCADE`;
      await tx.suggestionAnswer.deleteMany(); // They can quote notes that visitors typed.

      const saved = await tx.student.createManyAndReturn({
        data: demoStudents.map(studentFields),
        select: { id: true, name: true },
      });
      const idByName = new Map(saved.map((student) => [student.name, student.id]));

      // Gives each task, session and so on the id of the student it belongs to.
      function rowsFor<Row>(getRows: (student: DemoStudent) => Row[] | undefined) {
        return demoStudents.flatMap((student) =>
          (getRows(student) ?? []).map((row) => ({ ...row, studentId: idByName.get(student.name)! })),
        );
      }

      await tx.keyDate.createMany({ data: rowsFor((student) => student.keyDates) });
      await tx.task.createMany({ data: rowsFor((student) => student.tasks) });
      await tx.session.createMany({ data: rowsFor((student) => student.sessions) });
      await tx.contact.createMany({ data: rowsFor((student) => student.contacts) });
    },
    { timeout: 30_000 },
  );
}

// The student's own columns, without the lists that go in other tables.
function studentFields(student: DemoStudent) {
  const fields = { ...student };
  delete fields.keyDates;
  delete fields.tasks;
  delete fields.sessions;
  delete fields.contacts;
  return fields;
}

async function main() {
  await resetDemoData();
  console.log(`Added ${await db.student.count()} demo students.`);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
