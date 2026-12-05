import { expect, test } from "./fixtures";

import { DEMO_STATE, NEW_USER_STATE } from "./helpers";

// The test server runs with ADMIN_EMAILS=demo@sozlik.uz (playwright.config.ts / CI).

test.describe("admin panel", () => {
  test.describe("as a regular user", () => {
    test.use({ storageState: NEW_USER_STATE });

    test("the panel does not exist (404) and is not linked", async ({ page }) => {
      const response = await page.goto("/admin");
      expect(response?.status()).toBe(404);
      await page.goto("/dashboard");
      await expect(page.locator("aside").getByRole("link", { name: "Admin" })).toHaveCount(0);
    });
  });

  test.describe("as an admin", () => {
    test.use({ storageState: DEMO_STATE });

    test("shows the overview and its sections", async ({ page }) => {
      await page.goto("/dashboard");
      await page.locator("aside").getByRole("link", { name: "Admin" }).click();
      await expect(page.getByRole("heading", { level: 1, name: "Admin panel" })).toBeVisible();
      await expect(page.getByText("Open reports")).toBeVisible();

      const nav = page.getByRole("navigation", { name: "Admin sections" });
      await nav.getByRole("link", { name: "Users" }).click();
      await expect(page.getByRole("search")).toBeVisible();
      await nav.getByRole("link", { name: "Action log" }).click();
      await expect(page).toHaveURL(/\/admin\/audit$/);
    });
  });
});
