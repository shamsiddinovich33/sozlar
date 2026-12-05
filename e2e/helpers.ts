import type { Page } from "@playwright/test";

import { expect } from "./fixtures";

/** The seeded demo account (prisma/seed.ts). */
export const DEMO = { identifier: "demo", password: "demo12345" };
export const DEMO_SET = "Kundalik so'zlar";

/** Saved sessions written by auth.setup.ts and reused by the tests. */
export const DEMO_STATE = "e2e/.auth/demo.json";
export const NEW_USER_STATE = "e2e/.auth/new-user.json";

export async function signIn(page: Page, identifier = DEMO.identifier, password = DEMO.password) {
  await page.goto("/login");
  await page.getByLabel("Email or username").fill(identifier);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

/** Registers a fresh account and lands on the dashboard. */
export async function signUp(page: Page) {
  const id = `e2e_${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  await page.goto("/register");
  await page.getByLabel("Name", { exact: true }).fill("E2E Tester");
  await page.getByLabel("Username", { exact: true }).fill(id);
  await page.getByLabel("Email", { exact: true }).fill(`${id}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("e2e-pass-123");
  await page.getByRole("button", { name: "Sign up", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  return id;
}
