import { expect, test } from "vitest";
import { addDays, easternMoment, easternTime, mondayOf } from "./dates";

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

// A time typed in a form is US Eastern, whatever time zone the browser or the server is in.
test("a typed time is 5 hours behind UTC in winter and 4 in summer", () => {
  expect(easternMoment("2026-12-25", "15:00")).toEqual(new Date("2026-12-25T20:00:00Z"));
  expect(easternMoment("2027-07-05", "15:00")).toEqual(new Date("2027-07-05T19:00:00Z"));
  expect(easternMoment("2026-12-25", "23:30")).toEqual(new Date("2026-12-26T04:30:00Z"));
});

test("a typed time follows the day the clocks change", () => {
  expect(easternMoment("2027-03-14", "01:30")).toEqual(new Date("2027-03-14T06:30:00Z"));
  expect(easternMoment("2027-03-14", "03:30")).toEqual(new Date("2027-03-14T07:30:00Z"));
  expect(easternMoment("2027-03-14", "02:30")).toBeNull(); // The clocks skip this time.
  expect(easternMoment("2027-11-07", "09:00")).toEqual(new Date("2027-11-07T14:00:00Z"));
});
