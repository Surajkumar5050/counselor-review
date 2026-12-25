import { expect, test } from "vitest";
import { addDays, easternTime, mondayOf } from "./dates";

test("a week starts on Monday", () => {
  const monday = new Date("2026-12-21");
  expect(mondayOf(monday)).toEqual(monday);
  expect(mondayOf(new Date("2026-12-24"))).toEqual(monday);
  expect(mondayOf(new Date("2026-12-27"))).toEqual(monday); // Sunday still belongs to the week before.
  expect(mondayOf(new Date("2026-12-28"))).toEqual(new Date("2026-12-28"));
});

test("adding days crosses months and years", () => {
  expect(addDays(new Date("2026-12-30"), 3)).toEqual(new Date("2027-01-02"));
});

test("times show in Eastern time, in winter and summer", () => {
  expect(easternTime(new Date("2026-12-25T16:00:00Z"))).toBe("11 am");
  expect(easternTime(new Date("2026-07-06T17:30:00Z"))).toBe("1:30 pm");
});
