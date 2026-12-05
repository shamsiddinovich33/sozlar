import { expect, test } from "./fixtures";

import { signIn, signUp } from "./helpers";

test.describe("authentication", () => {
  test("a wrong password shows an error", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email or username").fill("demo");
    await page.getByLabel("Password", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Wrong login or password" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("sign up lands on the home page with the empty state", async ({ page }) => {
    await signUp(page);
    await expect(page.getByRole("heading", { name: "Hi, E2E!" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Create your first set" })).toBeVisible();
  });

  test("the demo user can sign in and sign out", async ({ page }) => {
    await signIn(page);
    await page.getByRole("button", { name: /user menu/ }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/$|\/login/);
  });
});
