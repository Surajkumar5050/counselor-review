// Who comes first when students match different rules, many rules, or the same rule.
import { expect, test } from "vitest";
import { rankStudents } from "./rankStudents";
import { contact, deadline, held, interview, makeStudent, namesInOrder, reasonsFor, task, today } from "./testHelpers";

test("the rules rank in the agreed order", () => {
  const students = [
    makeStudent({ name: "On track" }),
    makeStudent({ name: "Missing info", targetDegree: null }),
    makeStudent({ name: "No contact", sessions: [held(-40)] }),
    makeStudent({ name: "Needs prep", keyDates: [interview("OHSU interview", 10)] }),
    makeStudent({ name: "Late task", tasks: [task("Essay", -1)] }),
    makeStudent({ name: "Deadline", keyDates: [deadline("Mercer secondary", 7)] }),
  ];
  expect(namesInOrder(students)).toEqual(["Deadline", "Late task", "Needs prep", "No contact", "Missing info", "On track"]);
  expect(rankStudents(students, today).map((result) => result.position)).toEqual([1, 2, 3, 4, 5, 6]);
});

test("a student who matches many rules shows them all, most important first", () => {
  const student = makeStudent({
    targetDegree: null,
    sessions: [held(-30)],
    tasks: [task("School list", -2), task("Essay", -12)],
    keyDates: [interview("OHSU interview", 10), deadline("Mercer secondary", 4)],
  });
  expect(reasonsFor(student)).toEqual([
    "Mercer secondary due in 4 days",
    "Essay 12 days late",
    "School list 2 days late",
    "OHSU interview in 10 days, no prep session booked",
    "No contact for 30 days",
    "Target degree missing",
  ]);
});

test("same reason: the most days late goes first", () => {
  const late = makeStudent({ name: "Late", tasks: [task("Essay", -3)] });
  const later = makeStudent({ name: "Later", tasks: [task("Essay", -12)] });
  expect(namesInOrder([late, later])).toEqual(["Later", "Late"]);
});

test("same reason: the nearest deadline goes first, and a missed one before that", () => {
  const nextWeek = makeStudent({ name: "Next week", keyDates: [deadline("Secondary", 6)] });
  const tomorrow = makeStudent({ name: "Tomorrow", keyDates: [deadline("Secondary", 1)] });
  const missedIt = makeStudent({ name: "Missed", keyDates: [deadline("Secondary", -2)] });
  expect(namesInOrder([nextWeek, tomorrow, missedIt])).toEqual(["Missed", "Tomorrow", "Next week"]);
});

test("same reason and same day: the longest without contact goes first", () => {
  const recent = makeStudent({ name: "Recent", tasks: [task("Essay", -3)], sessions: [], contacts: [contact(-2)] });
  const quiet = makeStudent({ name: "Quiet", tasks: [task("Essay", -3)], sessions: [], contacts: [contact(-15)] });
  expect(namesInOrder([recent, quiet])).toEqual(["Quiet", "Recent"]);
});

test("everything the same: alphabetical by name", () => {
  const zara = makeStudent({ name: "Zara", tasks: [task("Essay", -3)] });
  const adam = makeStudent({ name: "Adam", tasks: [task("Essay", -3)] });
  expect(namesInOrder([zara, adam])).toEqual(["Adam", "Zara"]);
});
