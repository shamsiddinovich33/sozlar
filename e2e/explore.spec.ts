import { expect, test } from "./fixtures";

import { DEMO_STATE } from "./helpers";

test.use({ storageState: DEMO_STATE });

test("Explore filters by language and keeps them in the URL", async ({ page }) => {
  await page.goto("/explore");

  await page.getByRole("button", { name: /Term language/ }).click();
  await page.getByRole("combobox", { name: /Search/ }).fill("engl");
  await page.getByRole("option", { name: /English/ }).click();
  await expect(page).toHaveURL(/term=en/);

  await page.getByRole("button", { name: /Sort by/ }).click();
  await page.getByRole("option", { name: "Newest" }).click();
  await expect(page).toHaveURL(/sort=new/);
  await expect(page).toHaveURL(/term=en/);
});
