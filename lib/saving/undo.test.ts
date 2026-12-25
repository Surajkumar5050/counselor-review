// When a change can be undone, and when it can't.
import { expect, test } from "vitest";
import { whyNotUndo } from "./undo";

const contactedOn = new Date("2026-12-25");
const savedCall = { type: "call", contactedOn: "2026-12-25T00:00:00.000Z", note: "left a voicemail", removedAt: null };
const change = { after: savedCall, undoesId: null, isUndone: false };
const callNow = { id: 7, studentId: 4, type: "call", contactedOn, note: "left a voicemail", removedAt: null };

const changedAgain = "This was changed again later, so it wasn't undone.";

test("a record nobody touched since can be undone", () => {
  expect(whyNotUndo(change, callNow)).toBeNull();
});

test("a record that was changed again is left alone", () => {
  expect(whyNotUndo(change, { ...callNow, note: "she called back" })).toBe(changedAgain);
  expect(whyNotUndo(change, { ...callNow, contactedOn: new Date("2026-12-24") })).toBe(changedAgain);
  expect(whyNotUndo(change, { ...callNow, removedAt: new Date() })).toBe(changedAgain);
  expect(whyNotUndo(change, null)).toBe(changedAgain);
});

test("a review followed by a newer review is left alone", () => {
  const reviewed = { lastReviewedAt: "2026-12-21T15:00:00.000Z", reasonsAtReview: ["Essay"] };
  const review = { after: reviewed, undoesId: null, isUndone: false };
  expect(
    whyNotUndo(review, { lastReviewedAt: new Date("2026-12-21T15:00:00Z"), reasonsAtReview: ["Essay"] }),
  ).toBeNull();
  expect(whyNotUndo(review, { lastReviewedAt: new Date("2026-12-23T15:00:00Z"), reasonsAtReview: ["Essay"] })).toBe(
    changedAgain,
  );
  expect(whyNotUndo(review, { lastReviewedAt: new Date("2026-12-21T15:00:00Z"), reasonsAtReview: [] })).toBe(
    changedAgain,
  );
});

test("nothing is undone twice, and an undo can't be undone", () => {
  expect(whyNotUndo({ ...change, isUndone: true }, callNow)).toBe("This was already undone.");
  expect(whyNotUndo({ ...change, undoesId: 3 }, callNow)).toBe("An undo can't be undone.");
});
