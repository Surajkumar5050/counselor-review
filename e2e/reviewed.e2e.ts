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

test("Maya stays in Urgent after a review, until her deadline is fixed, and all of it can be undone", async ({
  page,
}) => {
  await page.goto("/");
  const urgent = page.getByRole("region", { name: "Urgent" });
  const maya = urgent.getByRole("listitem").filter({ hasText: "Maya Reyes" });
  const history = page.getByRole("group").filter({ has: page.getByRole("heading", { name: "History" }) });

  await maya.getByRole("button", { name: "Mark reviewed: Maya Reyes" }).click();
  await expect(
    page.getByText("Maya Reyes marked reviewed. Stays in Urgent until Burrell secondary is fixed."),
  ).toBeVisible();
  await expect(urgent.getByRole("listitem")).toContainText(["Ana Petrova", "Marcus Bell", "Maya Reyes"]);
  await expect(maya.getByText("Reviewed", { exact: true })).toBeVisible();
  await expect(maya.getByRole("button", { name: "Mark reviewed: Maya Reyes" })).toHaveCount(0);
  await expect(page.getByText("1 of 36 reviewed")).toBeVisible();
  await expect(page.getByText("10 need you")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Urgent 3" })).toBeVisible();
  await expect(page.getByText("0 reviewed, 1 more in urgent")).toBeVisible();

  // Her own page says the same.
  await maya.getByRole("link", { name: "Maya Reyes" }).click();
  await expect(page.getByText("Stays in Urgent until Burrell secondary is fixed.").last()).toBeVisible();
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
  await expect(maya.getByText("Reviewed", { exact: true })).toBeVisible();
  await maya.getByRole("button", { name: "Undo reviewed for Maya Reyes" }).click();
  await expect(page.getByText("0 of 36 reviewed")).toBeVisible();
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
