import { expect, test } from "./fixtures";

import { DEMO_SET, DEMO_STATE } from "./helpers";

test.use({ storageState: DEMO_STATE });

test("an answer in Learn mode is saved and offered to continue", async ({ page }) => {
  await page.goto("/library");
  await page.getByRole("link", { name: DEMO_SET }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: DEMO_SET })).toBeVisible();

  await page.getByRole("link", { name: "Learn" }).first().click();
  // A returning learner first sees the resume screen, a new one the first question.
  const welcome = page.getByRole("heading", { name: "Welcome back!" });
  const question = page.getByRole("region", { name: "Question" });
  await expect(welcome.or(question)).toBeVisible();
  if (await welcome.isVisible()) await page.getByRole("button", { name: "Continue" }).click();
  await expect(question).toBeVisible();
  const options = question.getByRole("button").filter({ hasText: /^\d/ });
  if ((await options.count()) > 0) {
    await options.first().click();
  } else {
    await question.getByRole("textbox").fill("test");
    await question.getByRole("button", { name: "Answer" }).click();
  }
  // Wait until the answer is stored before leaving.
  await page.waitForResponse((r) => r.request().method() === "POST" && r.ok());

  await page.reload();
  await expect(page.getByRole("heading", { name: "Welcome back!" })).toBeVisible();
});
