// A save shows its result at once, a little lighter. "Saved" and Undo wait for the server, and a failure puts everything back.
import { expect, test, type Page } from "@playwright/test";
import { freshStudents } from "./freshStudents";

test.beforeEach(freshStudents);

const dueDate = new Date(Date.now() + 9 * 86_400_000).toISOString().slice(0, 10);
const next = (page: Page) => page.getByRole("region", { name: "What's next" });
const message = (page: Page) => page.locator("[data-save-message]");
const opacity = (page: Page, text: string) =>
  next(page)
    .getByRole("listitem")
    .filter({ hasText: text })
    .evaluate((line) => Number(getComputedStyle(line).opacity));

// Holds every save until it's let go. Reading pages goes on as usual.
async function holdSaves(page: Page) {
  let letGo = () => {};
  const held = new Promise<void>((done) => (letGo = done));
  let count = 0;
  await page.route("**/*", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    count++;
    await held;
    await route.continue();
  });
  return { letGo, count: () => count };
}

async function failSaves(page: Page) {
  await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
}

async function fillNewTask(page: Page, title: string) {
  await page.getByRole("button", { name: "Add: a task or session" }).click();
  await page.getByRole("textbox", { name: "Task" }).fill(title);
  await page.getByLabel("Due date").fill(dueDate);
}

const save = (page: Page) => page.getByRole("dialog").getByRole("button", { name: "Save" });

test("a new task is in the list at once, and the message comes when it's saved", async ({ page }) => {
  await page.goto("/students/5");
  await fillNewTask(page, "Send the transcript");
  const saves = await holdSaves(page);
  await save(page).click();

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(next(page)).toContainText("Send the transcript");
  expect(await opacity(page, "Send the transcript")).toBeLessThan(1);
  await expect(message(page)).toHaveCount(0);

  saves.letGo();
  await expect(message(page)).toContainText("added a task, Send the transcript");
  await expect(message(page).getByRole("button", { name: "Undo" })).toBeVisible();
  expect(await opacity(page, "Send the transcript")).toBe(1);
});

test("a double click saves once", async ({ page }) => {
  await page.goto("/students/5");
  await fillNewTask(page, "Only once");
  const saves = await holdSaves(page);
  await save(page).dblclick();
  await expect(next(page)).toContainText("Only once");
  saves.letGo();
  await expect(message(page)).toContainText("Only once");
  expect(saves.count()).toBe(1);

  await page.reload();
  await expect(next(page).getByText("Only once")).toHaveCount(1);
  await page.getByRole("heading", { name: "History" }).click();
  await expect(page.getByText("Added a task, Only once")).toHaveCount(1);
});

test("a failed save takes the task away again, and the form comes back as it was typed", async ({ page }) => {
  await page.goto("/students/5");
  await fillNewTask(page, "Never saved");
  await failSaves(page);
  await save(page).click();

  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("We couldn't save that.");
  await expect(page.getByRole("textbox", { name: "Task" })).toHaveValue("Never saved");
  await expect(page.getByLabel("Due date")).toHaveValue(dueDate);
  await expect(next(page).getByText("Never saved")).toHaveCount(0);
  await expect(message(page)).toHaveCount(0);

  // The second try works, and saves it once.
  await page.unrouteAll();
  await save(page).click();
  await expect(message(page)).toContainText("Never saved");
  await expect(next(page).getByText("Never saved")).toHaveCount(1);
});

test("a task that couldn't be marked done stays open", async ({ page }) => {
  await page.goto("/students/4"); // Devon, with a late personal statement.
  const line = next(page).getByRole("listitem").filter({ hasText: "Personal statement draft" });
  await failSaves(page);
  await line.getByRole("button", { name: /^Personal statement draft/ }).click();
  await line.getByRole("button", { name: /^Mark done/ }).click();
  await expect(message(page)).toContainText("We couldn't save that.");
  await expect(message(page).getByRole("button", { name: "Undo" })).toHaveCount(0);
  await expect(line).toContainText("12 days late");
});

test("a suggested task that couldn't be added comes back with what was typed", async ({ page }) => {
  await page.goto("/students/5");
  const suggestion = { title: "Ask Dr. Lee", quote: "ask Dr. Lee", dueDate };
  await page.route("**/api/suggest-tasks", (route) => route.fulfill({ json: { tasks: [suggestion] } }));
  await page
    .getByRole("button", { name: /^Suggest tasks/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Add: Ask Dr. Lee" }).click();
  await page.getByRole("textbox", { name: "Task" }).fill("Ask Dr. Lee for a letter");

  await failSaves(page);
  await save(page).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("We couldn't save that.");
  await expect(page.getByRole("textbox", { name: "Task" })).toHaveValue("Ask Dr. Lee for a letter");
  await expect(next(page).getByText("Ask Dr. Lee")).toHaveCount(0);

  await page.unrouteAll();
  await save(page).click();
  await expect(message(page)).toContainText("Ask Dr. Lee for a letter");
  await expect(next(page).getByText("Ask Dr. Lee for a letter")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Add: Ask Dr. Lee" })).toHaveCount(0); // Used, so it's gone.
});
