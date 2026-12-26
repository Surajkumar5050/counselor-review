// Marking students reviewed, from the on track list and with a problem that is still open.
import { expect, test, type Locator } from "@playwright/test";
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

test("Maya stays in Urgent after a review, until her deadline is fixed, and all of it can be undone", async ({
  page,
}) => {
  await page.goto("/");
  const urgent = page.getByRole("region", { name: "Urgent" });
  const maya = urgent.getByRole("listitem").filter({ hasText: "Maya Reyes" });
  const history = page.getByRole("group").filter({ has: page.getByRole("heading", { name: "History" }) });
  const mainButton = maya.getByRole("button", { name: "Update deadline for Maya Reyes" });
  const color = (part: Locator) => part.evaluate((element) => getComputedStyle(element).backgroundColor);
  const [rowBefore, buttonBefore] = [await color(maya), await color(mainButton)];

  await maya.getByRole("button", { name: "Mark reviewed: Maya Reyes" }).click();
  await expect(
    page.getByText("Maya Reyes marked reviewed. Stays in Urgent until Burrell secondary is fixed."),
  ).toBeVisible();
  await expect(urgent.getByRole("listitem")).toContainText(["Ana Petrova", "Marcus Bell", "Maya Reyes"]);
  await expect(maya.getByText("Reviewed, still open")).toBeVisible();
  await expect(maya.getByRole("button", { name: "Mark reviewed: Maya Reyes" })).toHaveCount(0);

  // Her row is calmer than Ana's, who wasn't looked at yet.
  const ana = urgent.getByRole("listitem").filter({ hasText: "Ana Petrova" });
  await page.getByRole("status").getByRole("button", { name: "Close" }).click();
  expect(await color(maya)).not.toBe(rowBefore);
  expect(await color(ana)).toBe(rowBefore);
  expect(await color(mainButton)).not.toBe(buttonBefore);
  await expect(ana.getByText("Reviewed, still open")).toHaveCount(0);

  // Coming back from Ana's page marks her row, but never in green, because that means reviewed.
  await ana.getByRole("link", { name: "Ana Petrova" }).click();
  await expect(page.getByRole("heading", { name: "Ana Petrova", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Weekly review" }).click();
  await expect(ana.getByRole("link", { name: "Ana Petrova" })).toBeFocused();
  expect(await color(ana)).toBe(rowBefore);

  await expect(page.getByText("1 of 36 reviewed")).toBeVisible();
  await expect(page.getByText("10 need you")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Urgent 3" })).toBeVisible();
  await expect(page.getByText("1 reviewed, still in Urgent")).toBeVisible();

  // Both numbers count everyone, also when another student goes into the list at the bottom.
  await page.getByRole("button", { name: "Mark reviewed: Zoe Martin" }).click();
  await expect(page.getByText("2 of 36 reviewed")).toBeVisible();
  await expect(page.getByText("2 reviewed, 1 still in Urgent")).toBeVisible();
  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("1 of 36 reviewed")).toBeVisible();

  // Her own page says the same.
  await maya.getByRole("link", { name: "Maya Reyes" }).click();
  await expect(page.getByText("Reviewed, still open. Stays in Urgent until Burrell secondary is fixed.")).toBeVisible();
  await page.getByRole("link", { name: "Weekly review" }).click();

  await maya.getByRole("button", { name: "Update deadline for Maya Reyes" }).click();
  await page.getByRole("dialog").getByText("Submitted").click();
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: "Urgent 2" })).toBeVisible();
  await expect(page.getByText("9 need you")).toBeVisible();
  await page.getByText("1 reviewed", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Undo reviewed for Maya Reyes" })).toBeVisible();

  // Undo the deadline, then the review.
  await page.getByRole("status").getByRole("button", { name: "Undo" }).click();
  await expect(maya).toContainText("Burrell secondary missed by 1 day");
  await expect(maya.getByText("Reviewed, still open")).toBeVisible();
  await maya.getByRole("button", { name: "Undo review for Maya Reyes" }).click();
  await expect(page.getByText("0 of 36 reviewed")).toBeVisible();
  await expect(page.locator("summary", { hasText: "reviewed" })).toHaveCount(0); // Nobody is reviewed, so no box.
  await expect(urgent.getByRole("listitem").first()).toContainText("Maya Reyes");
  await expect(maya.getByRole("button", { name: "Mark reviewed: Maya Reyes" })).toBeVisible();

  await maya.getByRole("link", { name: "Maya Reyes" }).click();
  await history.getByRole("heading", { name: "History" }).click();
  await expect(history.getByRole("listitem")).toContainText([
    "Undid: marked reviewed",
    "Undid: marked Burrell secondary submitted",
    "Marked Burrell secondary submitted",
    "Marked reviewed",
  ]);
});

test("the message never covers the way back on a student's page", async ({ page }) => {
  await page.goto("/students/2");
  await page.getByRole("button", { name: "Mark reviewed: Ana Petrova" }).click();
  const message = page.getByText(
    "Ana Petrova marked reviewed. Stays in Urgent until OHSU interview has a prep session.",
  );
  await expect(message).toBeVisible();
  await page.getByRole("link", { name: "Weekly review" }).click({ timeout: 3000 }); // Fails if something is on top of it.
  await expect(page.getByRole("heading", { name: "Weekly review" })).toBeVisible();
});
