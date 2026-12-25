// What the page needs from a reason: the words about time, and the button to show.
import { expect, test } from "vitest";
import { rankStudents } from "./rankStudents";
import { deadline, held, interview, makeStudent, mcat, task, today } from "./testHelpers";
import type { StudentToRank } from "./types";

function mainReason(changes: Partial<StudentToRank>) {
  return rankStudents([makeStudent(changes)], today)[0].mainReason;
}

test("each kind of reason has its time words and button", () => {
  const cases: [Partial<StudentToRank>, string | null, string | null][] = [
    [{ keyDates: [deadline("Mercer secondary", -1)] }, "missed by 1 day", "Update deadline"],
    [{ keyDates: [deadline("Mercer secondary", 4)] }, "in 4 days", "Update deadline"],
    [{ keyDates: [interview("OHSU interview", 1)] }, "tomorrow", "Book session"],
    [{ keyDates: [mcat(12)] }, "in 12 days", "Book session"],
    [{ tasks: [task("Essay", -12)] }, "12 days late", "Log contact"],
    [{ sessions: [held(-30)] }, "for 30 days", "Log contact"],
    [{ targetDegree: null }, null, "Add degree"],
    [{ entryYear: null }, null, "Add cycle"],
    [{ mcatScore: null }, null, "Add MCAT date"],
    [{ mcatScore: null, keyDates: [mcat(-40)] }, null, "Add MCAT score"],
    [{ keyDates: [mcat(40), mcat(70)] }, null, "Fix MCAT date"],
    [{ currentStatus: "gap_year" }, null, "Fix status"],
    [{}, null, null],
  ];
  for (const [changes, timeWords, button] of cases) {
    expect(mainReason(changes)).toMatchObject({ timeWords, button });
  }
});

test("time words are always part of the reason text", () => {
  const reason = mainReason({ keyDates: [deadline("Mercer secondary", 4)] });
  expect(reason.text).toBe("Mercer secondary due in 4 days");
  expect(reason.text).toContain(reason.timeWords);
});
