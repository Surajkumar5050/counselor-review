// Marking students reviewed, from the on track list and with a problem that is still open.
import { expect, test } from "@playwright/test";
import { freshStudents } from "./freshStudents";

test.beforeEach(freshStudents);

test("a circle in on track is empty, and moves the student to reviewed", async ({ page, hasTouch }) => {
  await page.goto("/");
  await page.getByText("26 on track").click();
  await expect(page.getByText("a circle to mark a student reviewed")).toHaveText(
    `${hasTouch ? "Tap" : "Click"} a circle to mark a student reviewed`,
    { useInnerText: true }, // Only what is on screen.
  );

  const circle = page.getByRole("button", { name: "Mark reviewed: Emily Novak" });
  await expect(circle).toHaveAttribute("title", "Mark reviewed");
  await circle.click();
  await expect(page.getByText("25 on track")).toBeVisible();
  await page.getByText("1 reviewed", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Undo reviewed for Emily Novak" })).toBeVisible();
});
