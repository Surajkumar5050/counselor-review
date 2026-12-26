// The student page shows little at first. Everything else is one click, tap or key away.
import { expect, test, type Page } from "@playwright/test";
import { freshStudents } from "./freshStudents";

test.beforeEach(freshStudents);

const box = (page: Page, name: string) => page.getByRole("region", { name });

async function openStudent(page: Page, name: string) {
  await page.goto("/");
  const box = page.getByRole("combobox", { name: "Find a student" });
  await box.fill(name);
  await box.press("Enter");
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
}

test("the reason, one list by date and the newest note are there at once, the rest is closed", async ({ page }) => {
  await openStudent(page, "Zoe Martin");
  await expect(box(page, "Why they need you")).toContainText("More than one MCAT date");
  await expect(box(page, "What's next").getByRole("listitem")).toContainText(["Study calendar", "MCAT", "MCAT"]);
  await expect(page.getByRole("button", { name: /^Mark done/ })).toBeHidden();
  await expect(page.getByText("Rural medicine somewhere with mountains.")).toBeHidden();

  await openStudent(page, "Ana Petrova");
  await expect(page.getByText("OHSU invite came, short notice.")).toBeVisible();
  await expect(page.getByText("debrief colorado.")).toBeHidden();
  await page.getByText("1 earlier note").click();
  await expect(page.getByText("debrief colorado.")).toBeVisible();
  await expect(page.getByText("Colorado interview")).toBeHidden();
  await page.getByText("1 finished").click();
  await expect(page.getByText("Colorado interview")).toBeVisible();
});

test("more about a student has the hours, goals and their own words", async ({ page, isMobile }) => {
  await openStudent(page, "Rosa Delgado");
  if (isMobile) await page.getByRole("button", { name: "About Rosa" }).click();
  await expect(box(page, "About Rosa")).toContainText("Not recorded"); // Her GPA.
  await page.getByText("More about Rosa").click();
  await expect(box(page, "About Rosa")).toContainText("Doula, 5+ yrs.");
  await expect(page.getByText("I've been in the room for 200 births.")).toBeVisible();
});

test("the keyboard opens a line and marks the task done", async ({ page }) => {
  await openStudent(page, "Devon Clarke");
  const line = page.getByRole("button", { name: /^Personal statement draft/ });
  await expect(line).toHaveAttribute("aria-expanded", "false");
  await line.focus();
  await page.keyboard.press("Enter");
  await expect(line).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Mark done: Personal statement draft" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Devon Clarke: marked Personal statement draft done")).toBeVisible();
  await expect(box(page, "What's next")).toContainText("No open tasks or dates");
});

test("Add can book a session, and warns when it's too late to count as prep", async ({ page }) => {
  await openStudent(page, "Priya Raman");
  await page.getByRole("button", { name: "Add: a task or session" }).click();
  const form = page.getByRole("dialog", { name: "Add a task or session" });
  await form.getByText("Session", { exact: true }).click();
  await form.getByLabel("Date").fill(new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10));
  await expect(form).toContainText("so it won't count as prep");
  await form.getByLabel("Time").fill("16:30");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Priya Raman: booked a session")).toBeVisible();
  await expect(box(page, "What's next")).toContainText("Session, 4:30 pm");
});

test("suggestions highlight the note, open the normal form, and can be ignored", async ({ page }) => {
  await openStudent(page, "Rosa Delgado");
  const tasks = [
    { title: "Get her transcripts", quote: "need transcripts from both schools", dueDate: null },
    { title: "Work out her GPA", quote: "dont have a gpa yet", dueDate: null },
  ];
  await page.route("**/api/suggest-tasks", (route) => route.fulfill({ json: { tasks } }));
  const notes = box(page, "Last notes");
  await notes.getByRole("button", { name: /^Suggest tasks/ }).click();
  await expect(notes.getByText("Suggested by AI")).toHaveCount(1);
  await expect(notes.locator("mark")).toHaveText(["need transcripts from both schools", "dont have a gpa yet"]);

  await page.getByRole("button", { name: "Ignore: Work out her GPA" }).click();
  await expect(notes.locator("mark")).toHaveText(["need transcripts from both schools"]);

  await page.getByRole("button", { name: "Add: Get her transcripts" }).click();
  await expect(page.getByRole("textbox", { name: "Task" })).toHaveValue("Get her transcripts");
  await expect(page.getByLabel("Due date")).toHaveValue(""); // The note had no date, so it asks for one.
});
