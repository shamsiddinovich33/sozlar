import { expect, test } from "./fixtures";

import { NEW_USER_STATE } from "./helpers";

test.use({ storageState: NEW_USER_STATE });

test("a changed daily goal is saved and kept after a reload", async ({ page }) => {
  await page.goto("/settings#daily-goal");
  const section = page.locator("#daily-goal").filter({ visible: true });
  const input = section.getByRole("textbox", { name: "Daily goal" });
  // +5 from whatever the goal is now, so the test also works when run again.
  const next = Number(await input.inputValue()) + 5;
  await section.getByRole("button", { name: "Increase goal" }).click();
  await expect(input).toHaveValue(String(next));
  await section.getByRole("button", { name: "Save" }).click();
  const current = `Current goal: ${next} words a day`;
  await expect(section.getByText(current)).toBeVisible();

  await page.reload();
  await expect(
    page.locator("#daily-goal").filter({ visible: true }).getByText(current),
  ).toBeVisible();
});

test("the settings page lists its sections", async ({ page }) => {
  await page.goto("/settings");
  const nav = page.getByRole("navigation", { name: "Settings sections" });
  for (const name of ["Profile", "Password", "Devices", "Daily goal", "Language", "Danger zone"]) {
    await expect(nav.getByRole("link", { name })).toBeVisible();
  }
});
