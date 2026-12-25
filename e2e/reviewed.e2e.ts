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

test("a reviewed student with a missed deadline stays visible until it's fixed", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mark reviewed: Zoe Martin" }).click();
  await expect(page.getByText("Zoe Martin marked reviewed.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Mark reviewed: Maya Reyes" }).click();
  await expect(page.getByText("Maya Reyes marked reviewed. Burrell secondary is still missed.")).toBeVisible();
  await expect(page.getByText("8 need you")).toBeVisible();

  await page.getByText("2 reviewed, 1 still urgent").click();
  const reviewed = page.getByRole("group").filter({ hasText: "2 reviewed" });
  await expect(reviewed.getByRole("listitem").first()).toContainText("Maya ReyesBurrell secondary missed by 1 day");

  await reviewed.getByRole("button", { name: "Update deadline for Maya Reyes" }).click();
  await page.getByRole("dialog").getByText("Submitted").click();
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("2 reviewed", { exact: true })).toBeVisible();
  await expect(reviewed).not.toContainText("Burrell secondary");
});

test("the message never covers the way back on a student's page", async ({ page }) => {
  await page.goto("/students/2");
  await page.getByRole("button", { name: "Mark reviewed: Ana Petrova" }).click();
  const message = page.getByText("Ana Petrova marked reviewed. OHSU interview still has no prep session.");
  await expect(message).toBeVisible();
  await page.getByRole("link", { name: "Weekly review" }).click({ timeout: 3000 }); // Fails if something is on top of it.
  await expect(page.getByRole("heading", { name: "Weekly review" })).toBeVisible();
});
