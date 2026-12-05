import { test as setup } from "./fixtures";
import { DEMO_STATE, NEW_USER_STATE, signIn, signUp } from "./helpers";

/**
 * Signs in once per run and saves the sessions, so the other tests don't hit the sign-in and
 * sign-up rate limits.
 */

setup("sign in the demo user", async ({ page }) => {
  await signIn(page);
  await page.context().storageState({ path: DEMO_STATE });
});

setup("sign up a new user", async ({ page }) => {
  await signUp(page);
  await page.context().storageState({ path: NEW_USER_STATE });
});
