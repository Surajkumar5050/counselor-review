// After logging a contact, a student who still needs attention shows it for the rest of the day.
import { expect, test } from "@playwright/test";
import { freshStudents } from "./freshStudents";

test.beforeEach(freshStudents);

test("Devon's row and page say he was contacted today, until it's undone", async ({ page }) => {
  await page.goto("/");
  const devon = page.getByRole("region", { name: "This week" }).getByRole("listitem").filter({ hasText: "Devon" });
  await expect(devon).not.toContainText("Contacted today");

  await devon.getByRole("button", { name: "Log contact for Devon Clarke" }).click();
  await page.getByRole("dialog").getByText("Text", { exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(devon).toContainText("Personal statement draft 12 days late");
  await expect(devon.getByText("Contacted today")).toBeVisible();

  await devon.getByRole("link", { name: "Devon Clarke" }).click();
  await expect(page.getByRole("region", { name: "Why they need you" }).getByText("Contacted today")).toBeVisible();
  await page.getByRole("link", { name: "Weekly review" }).click();

  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Undone.")).toBeVisible();
  await expect(devon).not.toContainText("Contacted today");
});
