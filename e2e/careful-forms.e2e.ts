// Forms where a careless click could save something wrong. Nothing is picked at first, and Save waits for a choice.
import { expect, test, type Page } from "@playwright/test";
import { freshStudents } from "./freshStudents";

test.beforeEach(freshStudents);

const save = (page: Page) => page.getByRole("dialog").getByRole("button", { name: "Save" });
const row = (page: Page, name: string) =>
  page.getByRole("listitem").filter({ has: page.getByRole("heading", { name }) });

async function expectSaveToWait(page: Page, message: string) {
  await expect(save(page)).toHaveAttribute("aria-disabled", "true");
  // Playwright won't click a button that waits, so force it, once the window has finished sliding in.
  await page.getByRole("dialog").evaluate((form) => Promise.all(form.getAnimations().map((slide) => slide.finished)));
  await save(page).click({ force: true });
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText(message);
}

test("a deadline is only marked submitted after picking it, and undo brings it back", async ({ page }) => {
  await page.goto("/");
  const marcus = row(page, "Marcus Bell");
  await marcus.getByRole("button", { name: "Update deadline" }).click();
  const form = page.getByRole("dialog", { name: "Mercer secondary" });
  await expect(form.getByRole("radio", { checked: true })).toHaveCount(0);
  await expectSaveToWait(page, "Pick what happened first.");

  // It starts empty again after closing.
  await form.getByText("Submitted").click();
  await expect(save(page)).toHaveAttribute("aria-disabled", "false");
  await form.getByRole("button", { name: "Close" }).click();
  await marcus.getByRole("button", { name: "Update deadline" }).click();
  await expect(form.getByRole("radio", { checked: true })).toHaveCount(0);

  await form.getByText("Submitted").click();
  await save(page).click();
  await expect(form).toBeHidden();
  await expect(marcus).not.toContainText("Mercer secondary due");
  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(marcus).toContainText("Mercer secondary due in 4 days");
});

test("a deadline only moves to a different date", async ({ page }) => {
  await page.goto("/");
  const marcus = row(page, "Marcus Bell");
  await marcus.getByRole("button", { name: "Update deadline" }).click();
  const form = page.getByRole("dialog", { name: "Mercer secondary" });
  await form.getByText("Change date").click();
  await expectSaveToWait(page, "That's already the date. Pick a different one.");

  const date = form.getByLabel("New deadline");
  const nextDay = new Date(`${await date.inputValue()}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  await date.fill(nextDay.toISOString().slice(0, 10));
  await save(page).click();
  await expect(marcus).toContainText("Mercer secondary due in 5 days");
  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(marcus).toContainText("Mercer secondary due in 4 days");
});

test("a past session needs held or missed, and the MCAT date needs the right one", async ({ page }) => {
  await page.goto("/");
  await row(page, "Zoe Martin").getByRole("button", { name: "Fix MCAT date" }).click();
  await expectSaveToWait(page, "Pick the right date first.");
  await page.getByRole("dialog").getByText("Another").click();
  await expectSaveToWait(page, "Pick the new date first.");
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

  await page.getByRole("combobox", { name: "Find a student" }).fill("sofia");
  await page.getByRole("option", { name: "Sofia Rossi" }).click();
  await page.getByRole("button", { name: /^Update: Session, not marked as held/ }).click();
  await expectSaveToWait(page, "Pick what happened first.");
  await page.getByRole("dialog").getByText("Missed").click();
  await save(page).click();
  await expect(page.getByText("Missed session", { exact: true })).toBeVisible();
});

test("a contact needs call, email or text, and undo takes it back", async ({ page }) => {
  await page.goto("/");
  const caleb = row(page, "Caleb Nguyen");
  await caleb.getByRole("button", { name: "Log contact" }).click();
  const form = page.getByRole("dialog", { name: "Log contact with Caleb Nguyen" });
  await expect(form.getByRole("radio", { checked: true })).toHaveCount(0);
  await expectSaveToWait(page, "Pick what happened first.");

  await form.getByText("Email").click();
  await save(page).click();
  await expect(page.getByText("Caleb Nguyen: logged an email from")).toBeVisible();
  await expect(caleb).toContainText("MCAT score not recorded");
  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(caleb).toContainText("No contact for 31 days");
});
