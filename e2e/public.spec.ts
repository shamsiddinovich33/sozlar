import { expect, test } from "./fixtures";

test.describe("public pages", () => {
  test("landing page links to sign-up and the legal pages", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /get started/i }).first()).toHaveAttribute(
      "href",
      "/register",
    );

    await page.getByRole("contentinfo").getByRole("link", { name: "Privacy policy" }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole("heading", { level: 1, name: "Privacy policy" })).toBeVisible();

    await page.goto("/terms");
    await expect(page.getByRole("heading", { level: 1, name: "Terms of use" })).toBeVisible();
  });

  test("health check, robots and sitemap answer", async ({ request }) => {
    const health = await request.get("/api/health");
    expect(health.status()).toBe(200);
    expect(await health.json()).toEqual({ status: "ok" });

    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /dashboard");
    expect(await (await request.get("/sitemap.xml")).text()).toContain("/privacy</loc>");
  });

  test("the app redirects signed-out visitors to sign in", async ({ page }) => {
    await page.goto("/settings");
    await expect(page).toHaveURL(/\/login/);
  });
});
