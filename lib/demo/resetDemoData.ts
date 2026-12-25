// Clears the demo data and adds a fresh set. The nightly reset and "npm run db:seed" both use this.
import { demoStudents } from "../../prisma/demo-students";
import type { DemoStudent } from "../../prisma/demo-students/helpers";
import { db } from "../db";

// One transaction: if anything in it fails, the old data stays, and visitors never see a half-empty list.
export async function resetDemoData(now = new Date()) {
  const students = demoStudents(now);

  await db.$transaction(
    async (tx) => {
      // Waits for saves that are still busy, but gives up before it holds up the site for long.
      await tx.$executeRaw`SET LOCAL lock_timeout = '12s'`;

      // Also empties every table linked to students. The daily counts aren't linked, so nobody gets new AI turns.
      await tx.$executeRaw`TRUNCATE TABLE "students" CASCADE`;
      // Students start at 1 again, so their links keep working. History keeps counting up,
      // so Undo on a page that was open all night can't take back someone else's new change.
      await tx.$executeRaw`ALTER SEQUENCE "students_id_seq" RESTART`;
      await tx.suggestionAnswer.deleteMany(); // They can quote notes that visitors typed.

      const saved = await tx.student.createManyAndReturn({
        data: students.map(studentFields),
        select: { id: true, name: true },
      });
      const idByName = new Map(saved.map((student) => [student.name, student.id]));

      // Gives each task, session and so on the id of the student it belongs to.
      function rowsFor<Row>(getRows: (student: DemoStudent) => Row[] | undefined) {
        return students.flatMap((student) =>
          (getRows(student) ?? []).map((row) => ({ ...row, studentId: idByName.get(student.name)! })),
        );
      }

      await tx.keyDate.createMany({ data: rowsFor((student) => student.keyDates) });
      await tx.task.createMany({ data: rowsFor((student) => student.tasks) });
      await tx.session.createMany({ data: rowsFor((student) => student.sessions) });
      await tx.contact.createMany({ data: rowsFor((student) => student.contacts) });
    },
    { maxWait: 10_000, timeout: 30_000 },
  );
  return students.length;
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
