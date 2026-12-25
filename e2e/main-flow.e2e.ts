// The main flow of the app, in a real browser: review the list, log a contact, mark reviewed, undo, check the history.
import { expect, test } from "@playwright/test";
import { freshStudents } from "./freshStudents";

test.beforeEach(freshStudents);

test("log a contact for Caleb, mark him reviewed, undo it, and see it all in his history", async ({ page }) => {
  await page.goto("/");
  const urgent = page.getByRole("region", { name: "Urgent" });
  await expect(urgent.getByRole("listitem").first()).toContainText("Maya Reyes");
  await expect(page.getByText("0 of 36 reviewed")).toBeVisible();
  await expect(page.getByText("10 need you")).toBeVisible();
  await expect(page.getByRole("heading", { name: "This week 4" })).toBeVisible();

  const caleb = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Caleb Nguyen" }) });
  await expect(caleb).toContainText("No contact for");

  await caleb.getByRole("button", { name: "Log contact" }).click();
  const form = page.getByRole("dialog", { name: "Log contact with Caleb Nguyen" });
  await form.getByText("Call", { exact: true }).click();
  await form.getByLabel("Note").fill("Talked about his score report");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form).toBeHidden();
  await expect(caleb).toContainText("MCAT score not recorded");
  await expect(caleb).not.toContainText("No contact for");

  await caleb.getByRole("button", { name: "Mark reviewed" }).click();
  await expect(page.getByText("1 of 36 reviewed")).toBeVisible();
  await expect(page.getByText("9 need you")).toBeVisible();
  await expect(caleb).toBeHidden();

  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("0 of 36 reviewed")).toBeVisible();
  await expect(caleb).toBeVisible();

  await caleb.getByRole("link", { name: "Caleb Nguyen" }).click();
  await expect(page.getByRole("heading", { name: "Caleb Nguyen", level: 1 })).toBeVisible();
  await expect(page).toHaveTitle("Caleb Nguyen, weekly review");
  await expect(page.getByText("Talked about his score report")).toBeVisible();

  // Newest first.
  const history = page.getByRole("group").filter({ has: page.getByRole("heading", { name: "History" }) });
  await history.getByRole("heading", { name: "History" }).click();
  await expect(history.getByRole("listitem")).toContainText([
    "Undid: marked reviewed",
    "Marked reviewed",
    "Logged a call",
  ]);
});
