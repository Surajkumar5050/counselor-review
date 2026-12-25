import { expect, test } from "vitest";
import { demoStudents } from "../../prisma/demo-students";
import { addDays } from "../dates";

const friday = new Date("2026-12-25T09:00:00Z"); // 4 am in New York.

test("the dates count from the day it runs, not from when the server started", () => {
  const [maya] = demoStudents(friday);
  const [mayaNextDay] = demoStudents(addDays(friday, 1));

  expect(maya.keyDates![0].date).toEqual(new Date("2026-12-24"));
  expect(mayaNextDay.keyDates![0].date).toEqual(new Date("2026-12-25"));
  expect(mayaNextDay.startedOn).toEqual(addDays(maya.startedOn as Date, 1));
});

test("the school years move on in July too", () => {
  const [june] = demoStudents(new Date("2027-06-30T09:00:00Z"));
  const [july] = demoStudents(new Date("2027-07-01T09:00:00Z"));
  expect([june.entryYear, july.entryYear]).toEqual([2027, 2028]);
});

// The ids are given out in this order, so /students/6 is always the same person.
test("the order never changes", () => {
  const names = demoStudents(friday).map((student) => student.name);
  expect(names).toHaveLength(36);
  expect(new Set(names).size).toBe(36);
  expect(names).toEqual(demoStudents(addDays(friday, 200)).map((student) => student.name));
  expect([names[0], names[1], names[5]]).toEqual(["Maya Reyes", "Ana Petrova", "Priya Raman"]);
});
