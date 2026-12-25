// The "Find a student" box, with the keyboard only.
import { expect, test } from "@playwright/test";
import { freshStudents } from "./freshStudents";

test.beforeEach(freshStudents);

test("find Sam inside on track, and open his page", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("combobox", { name: "Find a student" });

  await box.fill("xyz");
  await expect(page.getByRole("status").filter({ hasText: "No student with that name" })).toBeAttached();

  await box.fill("SAM");
  await expect(page.getByRole("option")).toHaveText(["Sam WhitfieldOn track"]);
  await expect(page.getByRole("status").filter({ hasText: "1 student found" })).toBeAttached();
  await box.press("Escape");
  await expect(page.getByRole("option")).toHaveCount(0);

  await box.fill("ma"); // Maya is first, so one arrow down is Marcus.
  await box.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toContainText("Marcus Bell");

  await box.fill("sam");
  await box.press("Enter");
  await expect(page.getByRole("heading", { name: "Sam Whitfield", level: 1 })).toBeVisible();
});
